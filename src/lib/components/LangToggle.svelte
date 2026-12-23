<script lang="ts">
	import { lang, setLang, type Lang } from '$lib/i18n';

	const LANGS: Lang[] = ['id', 'en'];
</script>

<div
	class="flex items-center gap-0.5 rounded-full border border-line p-0.5 text-[11px] font-bold backdrop-blur"
	style="background: var(--header-btn-bg);"
>
	{#each LANGS as l (l)}
		<button
			onclick={() => setLang(l)}
			class="rounded-full px-2 py-0.5 uppercase transition-colors {$lang === l
				? 'text-white'
				: 'text-faint hover:text-ink'}"
			style={$lang === l ? 'background: var(--toggle-active);' : ''}
		>
			{l}
		</button>
	{/each}
</div>
