<script lang="ts">
	import { resolve } from '$app/paths';
	import { t } from '$lib/i18n';
</script>

<a
	href={resolve('/guestbook')}
	aria-label={$t.guest.link}
	title={$t.guest.link}
	class="flex h-7 shrink-0 items-center gap-1.5 rounded-full px-1 text-[13px] font-semibold text-faint transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
>
	<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
		<path
			d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
			stroke="currentColor"
			stroke-width="1.9"
			stroke-linejoin="round"
		/>
		<path
			d="M12 14c-2-1.4-3-2.3-3-3.5a1.5 1.5 0 0 1 3-.5 1.5 1.5 0 0 1 3 .5c0 1.2-1 2.1-3 3.5Z"
			fill="currentColor"
		/>
	</svg>
	<span class="hidden md:inline">{$t.guest.link}</span>
</a>
