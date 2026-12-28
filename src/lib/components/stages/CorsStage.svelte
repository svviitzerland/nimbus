<script lang="ts">
	import LabBench from '../labs/LabBench.svelte';
	import { corsRequest, ORIGINS, type CorsRequest } from '../labs/cors';
	import type { StageProps, ExperimentText } from '$lib/chapters/types';

	let { text, onstate, oncomplete }: StageProps = $props();
	const tx = $derived(text as ExperimentText);

	let from = $state<CorsRequest['from']>('site');
	let method = $state<CorsRequest['method']>('GET');
	let allow = $state<CorsRequest['allow']>('none');
	let allowDelete = $state(false);

	// the last request keeps its own settings, so changing a control never rewrites what happened
	let last = $state<(CorsRequest & ReturnType<typeof corsRequest>) | null>(null);
	let blocked = $state(false);
	let read = $state(false);
	let deleted = $state(false);
	let keptOut = $state(false);

	function send() {
		const req = { from, method, allow, allowDelete };
		const res = corsRequest(req);
		last = { ...req, ...res };

		if (from === 'outside') {
			if (res.readable) onstate?.('outsideRead');
			else {
				// only counts once the API is open to nimbus.com, otherwise nobody gets in
				if (allow === 'site') keptOut = true;
				onstate?.(allow === 'site' ? 'outsideBlocked' : res.sent ? 'blocked' : 'preflightBlocked');
			}
		} else if (!res.sent) onstate?.('preflightBlocked');
		else if (!res.readable) {
			blocked = true;
			onstate?.('blocked');
		} else if (method === 'DELETE') {
			deleted = true;
			onstate?.('deleted');
		} else {
			read = true;
			onstate?.('read');
		}
		if (blocked && read && deleted && keptOut) oncomplete?.();
	}

	const log = $derived.by(() => {
		if (!last) return '';
		const origin = `Origin: ${ORIGINS[last.from]}`;
		const allowed =
			last.allow === 'none'
				? ''
				: `\nAccess-Control-Allow-Origin: ${last.allow === 'any' ? '*' : ORIGINS.site}`;
		const parts: string[] = [];
		if (last.preflight)
			parts.push(
				`OPTIONS /products/7\n${origin}\nAccess-Control-Request-Method: DELETE\n\n204 No Content${allowed}${last.allowDelete ? '\nAccess-Control-Allow-Methods: DELETE' : ''}`
			);
		if (last.method === 'GET') parts.push(`GET /products\n${origin}\n\n200 OK${allowed}`);
		else
			parts.push(
				last.sent
					? `DELETE /products/7\n${origin}\n\n200 OK${allowed}`
					: `DELETE /products/7 (${tx.labels.notSent})`
			);
		return parts.join('\n\n');
	});
</script>

<LabBench text={tx} done={[blocked, read, deleted, keptOut]}>
	<div class="lab-grid">
		<div class="lab-card controls">
			<label class="lab-label"
				>{tx.labels.page}<select class="lab-input" bind:value={from}
					><option value="site">{ORIGINS.site}</option><option value="outside"
						>{ORIGINS.outside}</option
					></select
				></label
			>
			<label class="lab-label"
				>{tx.labels.method}<select class="lab-input" bind:value={method}
					><option value="GET">{tx.labels.get}</option><option value="DELETE"
						>{tx.labels.delete}</option
					></select
				></label
			>
		</div>
		<div class="lab-card controls">
			<strong>{tx.labels.api}</strong>
			<label class="lab-label"
				>{tx.labels.allow}<select class="lab-input" bind:value={allow}
					><option value="none">{tx.labels.none}</option><option value="site">{ORIGINS.site}</option
					><option value="any">{tx.labels.any}</option></select
				></label
			>
			<label class="lab-check"
				><input type="checkbox" bind:checked={allowDelete} />{tx.labels.allowDelete}</label
			>
		</div>
	</div>
	<div class="lab-actions">
		<button type="button" class="lab-button primary" onclick={send}>{tx.labels.send}</button>
	</div>
	<div class="lab-card">
		<span class="lab-label">{tx.labels.verdict}</span>
		<p class="verdict" class:ok={last?.readable} class:bad={last && !last.readable} role="status">
			{!last
				? tx.labels.waiting
				: last.readable
					? tx.labels.readable
					: last.sent
						? tx.labels.unreadable
						: tx.labels.unsent}
		</p>
		{#if last}
			<span class="lab-label">{tx.labels.traffic}</span>
			<pre class="lab-code">{log}</pre>
		{/if}
	</div>
</LabBench>

<style>
	.controls {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.controls strong {
		font-size: 13px;
		color: var(--color-ink);
	}
	.verdict {
		margin: 6px 0 12px;
		font-size: 15px;
		font-weight: 700;
		color: var(--color-muted);
	}
	.verdict.ok {
		color: var(--color-grass);
	}
	.verdict.bad {
		color: var(--color-danger);
	}
</style>
