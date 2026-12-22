import { chapters } from '$lib/chapters';
import { SITE_URL } from '$lib/site';
import type { RequestHandler } from './$types';

// Built once at build time from the chapter registry, so a new lesson is listed without any
// extra step.
export const prerender = true;

export const GET: RequestHandler = () => {
	const paths = ['/', ...chapters.flatMap((c) => c.lessons.map((l) => `/${c.id}/${l.id}`))];
	const urls = paths.map((p) => `\t<url><loc>${SITE_URL}${p}</loc></url>`).join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
