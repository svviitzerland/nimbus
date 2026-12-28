<script lang="ts">
	import LabBench from '../labs/LabBench.svelte';
	import { atLeast, CULPRIT, DEVICES, poll, type DeviceId } from '../labs/snmp';
	import type { StageProps, ExperimentText } from '$lib/chapters/types';

	let { text, onstate, oncomplete }: StageProps = $props();
	const tx = $derived(text as ExperimentText);

	let polls = $state(0);
	let level = $state(7);
	let picked = $state<DeviceId | null>(null);

	const compared = $derived(polls >= 2);
	let filtered = $state(false);
	let found = $state(false);
	const lines = $derived(atLeast(level));

	function pollAll() {
		polls++;
		if (polls === 1) onstate?.('firstPoll');
		else if (polls === 2) onstate?.('secondPoll');
	}
	function filter() {
		if (level > 3 || filtered) return;
		filtered = true;
		onstate?.('filtered');
	}
	function pick(d: DeviceId) {
		picked = d;
		if (d !== CULPRIT) return onstate?.(d === 'core' ? 'wrongCore' : 'wrong');
		if (!compared || !filtered) return onstate?.('early');
		found = true;
		onstate?.('found');
		oncomplete?.();
	}
</script>

<LabBench text={tx} done={[compared, filtered, found]}>
	<div class="lab-actions">
		<button type="button" class="lab-button primary" onclick={pollAll}>{tx.labels.poll}</button>
		<span class="lab-caption" role="status"
			>{polls ? tx.labels.reading.replace('{n}', String(polls)) : tx.labels.noReading}</span
		>
	</div>
	<div class="lab-card scroll">
		<table>
			<thead>
				<tr>
					<th scope="col">{tx.labels.device}</th>
					<th scope="col">{tx.labels.cpu}</th>
					<th scope="col">{tx.labels.errors}</th>
					<th scope="col">{tx.labels.change}</th>
				</tr>
			</thead>
			<tbody>
				{#each DEVICES as d (d)}
					{@const r = polls ? poll(d, polls) : null}
					<tr>
						<th scope="row">{tx.labels[d]}</th>
						<td>{r ? `${r.cpu}%` : ''}</td>
						<td>{r ? r.errors : ''}</td>
						<td class:up={r?.change}>{r?.change == null ? '' : `+${r.change}`}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="lab-card">
		<label class="lab-label"
			>{tx.labels.filter}<select class="lab-input" bind:value={level} onchange={filter}
				><option value={7}>{tx.labels.all}</option><option value={5}>{tx.labels.notice}</option
				><option value={3}>{tx.labels.error}</option></select
			></label
		>
		<ul class="lab-code log" aria-label={tx.labels.log}>
			{#each lines as l (l.time)}
				<li class:bad={l.severity <= 3}>
					<span>{l.time}</span><b>{l.severity}</b><span>{tx.labels[l.device]}</span><span
						>{l.message}</span
					>
				</li>
			{/each}
		</ul>
	</div>
	<fieldset>
		<legend>{tx.labels.ask}</legend>
		<div class="lab-actions">
			{#each DEVICES as d (d)}
				<button type="button" class="lab-button" aria-pressed={picked === d} onclick={() => pick(d)}
					>{tx.labels[d]}</button
				>
			{/each}
		</div>
	</fieldset>
</LabBench>

<style>
	.scroll {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 13px;
		color: var(--color-ink);
	}
	th,
	td {
		padding: 8px 6px;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	th:first-child {
		text-align: left;
	}
	thead th {
		font-size: 11px;
		font-weight: 600;
		color: var(--color-muted);
	}
	tbody tr {
		height: 38px;
		border-top: 1px solid var(--color-line);
	}
	tbody th {
		font-weight: 600;
	}
	td.up {
		font-weight: 800;
		color: var(--color-danger);
	}
	.log {
		list-style: none;
		white-space: normal;
	}
	.log li {
		display: grid;
		grid-template-columns: 62px 14px minmax(90px, 150px) 1fr;
		gap: 8px;
		padding: 3px 0;
	}
	.log li.bad b,
	.log li.bad span:last-child {
		color: var(--color-danger);
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
	}
	legend {
		margin-bottom: 8px;
		font-size: 14px;
		font-weight: 700;
		color: var(--color-ink);
	}
	@media (max-width: 600px) {
		.log li {
			grid-template-columns: 62px 14px 1fr;
		}
		.log li span:last-child {
			grid-column: 3;
		}
	}
</style>
