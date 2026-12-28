<script lang="ts">
	import LabBench from '../labs/LabBench.svelte';
	import {
		depth,
		duration,
		selfTime,
		slowest,
		SPANS,
		TOTAL,
		traces,
		type Span,
		type SpanId
	} from '../labs/tracing';
	import type { StageProps, ExperimentText } from '$lib/chapters/types';

	let { text, onstate, oncomplete }: StageProps = $props();
	const tx = $derived(text as ExperimentText);

	let pass = $state(false);
	let shown = $state<Span[][]>([]);
	let picked = $state<SpanId | null>(null);
	let broken = $state(false);
	let joined = $state(false);
	let found = $state(false);

	function send() {
		shown = traces(pass);
		picked = null;
		if (pass) joined = true;
		else broken = true;
		onstate?.(pass ? 'joined' : 'broken');
		check();
	}
	function pick(s: Span) {
		picked = s.id;
		if (shown.length > 1) return onstate?.('tooSoon');
		if (s.id === slowest()) {
			found = true;
			onstate?.('found');
			check();
		} else onstate?.(SPANS.some((c) => c.parent === s.id) ? 'parent' : 'small');
	}
	function check() {
		if (broken && joined && found) oncomplete?.();
	}
	const ms = (label: string, n: number) => tx.labels[label].replace('{ms}', String(n));
</script>

<LabBench text={tx} done={[broken, joined, found]}>
	<div class="lab-actions">
		<button type="button" class="lab-button primary" onclick={send}>{tx.labels.send}</button>
		<label class="lab-check"><input type="checkbox" bind:checked={pass} />{tx.labels.pass}</label>
	</div>
	{#if shown.length === 0}
		<div class="lab-card"><p class="lab-caption">{tx.labels.empty}</p></div>
	{:else}
		<p class="lab-caption">{tx.labels.pick}</p>
	{/if}
	{#each shown as spans, i (i)}
		<section class="lab-card">
			<h3>{tx.labels.trace.replace('{n}', String(i + 1))}</h3>
			<ul>
				{#each spans as s (s.id)}
					<li>
						<button
							type="button"
							class="row"
							class:on={picked === s.id}
							aria-pressed={picked === s.id}
							onclick={() => pick(s)}
						>
							<span class="name" style="padding-left:{(depth(s) - depth(spans[0])) * 12}px"
								>{tx.labels[s.id]}</span
							>
							<span class="track" aria-hidden="true"
								><i
									class:slow={found && picked === s.id}
									style="left:{(s.start / TOTAL) * 100}%;width:{(duration(s) / TOTAL) * 100}%"
								></i></span
							>
							<span class="ms">{ms('total', duration(s))}</span>
							{#if picked === s.id && shown.length === 1}
								<span class="own">{ms('own', selfTime(s))}</span>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</LabBench>

<style>
	h3 {
		margin: 0 0 8px;
		font-size: 13px;
		font-weight: 700;
		color: var(--color-ink);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.row {
		display: grid;
		width: 100%;
		min-height: 44px;
		grid-template-columns: minmax(110px, 190px) 1fr 100px;
		align-items: center;
		gap: 4px 10px;
		border-radius: 10px;
		padding: 6px 8px;
		text-align: left;
		font-size: 13px;
		color: var(--color-ink);
	}
	.row:hover,
	.row.on {
		background: var(--color-brand-soft);
	}
	.name {
		font-weight: 600;
	}
	.track {
		position: relative;
		height: 12px;
		border-radius: 6px;
		background: var(--color-paper);
	}
	.track i {
		position: absolute;
		inset-block: 0;
		min-width: 3px;
		border-radius: 6px;
		background: var(--color-brand);
	}
	.track i.slow {
		background: var(--color-danger);
	}
	.ms {
		text-align: right;
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		color: var(--color-muted);
	}
	.own {
		grid-column: 2 / -1;
		font-size: 12px;
		font-weight: 600;
		color: var(--color-brand);
	}
	@media (max-width: 600px) {
		.row {
			grid-template-columns: 1fr auto;
		}
		.track {
			grid-column: 1 / -1;
			grid-row: 2;
		}
		.own {
			grid-column: 1 / -1;
		}
	}
</style>
