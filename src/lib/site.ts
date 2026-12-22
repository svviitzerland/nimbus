/** The public address of the site, used for canonical links, the sitemap and link previews. */
export const SITE_URL = 'https://nimbus.farhanaulianda.my.id';

/** Lesson copy carries inline tags and the `[ingat]` marker. Search results need plain text. */
export function plainText(html: string, max = 160): string {
	const text = html
		.replace(/<[^>]*>/g, '')
		.replace(/^\[[a-z]+\]\s*/i, '')
		.replace(/\s+/g, ' ')
		.trim();
	if (text.length <= max) return text;
	const cut = text.slice(0, max - 1);
	return cut.slice(0, Math.max(cut.lastIndexOf(' '), 0) || cut.length).replace(/[.,]$/, '') + '…';
}
