<script lang="ts">
	import { resolve } from '$app/paths';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import GitHubLink from '$lib/components/GitHubLink.svelte';
	import GuestbookLink from '$lib/components/GuestbookLink.svelte';
	import LangToggle from '$lib/components/LangToggle.svelte';
	import LessonMenu from '$lib/components/LessonMenu.svelte';

	let { children } = $props();
</script>

<div
	class="flex h-dvh flex-col overflow-hidden"
	style="background: radial-gradient(120% 90% at 75% 8%, var(--bg-grad-1) 0%, var(--bg-grad-2) 55%, var(--bg-grad-3) 100%);"
>
	<header
		class="z-20 flex shrink-0 items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] md:px-8"
	>
		<div class="flex items-center gap-2.5">
			<LessonMenu />
			<a href={resolve('/')} class="font-display text-lg font-semibold tracking-tight">Nimbus</a>
		</div>
		<div class="flex items-center gap-2 md:gap-3">
			<GuestbookLink />
			<GitHubLink />
			<ThemeToggle />
			<LangToggle />
		</div>
	</header>

	{@render children()}
</div>
