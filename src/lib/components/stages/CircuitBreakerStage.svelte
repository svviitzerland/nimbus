<script lang="ts">
	import LabBench from '../labs/LabBench.svelte';
	import { call, COOLDOWN, fresh, settle, type Outcome } from '../labs/breaker';
	import type { StageProps, ExperimentText } from '$lib/chapters/types';

	let { text, onstate, oncomplete }: StageProps = $props();
	const tx = $derived(text as ExperimentText);

	let enabled = $state(false);
	let healthy = $state(false);
	let now = $state(0);
	let breaker = $state(fresh());
	let orders = $state<{ n: number; outcome: Outcome; seconds: number }[]>([]);
	let slow = $state(false);
	let fast = $state(false);
	let recovered = $state(false);

	const cur = $derived(settle(breaker, now));
	const remaining = $derived(Math.max(0, Math.ceil(breaker.openedAt + COOLDOWN - now)));

	function order() {
		const before = cur.state;
		const r = call(breaker, healthy, enabled, now);
		breaker = r.breaker;
		now += r.seconds;
		const n = (orders[0]?.n ?? 0) + 1;
		orders = [{ n, outcome: r.outcome, seconds: r.seconds }, ...orders].slice(0, 5);

		if (r.outcome === 'rejected') {
			fast = true;
			onstate?.(healthy ? 'early' : 'rejected');
		} else if (r.outcome === 'ok') {
			if (enabled && before === 'half') {
				recovered = true;
				onstate?.('recovered');
			} else onstate?.('fine');
		} else if (!enabled) {
			slow = true;
			onstate?.('slow');
		} else if (r.breaker.state === 'open') onstate?.(before === 'half' ? 'reopened' : 'opened');
		else onstate?.('counting');
		if (slow && fast && recovered) oncomplete?.();
	}
	function toggle() {
		breaker = fresh();
	}
	const n = (label: string, v: number) =>
		tx.labels[label].replace('{n}', String(v).replace('.', tx.labels.decimal));
</script>

<LabBench text={tx} done={[slow, fast, recovered]}>
	<div class="lab-card">
		<label class="lab-check"
			><input type="checkbox" bind:checked={enabled} onchange={toggle} />{tx.labels.breaker}</label
		>
		<label class="lab-check"
			><input type="checkbox" bind:checked={healthy} />{tx.labels.healthy}</label
		>
	</div>
	<div class="lab-actions">
		<button type="button" class="lab-button primary" onclick={order}>{tx.labels.order}</button>
		<button type="button" class="lab-button" onclick={() => (now += COOLDOWN)}
			>{tx.labels.wait}</button
		>
	</div>
	<div class="lab-grid">
		<div class="lab-card" role="status">
			<span class="lab-label">{tx.labels.state}</span>
			<p
				class="state"
				class:ok={enabled && cur.state === 'closed'}
				class:bad={enabled && cur.state === 'open'}
				class:half={enabled && cur.state === 'half'}
			>
				{enabled ? tx.labels[cur.state] : tx.labels.off}
			</p>
			{#if enabled && cur.state === 'closed'}
				<p class="lab-caption">{n('failures', cur.failures)}</p>
			{:else if enabled && cur.state === 'open'}
				<p class="lab-caption">{n('remaining', remaining)}</p>
			{/if}
		</div>
		<div class="lab-card">
			<span class="lab-label">{tx.labels.log}</span>
			<ul>
				{#each orders as o (o.n)}
					<li class={o.outcome}>
						<span>{tx.labels[o.outcome]}</span><b>{n('seconds', o.seconds)}</b>
					</li>
				{:else}<li>{tx.labels.empty}</li>{/each}
			</ul>
		</div>
	</div>
</LabBench>

<style>
	.state {
		margin: 6px 0 0;
		font-size: 16px;
		font-weight: 700;
		color: var(--color-muted);
	}
	.state.ok {
		color: var(--color-grass);
	}
	.state.bad {
		color: var(--color-danger);
	}
	.state.half {
		color: var(--color-amber);
	}
	ul {
		display: flex;
		min-height: 130px;
		flex-direction: column;
		gap: 6px;
		list-style: none;
		margin: 8px 0 0;
		padding: 0;
		font-size: 13px;
		color: var(--color-muted);
	}
	li {
		display: flex;
		justify-content: space-between;
		gap: 10px;
	}
	li b {
		font-variant-numeric: tabular-nums;
	}
	li.ok b {
		color: var(--color-grass);
	}
	li.timeout b {
		color: var(--color-danger);
	}
	li.rejected b {
		color: var(--color-brand);
	}
</style>
