<script lang="ts">
	// One paper note taped to the guestbook board. Press it to read a long message in full.
	// The message is untrusted text, so it is only ever rendered with {…}, never with {@html}.
	import { t } from '$lib/i18n';

	let {
		name,
		message,
		color,
		delay = 0,
		fresh = false,
		pending = false,
		open = false,
		onclick
	}: {
		name: string | null;
		message: string;
		/** Index into the paper colors. */
		color: number;
		/** Milliseconds before the note lands when the board fills up. */
		delay?: number;
		/** Written just now by this visitor. The page animates its flight, so it skips the entrance. */
		fresh?: boolean;
		/** Held for review, so only this visitor sees it for now. */
		pending?: boolean;
		open?: boolean;
		onclick?: () => void;
	} = $props();
</script>

<button
	type="button"
	class="note c{color % 4}"
	class:enter={!fresh}
	class:open
	style:animation-delay="{delay}ms"
	aria-expanded={open}
	{onclick}
>
	<span class="tape" aria-hidden="true"></span>
	<span class="msg">{message}</span>
	<span class="by">{name || $t.guest.anonymous}</span>
	{#if pending}<span class="by wait">{$t.guest.pending}</span>{/if}
</button>

<style>
	.note {
		position: relative;
		display: flex;
		width: 100%;
		height: 100%;
		flex-direction: column;
		border-radius: 3px 3px 14px 3px;
		padding: 24px 14px 12px;
		text-align: left;
		color: #16212b;
		box-shadow:
			0 1px 2px rgba(22, 40, 60, 0.12),
			0 10px 18px -8px rgba(22, 40, 60, 0.3);
		transition:
			transform 0.2s ease,
			box-shadow 0.2s ease;
	}
	.c0 {
		background: #ffe79c;
	}
	.c1 {
		background: #cfe2ff;
	}
	.c2 {
		background: #cdeed8;
	}
	.c3 {
		background: #ffd6cf;
	}
	:global(.dark) .note {
		filter: brightness(0.9);
	}
	.note:hover {
		transform: translateY(-4px) scale(1.03);
	}
	.note:focus-visible {
		outline: 3px solid var(--color-brand);
		outline-offset: 2px;
	}
	.note.open {
		height: auto;
		min-height: 100%;
		transform: none;
		box-shadow: 0 24px 48px -12px rgba(22, 40, 60, 0.45);
	}
	.tape {
		position: absolute;
		top: -9px;
		left: 50%;
		width: 62px;
		height: 20px;
		margin-left: -31px;
		border-radius: 2px;
		background: rgba(255, 255, 255, 0.62);
		box-shadow: 0 1px 2px rgba(22, 40, 60, 0.14);
		transform: rotate(-3deg);
	}
	.msg {
		display: -webkit-box;
		flex-shrink: 0;
		margin-bottom: auto;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 5;
		line-clamp: 5;
		font-family: var(--font-display);
		font-size: 14.5px;
		line-height: 1.32;
		overflow-wrap: anywhere;
	}
	.open .msg {
		display: block;
		overflow: visible;
		font-size: 16px;
	}
	.by {
		flex-shrink: 0;
		margin-top: 6px;
		overflow: hidden;
		font-size: 11px;
		color: #4b5863;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.open .by {
		white-space: normal;
		overflow-wrap: anywhere;
	}
	.by.wait {
		margin-top: 0;
		font-weight: 700;
	}
	@media (prefers-reduced-motion: no-preference) {
		.enter {
			animation: stick 0.45s cubic-bezier(0.3, 1.4, 0.5, 1) backwards;
		}
	}
	@keyframes stick {
		from {
			transform: translateY(-18px) scale(1.25) rotate(7deg);
			opacity: 0;
		}
	}
</style>
