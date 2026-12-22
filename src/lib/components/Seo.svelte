<script lang="ts">
	// Title, description and link preview tags for one page. Rendered on the server, so search
	// engines and chat apps that never run scripts still get them.
	import { lang } from '$lib/i18n';
	import { SITE_URL } from '$lib/site';

	let {
		title,
		description,
		path = '/'
	}: {
		title: string;
		description: string;
		/** Path of this page, starting with a slash. */
		path?: string;
	} = $props();

	const url = $derived(SITE_URL + path);
	const image = `${SITE_URL}/og.png`;
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Nimbus" />
	<meta property="og:locale" content={$lang === 'id' ? 'id_ID' : 'en_US'} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Nimbus, belajar teknologi sambil main" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
</svelte:head>
