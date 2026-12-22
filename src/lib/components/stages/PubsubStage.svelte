<script lang="ts">
	import Server from '$lib/components/Server.svelte';
	import MiniPhone from './backend/MiniPhone.svelte';
	import type { LessonText } from '$lib/chapters/types';
	import type { PubsubText, SubKey } from '$lib/chapters/web/pubsub/types';

	let {
		text,
		oncomplete,
		onstate
	}: { text: LessonText; oncomplete?: () => void; onstate?: (s: string) => void } = $props();
	const tx = $derived(text as PubsubText);

	const TICK = 100;
	const CALL = 700; // one direct call to a service
	const TIMEOUT = 1500; // how long the backend waits for a service that is down
	const PUBLISH = 300; // publishing one event to the topic
	const WORK = 900; // a subscriber handling one event

	type Sub = {
		key: SubKey;
		on: boolean;
		backlog: number[];
		job: { order: number; elapsed: number } | null;
		handled: number;
		/** Turned back on with copies waiting, so it is catching up. */
		catching: boolean;
	};

	const make = (key: SubKey): Sub => ({
		key,
		on: true,
		backlog: [],
		job: null,
		handled: 0,
		catching: false
	});

	let mode = $state<'direct' | 'topic'>('direct');
	let phone = $state<'idle' | 'waiting' | 'done' | 'failed'>('idle');
	let waited = $state(0);
	let subs = $state<Sub[]>([make('email'), make('stock'), make('analytics')]);
	/** What the backend is doing right now. `target` indexes `subs` for a direct call. */
	let backend = $state<
		| { kind: 'call'; target: number; elapsed: number }
		| { kind: 'publish'; elapsed: number }
		| { kind: 'timeout'; target: number }
		| null
	>(null);
	let orderNo = 0;
	let currentOrder = 0;
	let saidOff = false;
	const seen = { published: false, caughtUp: false };
	let completed = false;

	const hasFraud = $derived(subs.some((s) => s.key === 'fraud'));

	function checkDone() {
		if (!completed && seen.published && seen.caughtUp) {
			completed = true;
			oncomplete?.();
		}
	}

	function reset() {
		phone = 'idle';
		waited = 0;
		backend = null;
		for (const s of subs) {
			s.backlog = [];
			s.job = null;
			s.catching = false;
		}
	}

	function setMode(m: 'direct' | 'topic') {
		if (phone === 'waiting' || m === mode) return;
		mode = m;
		reset();
	}

	function order() {
		if (phone === 'waiting') return;
		orderNo += 1;
		currentOrder = orderNo;
		phone = 'waiting';
		waited = 0;
		backend =
			mode === 'direct' ? { kind: 'call', target: 0, elapsed: 0 } : { kind: 'publish', elapsed: 0 };
	}

	function toggle(i: number) {
		if (mode === 'direct' && phone === 'waiting') return;
		const s = subs[i];
		s.on = !s.on;
		if (!s.on) {
			// A copy that was being handled goes back to wait in the subscription.
			if (s.job) s.backlog = [s.job.order, ...s.backlog];
			s.job = null;
			s.catching = false;
			if (!saidOff) {
				saidOff = true;
				onstate?.('off');
			}
		} else if (s.backlog.length) {
			s.catching = true;
		}
	}

	function addFraud() {
		if (hasFraud || mode !== 'topic') return;
		subs = [...subs, make('fraud')];
		onstate?.('added');
	}

	function tick() {
		if (phone === 'waiting') waited += TICK;

		const b = backend;
		if (b?.kind === 'call') {
			const target = subs[b.target];
			b.elapsed += TICK;
			if (!target.on) {
				if (b.elapsed >= TIMEOUT) {
					backend = { kind: 'timeout', target: b.target };
					phone = 'failed';
					onstate?.('directFail');
				}
			} else if (b.elapsed >= CALL) {
				target.handled += 1;
				const next = b.target + 1;
				if (next < subs.length) {
					backend = { kind: 'call', target: next, elapsed: 0 };
				} else {
					backend = null;
					phone = 'done';
					onstate?.('direct');
				}
			}
		} else if (b?.kind === 'publish') {
			b.elapsed += TICK;
			if (b.elapsed >= PUBLISH) {
				backend = null;
				phone = 'done';
				for (const s of subs) s.backlog = [...s.backlog, currentOrder];
				if (subs.some((s) => !s.on)) {
					onstate?.('backlog');
				} else {
					seen.published = true;
					onstate?.('published');
				}
				checkDone();
			}
		}

		if (mode !== 'topic') return;
		for (const s of subs) {
			if (!s.on) continue;
			if (s.job) {
				s.job.elapsed += TICK;
				if (s.job.elapsed >= WORK) {
					s.job = null;
					s.handled += 1;
				}
			}
			if (!s.job && s.backlog.length) {
				s.job = { order: s.backlog[0], elapsed: 0 };
				s.backlog = s.backlog.slice(1);
			}
			if (s.catching && !s.job && s.backlog.length === 0) {
				s.catching = false;
				seen.caughtUp = true;
				onstate?.('caughtUp');
				checkDone();
			}
		}
	}

	$effect(() => {
		const t = setInterval(tick, TICK);
		return () => clearInterval(t);
	});

	const seconds = $derived((waited / 1000).toFixed(1));
	const led = $derived(
		phone === 'waiting'
			? 'busy'
			: phone === 'done'
				? 'ok'
				: phone === 'failed'
					? 'bad'
					: ('idle' as 'idle' | 'busy' | 'ok' | 'bad')
	);
	const status = $derived.by(() => {
		const b = backend;
		if (!b) return tx.idle;
		if (b.kind === 'publish') return tx.publishing;
		const name = tx.subs[subs[b.target].key];
		return (b.kind === 'call' ? tx.calling : tx.timeout).replace('{name}', name);
	});
	const progress = $derived.by(() => {
		const b = backend;
		if (b?.kind === 'publish') return (b.elapsed / PUBLISH) * 100;
		if (b?.kind === 'call') {
			const limit = subs[b.target].on ? CALL : TIMEOUT;
			return (b.elapsed / limit) * 100;
		}
		return 0;
	});
	function isCalled(i: number) {
		const b = backend;
		return (b?.kind === 'call' || b?.kind === 'timeout') && b.target === i;
	}
</script>

<div class="wrap">
	<div class="seg" role="group">
		<button
			type="button"
			class:on={mode === 'direct'}
			disabled={phone === 'waiting'}
			onclick={() => setMode('direct')}>{tx.modeDirect}</button
		>
		<button
			type="button"
			class:on={mode === 'topic'}
			disabled={phone === 'waiting'}
			onclick={() => setMode('topic')}>{tx.modeTopic}</button
		>
	</div>

	<div class="acts">
		<button type="button" class="cta" disabled={phone === 'waiting'} onclick={order}
			>{tx.order}</button
		>
		{#if mode === 'topic' && !hasFraud}
			<button type="button" class="line" onclick={addFraud}>{tx.addSub}</button>
		{/if}
	</div>

	<MiniPhone {led} width={176} url="nimbus.com/checkout">
		<div class="watch" class:slow={phone === 'waiting' && waited > 1500}>
			{tx.waited.replace('{s}', seconds)}
		</div>
		<div class="pstat" class:ok={phone === 'done'} class:bad={phone === 'failed'}>
			{#if phone === 'waiting'}<span class="spin" aria-hidden="true"></span>{/if}
			{tx.phone[phone]}
		</div>
	</MiniPhone>

	<div class="card">
		<div class="head">
			<Server active={backend !== null} slots={2} />
			<b>{tx.backendLabel}</b>
		</div>
		<div class="job" class:bad={backend?.kind === 'timeout'}>
			<span>{status}</span>
			{#if backend && backend.kind !== 'timeout'}
				<span class="bar"><i style="width:{Math.min(100, progress)}%"></i></span>
			{/if}
		</div>
	</div>

	{#if mode === 'topic'}
		<div class="card topic">
			<b class="mono">{tx.topicLabel}</b>
			<span class="faint">{tx.topicNote}</span>
		</div>
	{/if}

	<div class="subs">
		{#each subs as s, i (s.key)}
			<div
				class="sub"
				class:busy={s.on && (s.job !== null || isCalled(i))}
				class:down={!s.on}
				class:fail={!s.on && isCalled(i)}
			>
				<b>{tx.subs[s.key]}</b>
				{#if !s.on}
					<span class="state off">{tx.offline}</span>
				{:else if s.job}
					<span class="state">{tx.working}</span>
					<span class="bar"
						><i style="width:{Math.min(100, (s.job.elapsed / WORK) * 100)}%"></i></span
					>
				{:else if isCalled(i)}
					<span class="state">{tx.working}</span>
				{:else}
					<span class="state faint">{tx.idle}</span>
				{/if}
				{#if mode === 'topic'}
					<span class="chip" class:warn={s.backlog.length > 0}
						>{tx.waiting.replace('{n}', String(s.backlog.length))}</span
					>
				{/if}
				<span class="count">{tx.handled.replace('{n}', String(s.handled))}</span>
				<button
					type="button"
					class="mini"
					disabled={mode === 'direct' && phone === 'waiting'}
					onclick={() => toggle(i)}>{s.on ? tx.turnOff : tx.turnOn}</button
				>
			</div>
		{/each}
	</div>
</div>

<style>
	.wrap {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 9px;
		width: min(94vw, 440px);
		max-width: 100%;
		max-height: 100%;
		overflow-y: auto;
		overflow-x: hidden;
		padding-bottom: 6px;
	}
	.seg {
		display: flex;
		border-radius: 12px;
		border: 1px solid var(--color-line);
		background: var(--color-card);
		padding: 3px;
	}
	.seg button {
		border-radius: 9px;
		padding: 6px 14px;
		font-size: 12px;
		font-weight: 600;
		color: var(--color-muted);
		transition:
			background 0.2s ease,
			color 0.2s ease;
	}
	.seg button.on {
		background: var(--toggle-active);
		color: #fff;
	}
	.seg button:disabled {
		cursor: not-allowed;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 6px;
	}
	.cta,
	.line {
		border-radius: 12px;
		padding: 9px 15px;
		font-size: 12.5px;
		font-weight: 600;
		transition:
			filter 0.2s ease,
			border-color 0.2s ease,
			opacity 0.2s ease;
	}
	.cta {
		background: var(--btn-primary);
		color: #fff;
		box-shadow: 0 8px 20px rgba(22, 40, 60, 0.16);
	}
	.cta:enabled:hover {
		filter: brightness(1.18);
	}
	.cta:disabled {
		opacity: 0.5;
	}
	.line {
		border: 1px solid var(--color-line);
		background: var(--color-card);
		color: var(--color-ink);
	}
	.line:hover {
		border-color: var(--color-ink);
	}

	.watch {
		text-align: center;
		font-variant-numeric: tabular-nums;
		font-size: 17px;
		font-weight: 800;
		color: var(--color-ink);
		transition: color 0.3s ease;
	}
	.watch.slow {
		color: var(--color-danger);
	}
	.pstat {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		border-radius: 8px;
		border: 1px solid var(--color-line);
		background: var(--color-card);
		padding: 6px 8px;
		font-size: 11px;
		font-weight: 700;
		color: var(--color-muted);
	}
	.pstat.ok {
		border-color: transparent;
		background: var(--color-grass-soft);
		color: var(--color-grass);
	}
	.pstat.bad {
		border-color: transparent;
		background: var(--color-danger-soft);
		color: var(--color-danger);
	}
	.spin {
		width: 11px;
		height: 11px;
		border-radius: 50%;
		border: 2px solid var(--color-line);
		border-top-color: var(--color-amber);
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.card {
		display: flex;
		width: 100%;
		flex-direction: column;
		gap: 6px;
		border-radius: 14px;
		border: 1px solid var(--color-line);
		background: var(--color-card);
		padding: 8px 10px;
	}
	.card.topic {
		align-items: center;
		gap: 2px;
		border-color: var(--color-brand);
		background: var(--color-brand-soft);
	}
	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 12px;
		color: var(--color-brand);
	}
	.head {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.head b {
		font-size: 12.5px;
	}
	.head :global(.server) {
		width: 40px;
		padding: 5px;
		gap: 4px;
		border-radius: 8px;
		box-shadow: none;
	}
	.head :global(.server .slot) {
		height: 8px;
	}
	.job {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 11.5px;
		font-weight: 600;
	}
	.job.bad {
		color: var(--color-danger);
	}
	.job span:first-child {
		flex: none;
		min-width: 130px;
	}
	.bar {
		position: relative;
		flex: 1;
		height: 7px;
		border-radius: 999px;
		background: var(--color-paper);
		border: 1px solid var(--color-line);
		overflow: hidden;
	}
	.bar i {
		position: absolute;
		inset: 0 auto 0 0;
		background: var(--color-brand);
		transition: width 0.1s linear;
	}
	.faint {
		font-size: 11px;
		color: var(--color-faint);
	}

	.subs {
		display: grid;
		width: 100%;
		grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
		gap: 6px;
	}
	.sub {
		display: flex;
		flex-direction: column;
		gap: 4px;
		border-radius: 12px;
		border: 1px solid var(--color-line);
		background: var(--color-card);
		padding: 7px 9px;
		font-size: 11px;
		transition:
			border-color 0.2s ease,
			opacity 0.2s ease;
		animation: pop 0.25s ease;
	}
	.sub.busy {
		border-color: var(--color-grass);
	}
	.sub.down {
		background: var(--color-paper);
	}
	.sub.fail {
		border-color: var(--color-danger);
	}
	.sub b {
		font-size: 11px;
	}
	.sub .bar {
		flex: none;
	}
	.sub .bar i {
		background: var(--color-grass);
	}
	.state {
		font-weight: 600;
		color: var(--color-grass);
	}
	.state.off {
		color: var(--color-danger);
	}
	.state.faint {
		font-weight: 400;
	}
	.chip {
		align-self: flex-start;
		border-radius: 999px;
		padding: 1px 7px;
		font-size: 10px;
		font-weight: 700;
		background: var(--color-paper);
		color: var(--color-muted);
	}
	.chip.warn {
		background: var(--color-amber-soft);
		color: var(--color-amber);
	}
	.count {
		font-size: 10px;
		color: var(--color-muted);
		font-variant-numeric: tabular-nums;
	}
	.mini {
		align-self: flex-start;
		border-radius: 8px;
		border: 1px solid var(--color-line);
		background: var(--color-paper);
		padding: 3px 8px;
		font-size: 10.5px;
		font-weight: 600;
		color: var(--color-ink);
	}
	.mini:enabled:hover {
		border-color: var(--color-ink);
	}
	.mini:disabled {
		opacity: 0.4;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sub {
			animation: none;
		}
		.spin {
			animation-duration: 2.4s;
		}
		.bar i {
			transition: none;
		}
	}
	@media (min-width: 768px) {
		.wrap {
			width: 480px;
		}
		.cta,
		.line,
		.seg button {
			font-size: 13.5px;
		}
	}
</style>
