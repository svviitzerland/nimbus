<script lang="ts">
	import { onDestroy } from 'svelte';
	import LabBench from '../labs/LabBench.svelte';
	import {
		blockedCable,
		broadcast,
		forwarding,
		hop,
		type Cable,
		type Cables,
		type Frame,
		type Switch
	} from '../labs/stp';
	import type { StageProps, ExperimentText } from '$lib/chapters/types';

	let { text, onstate, oncomplete }: StageProps = $props();
	const tx = $derived(text as ExperimentText);

	const HOP_MS = 450;
	// a healthy broadcast here ends within two hops, so this many means it is going in circles
	const STORM_HOPS = 6;
	const SPOTS: Record<Switch, { x: number; y: number }> = {
		sw1: { x: 160, y: 34 },
		sw2: { x: 56, y: 156 },
		sw3: { x: 264, y: 156 }
	};
	const CABLES: { id: Cable; a: Switch; b: Switch }[] = [
		{ id: 'c12', a: 'sw1', b: 'sw2' },
		{ id: 'c13', a: 'sw1', b: 'sw3' },
		{ id: 'c23', a: 'sw2', b: 'sw3' }
	];
	const SWITCHES = Object.keys(SPOTS) as Switch[];

	let plugged = $state<Cables>({ c12: true, c13: true, c23: false });
	let stp = $state(false);
	let count = $state<Record<Switch, number>>({ sw1: 0, sw2: 0, sw3: 0 });
	let frames = $state<Frame[]>([]);
	let phase = $state<'idle' | 'running' | 'storm' | 'done'>('idle');
	let stormed = $state(false);
	let once = $state(false);
	let survived = $state(false);
	let hops = 0;
	let timer: ReturnType<typeof setInterval> | undefined;

	const blocked = $derived(blockedCable(plugged, stp));
	const busy = $derived(new Set(frames.map((f) => f.via)));

	function send() {
		clearInterval(timer);
		count = { sw1: 0, sw2: 0, sw3: 0 };
		hops = 0;
		phase = 'running';
		frames = broadcast('sw1', forwarding(plugged, stp));
		timer = setInterval(tick, HOP_MS);
	}

	function tick() {
		const next = hop(frames, forwarding(plugged, stp));
		for (const s of next.received) count[s]++;
		frames = next.frames;
		hops++;
		if (frames.length === 0) finish();
		else if (hops === STORM_HOPS) {
			phase = 'storm';
			stormed = true;
			onstate?.('storm');
			check();
		}
	}

	function finish() {
		clearInterval(timer);
		const wasStorm = phase === 'storm';
		phase = 'done';
		if (wasStorm) return onstate?.('calm');
		if (count.sw2 === 0 || count.sw3 === 0) return onstate?.('split');
		// the cables were changed while the copies were still travelling
		if (count.sw1 > 0 || count.sw2 > 1 || count.sw3 > 1) return onstate?.('calm');
		if (!stp || !plugged.c23) return onstate?.('plain');
		if (blocked) {
			once = true;
			onstate?.('once');
		} else {
			if (once) survived = true;
			onstate?.('failover');
		}
		check();
	}

	function check() {
		if (stormed && once && survived) oncomplete?.();
	}

	onDestroy(() => clearInterval(timer));

	const cableState = (c: Cable) =>
		!plugged[c] ? tx.labels.unplugged : blocked === c ? tx.labels.blocked : tx.labels.plugged;
</script>

<LabBench text={tx} done={[stormed, once, survived]}>
	<div class="lab-actions">
		<button type="button" class="lab-button primary" onclick={send}>{tx.labels.send}</button>
		<label class="lab-check"><input type="checkbox" bind:checked={stp} />{tx.labels.stp}</label>
	</div>
	<div class="lab-card">
		<svg viewBox="0 0 320 200" role="img" aria-label={tx.labels.map}>
			{#each CABLES as c (c.id)}
				{#if plugged[c.id]}
					<line
						x1={SPOTS[c.a].x}
						y1={SPOTS[c.a].y}
						x2={SPOTS[c.b].x}
						y2={SPOTS[c.b].y}
						class="cable"
						class:blocked={blocked === c.id}
						class:busy={busy.has(c.id)}
						class:storm={phase === 'storm' && busy.has(c.id)}
					/>
				{/if}
				{#if blocked === c.id}
					<!-- the blocked port sits on the Switch 3 side -->
					<g transform="translate(212 156)" class="stop">
						<circle r="9" />
						<path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" />
					</g>
				{/if}
			{/each}
			{#each SWITCHES as s (s)}
				<g transform="translate({SPOTS[s].x} {SPOTS[s].y})" class="switch">
					<rect x="-46" y="-22" width="92" height="44" rx="10" />
					<text y="-4" class="name"
						>{tx.labels[s]}{stp && s === 'sw1' ? ` (${tx.labels.root})` : ''}</text
					>
					<text y="14" class="n" class:many={count[s] > 1}>{count[s]}</text>
				</g>
			{/each}
		</svg>
		<p class="status" class:bad={phase === 'storm'} role="status">{tx.labels[phase]}</p>
		<p class="lab-caption">{tx.labels.copies}</p>
	</div>
	<fieldset>
		<legend class="lab-label">{tx.labels.cables}</legend>
		<div class="lab-actions">
			{#each CABLES as c (c.id)}
				<button
					type="button"
					class="lab-button"
					aria-pressed={plugged[c.id]}
					onclick={() => (plugged[c.id] = !plugged[c.id])}
					>{tx.labels[c.a]} + {tx.labels[c.b]}<small>{cableState(c.id)}</small></button
				>
			{/each}
		</div>
	</fieldset>
</LabBench>

<style>
	svg {
		display: block;
		width: min(100%, 360px);
		margin: 0 auto;
	}
	.cable {
		stroke: var(--color-faint);
		stroke-width: 4;
		stroke-linecap: round;
		transition: stroke 0.2s ease;
	}
	.cable.busy {
		stroke: var(--color-brand);
	}
	.cable.storm {
		stroke: var(--color-danger);
		stroke-width: 6;
	}
	.cable.blocked {
		stroke: var(--color-line);
	}
	.stop circle {
		fill: var(--color-amber);
	}
	.stop path {
		stroke: #fff;
		stroke-width: 2;
		stroke-linecap: round;
	}
	.switch rect {
		fill: var(--color-card);
		stroke: var(--color-line);
		stroke-width: 1.5;
	}
	.switch text {
		text-anchor: middle;
		fill: var(--color-ink);
	}
	.name {
		font-size: 10.5px;
		font-weight: 600;
	}
	.n {
		font-size: 14px;
		font-weight: 800;
	}
	.switch .n.many {
		fill: var(--color-danger);
	}
	.status {
		margin: 8px 0 0;
		text-align: center;
		font-size: 15px;
		font-weight: 700;
		color: var(--color-brand);
	}
	.status.bad {
		color: var(--color-danger);
	}
	.lab-caption {
		margin: 2px 0 0;
		text-align: center;
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
	}
	legend {
		margin-bottom: 8px;
	}
	small {
		display: block;
		font-size: 11px;
		font-weight: 500;
		opacity: 0.8;
	}
	@media (prefers-reduced-motion: reduce) {
		.cable {
			transition: none;
		}
	}
</style>
