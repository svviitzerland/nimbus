<script lang="ts">
	import Server from '$lib/components/Server.svelte';
	import type { LessonText } from '$lib/chapters/types';
	import type { ClientKey, RateLimitText } from '$lib/chapters/web/rate-limit/types';

	let {
		text,
		oncomplete,
		onstate
	}: { text: LessonText; oncomplete?: () => void; onstate?: (s: string) => void } = $props();
	const tx = $derived(text as RateLimitText);

	const TICK = 100;
	const CAPACITY = 5; // tokens in a full bucket
	const REFILL = 1; // tokens added per second
	const SERVER_MAX = 8; // requests per second the backend handles before it fails
	const WINDOW = 1000;
	const FLOOD = 20;
	const LOG_ROWS = 6;

	type Code = 'ok' | 'limited' | 'overloaded';
	type Row = { id: number; client: ClientKey; code: Code; retry: number };

	let mode = $state<'off' | 'on'>('off');
	let now = $state(0);
	let buckets = $state<Record<ClientKey, number>>({ visitor: CAPACITY, bot: CAPACITY });
	let forwarded = $state<number[]>([]);
	let log = $state<Row[]>([]);
	/** Each client's most recent answer, so the visitor's result is not buried under bot rows. */
	let last = $state<Record<ClientKey, Code | null>>({ visitor: null, bot: null });
	let floodLeft = $state(0);
	let rowId = 0;
	let lastBotLimited = -Infinity;
	/** Reactions said once per flood, so Nim is not interrupted twenty times. */
	let floodSaid = { overload: false, limited: false };
	const seen = { overload: false, protected: false };
	let completed = false;

	function checkDone() {
		if (!completed && seen.overload && seen.protected) {
			completed = true;
			oncomplete?.();
		}
	}

	function setMode(m: 'off' | 'on') {
		if (m === mode || floodLeft > 0) return;
		mode = m;
		buckets = { visitor: CAPACITY, bot: CAPACITY };
		forwarded = [];
		log = [];
		last = { visitor: null, bot: null };
	}

	function respond(client: ClientKey, code: Code, retry = 0) {
		log = [{ id: rowId++, client, code, retry }, ...log].slice(0, LOG_ROWS);
		last[client] = code;
		if (client === 'bot') {
			if (code === 'overloaded' && !floodSaid.overload) {
				floodSaid.overload = true;
				seen.overload = true;
				onstate?.('overload');
			} else if (code === 'limited') {
				lastBotLimited = now;
				if (!floodSaid.limited) {
					floodSaid.limited = true;
					onstate?.('limited');
				}
			}
		} else if (code === 'overloaded') {
			seen.overload = true;
			onstate?.('visitorFail');
		} else if (code === 'ok') {
			if (mode === 'on' && now - lastBotLimited < 3000) {
				seen.protected = true;
				onstate?.('protected');
			} else {
				onstate?.('ok');
			}
		}
		checkDone();
	}

	function request(client: ClientKey) {
		if (mode === 'on') {
			if (buckets[client] < 1) {
				// Seconds until the bucket holds one whole token again.
				const retry = Math.max(1, Math.ceil((1 - buckets[client]) / REFILL));
				respond(client, 'limited', retry);
				return;
			}
			buckets[client] -= 1;
		}
		const recent = forwarded.filter((t) => now - t < WINDOW);
		forwarded = [...recent, now];
		respond(client, recent.length >= SERVER_MAX ? 'overloaded' : 'ok');
	}

	function flood() {
		if (floodLeft > 0) return;
		floodSaid = { overload: false, limited: false };
		floodLeft = FLOOD;
	}

	function tick() {
		now += TICK;
		for (const c of ['visitor', 'bot'] as const) {
			buckets[c] = Math.min(CAPACITY, buckets[c] + (REFILL * TICK) / 1000);
		}
		if (floodLeft > 0) {
			floodLeft -= 1;
			request('bot');
		}
		if (forwarded.length && now - forwarded[0] >= WINDOW) {
			forwarded = forwarded.filter((t) => now - t < WINDOW);
		}
	}

	$effect(() => {
		const t = setInterval(tick, TICK);
		return () => clearInterval(t);
	});

	const load = $derived(forwarded.filter((t) => now - t < WINDOW).length);
	const overloaded = $derived(load > SERVER_MAX);
	const statusText = (code: Code) => tx.status[code];
</script>

<div class="wrap">
	<div class="seg" role="group">
		<button
			type="button"
			class:on={mode === 'off'}
			disabled={floodLeft > 0}
			onclick={() => setMode('off')}>{tx.modeOff}</button
		>
		<button
			type="button"
			class:on={mode === 'on'}
			disabled={floodLeft > 0}
			onclick={() => setMode('on')}>{tx.modeOn}</button
		>
	</div>

	<div class="clients">
		{#each ['visitor', 'bot'] as const as c (c)}
			<div class="client" class:bot={c === 'bot'}>
				<b>{tx.clients[c]}</b>
				{#if c === 'visitor'}
					<button type="button" class="cta" onclick={() => request('visitor')}>{tx.send}</button>
				{:else}
					<button type="button" class="line" disabled={floodLeft > 0} onclick={flood}
						>{tx.flood}</button
					>
				{/if}
				{#if last[c]}
					<span class="code {last[c]}">{statusText(last[c])}</span>
				{/if}
				{#if mode === 'on'}
					<span
						class="bucket"
						aria-label={tx.tokens.replace('{n}', String(Math.floor(buckets[c])))}
					>
						{#each Array(CAPACITY) as _, i (i)}
							<i class:full={i < Math.floor(buckets[c])}></i>
						{/each}
					</span>
					<small>{tx.tokens.replace('{n}', String(Math.floor(buckets[c])))}</small>
				{/if}
			</div>
		{/each}
	</div>

	<div class="card limiter" class:active={mode === 'on'}>
		<b>{tx.limiterLabel}</b>
		<span class="faint">{mode === 'on' ? tx.limiterNote : tx.limiterOff}</span>
	</div>

	<div class="card">
		<div class="head">
			<Server active={load > 0} slots={2} />
			<b>{tx.serverLabel}</b>
			<span class="chip" class:bad={overloaded} class:good={!overloaded}
				>{overloaded ? tx.overloaded : tx.healthy}</span
			>
		</div>
		<span class="bar" class:bad={overloaded}
			><i style="width:{Math.min(100, (load / SERVER_MAX) * 100)}%"></i></span
		>
		<small class="faint">{tx.load.replace('{n}', String(load))}</small>
	</div>

	<div class="card">
		<span class="cap">{tx.logLabel}</span>
		{#if log.length === 0}
			<span class="faint">{tx.logEmpty}</span>
		{:else}
			<ul class="log">
				{#each log as r (r.id)}
					<li>
						<span class="who" class:bot={r.client === 'bot'}>{tx.clients[r.client]}</span>
						<code>GET /api/products</code>
						<span class="code {r.code}">{statusText(r.code)}</span>
						{#if r.code === 'limited'}
							<code class="ra">{tx.retryAfter.replace('{s}', String(r.retry))}</code>
						{/if}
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
	.cta,
	.line {
		border-radius: 12px;
		padding: 8px 12px;
		font-size: 12px;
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
	.cta:hover {
		filter: brightness(1.18);
	}
	.line {
		border: 1px solid var(--color-danger);
		background: var(--color-card);
		color: var(--color-danger);
	}
	.line:disabled {
		opacity: 0.45;
	}

	.clients {
		display: grid;
		width: 100%;
		grid-template-columns: 1fr 1fr;
		gap: 6px;
	}
	.client {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		border-radius: 14px;
		border: 1px solid var(--color-line);
		background: var(--color-card);
		padding: 8px;
		text-align: center;
	}
	.client b {
		font-size: 12px;
	}
	.client small {
		font-size: 10px;
		color: var(--color-muted);
		font-variant-numeric: tabular-nums;
	}
	.bucket {
		display: flex;
		gap: 4px;
	}
	.bucket i {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		border: 1.5px solid var(--color-line);
		background: var(--color-paper);
		transition: background 0.2s ease;
	}
	.bucket i.full {
		border-color: var(--color-amber);
		background: var(--color-amber);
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
	.limiter {
		align-items: center;
		gap: 2px;
		font-size: 12px;
	}
	.limiter.active {
		border-color: var(--color-brand);
		background: var(--color-brand-soft);
	}
	.limiter.active b {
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
	.chip {
		margin-left: auto;
		border-radius: 999px;
		padding: 1px 8px;
		font-size: 10.5px;
		font-weight: 700;
	}
	.chip.good {
		background: var(--color-grass-soft);
		color: var(--color-grass);
	}
	.chip.bad {
		background: var(--color-danger-soft);
		color: var(--color-danger);
	}
	.bar {
		position: relative;
		height: 8px;
		border-radius: 999px;
		background: var(--color-paper);
		border: 1px solid var(--color-line);
		overflow: hidden;
	}
	.bar i {
		position: absolute;
		inset: 0 auto 0 0;
		background: var(--color-grass);
		transition:
			width 0.1s linear,
			background 0.2s ease;
	}
	.bar.bad i {
		background: var(--color-danger);
	}
	.faint {
		font-size: 11px;
		color: var(--color-faint);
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
		font-size: 10.5px;
	}
	.log {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.log li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
		border-radius: 8px;
		padding: 4px 8px;
		background: var(--color-paper);
		font-size: 11px;
		animation: pop 0.2s ease;
	}
	.who {
		min-width: 64px;
		font-weight: 700;
	}
	.who.bot {
		color: var(--color-danger);
	}
	.code {
		border-radius: 999px;
		padding: 1px 7px;
		font-size: 10px;
		font-weight: 700;
	}
	.code.ok {
		background: var(--color-grass-soft);
		color: var(--color-grass);
	}
	.code.limited {
		background: var(--color-amber-soft);
		color: var(--color-amber);
	}
	.code.overloaded {
		background: var(--color-danger-soft);
		color: var(--color-danger);
	}
	.ra {
		color: var(--color-muted);
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.log li {
			animation: none;
		}
		.bar i,
		.bucket i {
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
			font-size: 13px;
		}
	}
</style>
