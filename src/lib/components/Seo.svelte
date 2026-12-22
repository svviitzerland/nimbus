<script lang="ts">
	// Title, description and link preview tags for one page. Rendered on the server, so search
	// engines and chat apps that never run scripts still get them. Everything a crawler reads is
	// in English. The browser tab switches to the learner's language once the page is running.
	import { onMount } from 'svelte';
	import { SITE_URL } from '$lib/site';

	let {
		title,
		description,
		tabTitle = title,
		path = '/'
	}: {
		/** English title, for search engines and link previews. */
		title: string;
		/** English description, for search engines and link previews. */
		description: string;
		/** Title for the browser tab, in the learner's language. */
		tabTitle?: string;
		/** Path of this page, starting with a slash. */
		path?: string;
	} = $props();

	const url = $derived(SITE_URL + path);
	const image = `${SITE_URL}/og.png`;
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
</script>

<svelte:head>
	<title>{mounted ? tabTitle : title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Nimbus" />
	<meta property="og:locale" content="en_US" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Nimbus, learn tech by playing" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
</svelte:head>
