<script lang="ts">
	import ProviderLogo from '../ProviderLogo.svelte';
	import type { LessonText } from '$lib/chapters/types';
	import type { CapstoneText } from '$lib/chapters/capstone/types';

	let {
		text,
		oncomplete,
		onstate
	}: { text: LessonText; oncomplete?: () => void; onstate?: (s: string) => void } = $props();
	const tx = $derived(text as CapstoneText);

	let picked = $state('');
	let done = false;

	function pick(k: string) {
		picked = k;
		onstate?.('picked');
		if (!done) {
			done = true;
			oncomplete?.();
		}
		try {
			localStorage.setItem('nimbus-track', k);
		} catch {
			/* storage may be unavailable, the pick still counts */
		}
	}
</script>

<div class="flex h-full w-full flex-col items-center justify-center gap-4">
	<!-- pick the provider you want to learn first -->
	<div class="cards">
		<button type="button" class="prov" class:on={picked === 'aws'} onclick={() => pick('aws')}>
			<span class="soon">{tx.comingSoon}</span>
			<span class="mark"><ProviderLogo id="aws" size={26} /></span>
			<b>{tx.providers[0].name}</b>
			<span class="psub">{tx.providers[0].sub}</span>
			{#if picked === 'aws'}<span class="pickedtag">{tx.pickedTag}</span>{/if}
		</button>
		<button type="button" class="prov" class:on={picked === 'gcp'} onclick={() => pick('gcp')}>
			<span class="soon">{tx.comingSoon}</span>
			<span class="mark"><ProviderLogo id="gcp" size={26} /></span>
			<b>{tx.providers[1].name}</b>
			<span class="psub">{tx.providers[1].sub}</span>
			{#if picked === 'gcp'}<span class="pickedtag">{tx.pickedTag}</span>{/if}
		</button>
		<button type="button" class="prov" class:on={picked === 'azure'} onclick={() => pick('azure')}>
			<span class="soon">{tx.comingSoon}</span>
			<span class="mark"><ProviderLogo id="azure" size={26} /></span>
			<b>{tx.providers[2].name}</b>
			<span class="psub">{tx.providers[2].sub}</span>
			{#if picked === 'azure'}<span class="pickedtag">{tx.pickedTag}</span>{/if}
		</button>
	</div>

	<p class="note">{picked ? tx.notePicked : tx.noteIdle}</p>
</div>

<style>
	.cards {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 9px;
		width: min(94vw, 390px);
	}
	.prov {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 3px;
		border-radius: 16px;
		border: 1.5px solid #e8e2d8;
		background: #fff;
		padding: 22px 8px 13px;
		box-shadow: 0 8px 20px rgba(22, 40, 60, 0.06);
		transition: all 0.25s ease;
	}
	.prov:hover {
		border-color: #b9c0c7;
		transform: translateY(-2px);
	}
	.prov.on {
		border-color: #2e6fe0;
		box-shadow: 0 0 0 4px rgba(46, 111, 224, 0.14);
	}
	.soon {
		position: absolute;
		top: -8px;
		left: 50%;
		transform: translateX(-50%);
		border-radius: 999px;
		background: #dd9e36;
		color: #fff;
		font-size: 7.5px;
		font-weight: 800;
		padding: 2px 8px;
		white-space: nowrap;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.mark {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 30px;
	}
	.prov b {
		font-size: 11.5px;
		font-weight: 800;
		color: #16212b;
	}
	.psub {
		font-size: 7.5px;
		font-weight: 600;
		color: #8a949d;
		white-space: nowrap;
	}
	.pickedtag {
		margin-top: 3px;
		border-radius: 999px;
		background: #2e6fe0;
		color: #fff;
		font-size: 7.5px;
		font-weight: 800;
		padding: 2px 8px;
		animation: popin 0.25s ease;
	}
	@keyframes popin {
		from {
			transform: scale(0.5);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}
	.note {
		min-height: 1.3em;
		text-align: center;
		font-size: 12px;
		font-weight: 600;
		color: #6a7681;
	}
	/* ---- Dark mode ---- */
	:global(.dark) .prov {
		background: var(--color-card);
		border-color: var(--color-line);
		box-shadow: none;
	}
	:global(.dark) .prov:hover {
		border-color: var(--color-muted);
	}
	:global(.dark) .prov.on {
		border-color: var(--color-brand);
	}
	:global(.dark) .prov b {
		color: var(--color-ink);
	}
	:global(.dark) .psub {
		color: var(--color-faint);
	}
	:global(.dark) .note {
		color: var(--color-muted);
	}

	@media (prefers-reduced-motion: reduce) {
		.pickedtag {
			animation-duration: 0.01s;
		}
	}
	@media (min-width: 768px) {
		.cards {
			width: 520px;
			gap: 14px;
		}
		.prov {
			padding: 28px 10px 17px;
		}
		.prov b {
			font-size: 14.5px;
		}
		.psub {
			font-size: 9.5px;
		}
		.soon {
			font-size: 9px;
		}
		.pickedtag {
			font-size: 9px;
		}
		.mark {
			height: 38px;
		}
		.mark :global(svg) {
			transform: scale(1.25);
		}
		.note {
			font-size: 14px;
		}
	}
</style>
