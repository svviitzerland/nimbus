<script lang="ts">
	import Server from '$lib/components/Server.svelte';
	import MiniPhone from './backend/MiniPhone.svelte';
	import type { LessonText } from '$lib/chapters/types';
	import type { IdempotencyText } from '$lib/chapters/web/idempotency/types';

	let {
		text,
		oncomplete,
		onstate
	}: { text: LessonText; oncomplete?: () => void; onstate?: (s: string) => void } = $props();
	const tx = $derived(text as IdempotencyText);

	const TICK = 100;
	/** How long each leg of one attempt takes. */
	const LEG = { send: 600, process: 700, reply: 600 } as const;
	const KEYS = ['7f3a', 'c21e', '9b04', 'e65d', '4a8c', 'd13f'];

	type Phase = 'idle' | 'send' | 'process' | 'reply' | 'lost' | 'done';
	type Attempt = {
		order: number;
		key: string | null;
		retry: boolean;
		/** The network loses this attempt's reply. */
		drop: boolean;
		/** The backend recognised the key and skipped the charge. */
		hit: boolean;
	};

	let mode = $state<'none' | 'key'>('none');
	let drop = $state(false);
	let phase = $state<Phase>('idle');
	let elapsed = $state(0);
	let attempt = $state<Attempt | null>(null);
	let saved = $state<{ key: string; order: number }[]>([]);
	let charges = $state<{ id: number; order: number }[]>([]);
	let orderNo = 0;
	let chargeId = 0;
	const seen = { double: false, safe: false };
	let completed = false;

	const inFlight = $derived(phase === 'send' || phase === 'process' || phase === 'reply');

	function checkDone() {
		if (!completed && seen.double && seen.safe) {
			completed = true;
			oncomplete?.();
		}
	}

	function setMode(m: 'none' | 'key') {
		if (inFlight || phase === 'lost' || m === mode) return;
		mode = m;
	}

	function pay() {
		if (inFlight || phase === 'lost') return;
		orderNo += 1;
		attempt = {
			order: orderNo,
			key: mode === 'key' ? `k-${KEYS[(orderNo - 1) % KEYS.length]}${orderNo}` : null,
			retry: false,
			drop,
			hit: false
		};
		phase = 'send';
		elapsed = 0;
	}

	function retry() {
		if (phase !== 'lost' || !attempt) return;
		// The connection has recovered, so the retry's reply arrives.
		attempt = { ...attempt, retry: true, drop: false, hit: false };
		phase = 'send';
		elapsed = 0;
	}

	function process(a: Attempt) {
		if (a.key && saved.some((s) => s.key === a.key)) {
			a.hit = true;
			return;
		}
		charges = [...charges, { id: chargeId++, order: a.order }];
		if (a.key) saved = [...saved, { key: a.key, order: a.order }];
	}

	function finish(a: Attempt) {
		if (a.drop) {
			phase = 'lost';
			onstate?.('lost');
			return;
		}
		phase = 'done';
		if (!a.retry) {
			onstate?.('paid');
		} else if (a.hit) {
			seen.safe = true;
			onstate?.('safe');
		} else {
			seen.double = true;
			onstate?.('double');
		}
		checkDone();
	}

	function tick() {
		const a = attempt;
		if (!a || !(phase === 'send' || phase === 'process' || phase === 'reply')) return;
		elapsed += TICK;
		if (elapsed < LEG[phase]) return;
		elapsed = 0;
		if (phase === 'send') {
			phase = 'process';
			process(a);
		} else if (phase === 'process') {
			phase = 'reply';
		} else {
			finish(a);
		}
	}

	$effect(() => {
		const t = setInterval(tick, TICK);
		return () => clearInterval(t);
	});

	const led = $derived<'idle' | 'busy' | 'ok' | 'bad'>(
		inFlight ? 'busy' : phase === 'done' ? 'ok' : phase === 'lost' ? 'bad' : 'idle'
	);
	const progress = $derived(
		phase === 'send' || phase === 'process' || phase === 'reply'
			? Math.min(100, (elapsed / LEG[phase]) * 100)
			: 0
	);
	const backendStatus = $derived(
		phase === 'process' && attempt ? (attempt.hit ? tx.keyHit : tx.charging) : tx.idle
	);
	/** Rows after the first charge for the same order are duplicates. */
	const rows = $derived(
		charges.map((c, i) => ({
			...c,
			dup: charges.slice(0, i).some((p) => p.order === c.order)
		}))
	);
</script>

<div class="wrap">
	<div class="seg" role="group">
		<button
			type="button"
			class:on={mode === 'none'}
			disabled={inFlight || phase === 'lost'}
			onclick={() => setMode('none')}>{tx.modeNone}</button
		>
		<button
			type="button"
			class:on={mode === 'key'}
			disabled={inFlight || phase === 'lost'}
			onclick={() => setMode('key')}>{tx.modeKey}</button
		>
	</div>

	<div class="acts">
		<button type="button" class="cta" disabled={inFlight || phase === 'lost'} onclick={pay}
			>{tx.pay.replace('{price}', tx.price)}</button
		>
		<button
			type="button"
			class="line"
			class:ready={phase === 'lost'}
			disabled={phase !== 'lost'}
			onclick={retry}>{tx.retry}</button
		>
		<label class="check">
			<input type="checkbox" bind:checked={drop} disabled={inFlight} />
			<span>{tx.drop}</span>
		</label>
	</div>

	<MiniPhone {led} width={176} url="nimbus.com/pay">
		<div class="pstat" class:ok={phase === 'done'} class:bad={phase === 'lost'}>
			{#if inFlight}<span class="spin" aria-hidden="true"></span>{/if}
			{tx.phone[phase]}
		</div>
		{#if inFlight}
			<span class="bar"><i style="width:{progress}%"></i></span>
		{/if}
	</MiniPhone>

	{#if attempt}
		<div class="card">
			<span class="cap">{tx.requestLabel}</span>
			<div class="req">
				<code>POST /pay</code>
				{#if attempt.retry}<span class="tag">{tx.retryTag}</span>{/if}
			</div>
			{#if attempt.key}
				<code class="hdr">Idempotency-Key: {attempt.key}</code>
			{:else}
				<span class="faint">{tx.noKey}</span>
			{/if}
		</div>
	{/if}

	<div class="card">
		<div class="head">
			<Server active={phase === 'process'} slots={2} />
			<b>{tx.serverLabel}</b>
		</div>
		<div class="job" class:hit={phase === 'process' && attempt?.hit}>{backendStatus}</div>
		<span class="cap">{tx.savedLabel}</span>
		{#if mode === 'key' || saved.length}
			<div class="lane">
				{#if saved.length === 0}
					<span class="faint">{tx.savedEmpty}</span>
				{:else}
					{#each saved as s (s.key)}
						<span
							class="key"
							class:flash={phase === 'process' && attempt?.key === s.key && attempt.hit}
						>
							<code>{s.key}</code>
							<small>{tx.savedResult.replace('{n}', String(s.order))}</small>
						</span>
					{/each}
				{/if}
			</div>
		{:else}
			<span class="faint">{tx.savedEmpty}</span>
		{/if}
	</div>

	<div class="card">
		<span class="cap">{tx.bankLabel}</span>
		{#if rows.length === 0}
			<span class="faint">{tx.bankEmpty}</span>
		{:else}
			<ul class="bank">
				{#each rows as r (r.id)}
					<li class:dup={r.dup}>
						<span>{tx.orderTag.replace('{n}', String(r.order))}</span>
						{#if r.dup}<span class="tag bad">{tx.duplicate}</span>{/if}
						<b>{tx.price}</b>
					</li>
				{/each}
			</ul>
		{/if}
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
	.cta:disabled,
	.line:disabled {
		opacity: 0.45;
	}
	.line {
		border: 1px solid var(--color-line);
		background: var(--color-card);
		color: var(--color-ink);
	}
	.line:enabled:hover,
	.line.ready {
		border-color: var(--color-amber);
	}
	.check {
		display: flex;
		align-items: center;
		gap: 6px;
		border-radius: 12px;
		border: 1px solid var(--color-line);
		background: var(--color-card);
		padding: 7px 10px;
		font-size: 12px;
		font-weight: 600;
		color: var(--color-ink);
		cursor: pointer;
	}
	.check input {
		accent-color: var(--color-danger);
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
		text-align: center;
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
		flex: none;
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
	.bar {
		position: relative;
		display: block;
		height: 7px;
		margin-top: 6px;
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
	.cap {
		font-size: 9.5px;
		font-weight: 800;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--color-faint);
	}
	code {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 11.5px;
	}
	.req {
		display: flex;
		align-items: center;
		gap: 6px;
		font-weight: 700;
	}
	.hdr {
		align-self: flex-start;
		border-radius: 6px;
		padding: 2px 6px;
		background: var(--color-brand-soft);
		color: var(--color-brand);
		font-size: 11px;
		word-break: break-all;
	}
	.tag {
		border-radius: 999px;
		padding: 1px 7px;
		font-size: 10px;
		font-weight: 700;
		background: var(--color-amber-soft);
		color: var(--color-amber);
	}
	.tag.bad {
		background: var(--color-danger-soft);
		color: var(--color-danger);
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
		font-size: 11.5px;
		font-weight: 600;
		color: var(--color-ink);
	}
	.job.hit {
		color: var(--color-grass);
	}
	.faint {
		font-size: 11px;
		color: var(--color-faint);
	}
	.lane {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
	}
	.key {
		display: flex;
		flex-direction: column;
		line-height: 1.25;
		border-radius: 8px;
		border: 1px solid transparent;
		padding: 4px 7px;
		background: var(--color-paper);
		animation: pop 0.25s ease;
		transition: border-color 0.2s ease;
	}
	.key small {
		font-size: 9.5px;
		color: var(--color-muted);
	}
	.key.flash {
		border-color: var(--color-grass);
		background: var(--color-grass-soft);
	}
	.bank {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.bank li {
		display: flex;
		align-items: center;
		gap: 6px;
		border-radius: 8px;
		padding: 4px 8px;
		background: var(--color-paper);
		font-size: 11.5px;
		animation: pop 0.25s ease;
	}
	.bank li b {
		margin-left: auto;
		font-variant-numeric: tabular-nums;
	}
	.bank li.dup {
		background: var(--color-danger-soft);
		color: var(--color-danger);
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
		.key,
		.bank li {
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
