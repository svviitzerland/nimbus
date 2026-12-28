<script lang="ts">
	import LabBench from '../labs/LabBench.svelte';
	import { attempt, redrive, start } from '../labs/dead-letter';
	import type { StageProps, ExperimentText } from '$lib/chapters/types';

	let { text, onstate, oncomplete }: StageProps = $props();
	const tx = $derived(text as ExperimentText);

	const LIMIT = 3;
	const TRIES = 4;
	let s = $state(start());
	let limited = $state(false);
	let stuck = $state(false);
	let aside = $state(false);
	let rescued = $state(false);

	function run() {
		for (let i = 0; i < TRIES; i++) s = attempt(s, limited ? LIMIT : null);
		const front = s.queue[0];
		if (s.sent.length === 5) {
			rescued = true;
			onstate?.('done');
		} else if (s.dead.length && !s.queue.length) {
			aside = true;
			onstate?.('aside');
		} else if (!limited && front?.attempts > 1) {
			stuck = true;
			onstate?.('stuck');
		} else onstate?.('moving');
		check();
	}
	function fix() {
		s = redrive(s);
		onstate?.('redriven');
	}
	function check() {
		if (stuck && aside && rescued) oncomplete?.();
	}
	const n = (label: string, v: number) => tx.labels[label].replace('{n}', String(v));
</script>

<LabBench text={tx} done={[stuck, aside, rescued]}>
	<div class="lab-actions">
		<button type="button" class="lab-button primary" disabled={!s.queue.length} onclick={run}
			>{tx.labels.run}</button
		>
		<label class="lab-check"
			><input type="checkbox" bind:checked={limited} />{tx.labels.limit}</label
		>
		<button type="button" class="lab-button" onclick={() => (s = start())}>{tx.labels.reset}</button
		>
	</div>
	<div class="lab-card">
		<h3>{tx.labels.queue}</h3>
		<ol>
			{#each s.queue as j, i (j.id)}
				<li class:bad={j.attempts > 0}>
					<b>{n('job', j.id)}</b>
					{#if j.attempts}<span>{n('fails', j.attempts)}</span>
					{:else if i === 0}<span>{tx.labels.first}</span>{/if}
				</li>
			{:else}<li class="none">{tx.labels.empty}</li>{/each}
		</ol>
	</div>
	<div class="lab-grid">
		<div class="lab-card">
			<h3>{tx.labels.dead}</h3>
			<ol>
				{#each s.dead as j (j.id)}
					<li class="bad"><b>{n('job', j.id)}</b><span>{n('fails', j.attempts)}</span></li>
				{:else}<li class="none">{tx.labels.empty}</li>{/each}
			</ol>
			{#if s.dead.length}
				<button type="button" class="lab-button fix" onclick={fix}>{tx.labels.fix}</button>
			{/if}
		</div>
		<div class="lab-card" aria-live="polite">
			<h3>{tx.labels.sent}</h3>
			<ol>
				{#each s.sent as j (j)}<li class="ok"><b>{n('job', j)}</b></li>
				{:else}<li class="none">{tx.labels.empty}</li>{/each}
			</ol>
		</div>
	</div>
</LabBench>

<style>
	h3 {
		margin: 0 0 10px;
		font-size: 13px;
		font-weight: 700;
		color: var(--color-ink);
	}
	ol {
		display: flex;
		min-height: 50px;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 8px;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: flex;
		min-height: 48px;
		flex-direction: column;
		justify-content: center;
		border: 1px solid var(--color-line);
		border-radius: 12px;
		background: var(--color-paper);
		padding: 6px 12px;
		font-size: 13px;
		color: var(--color-ink);
	}
	li span {
		font-size: 11px;
		color: var(--color-muted);
	}
	li.bad {
		border-color: var(--color-danger);
	}
	li.bad span {
		color: var(--color-danger);
	}
	li.ok {
		border-color: var(--color-grass);
	}
	li.none {
		border: 0;
		background: none;
		padding-left: 0;
		color: var(--color-muted);
	}
	.fix {
		margin-top: 12px;
	}
</style>
