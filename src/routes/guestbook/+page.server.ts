import { fail } from '@sveltejs/kit';
import { MESSAGE_MAX, NAME_MAX, cleanText, type GuestMessage } from '$lib/guestbook';
import { needsReview } from '$lib/server/moderation';
import type { Actions, PageServerLoad } from './$types';

// Only approved public notes ever leave the server. Secret notes are read in D1 by the maintainer.
export const load: PageServerLoad = async ({ platform }) => {
	const db = platform?.env?.GUESTBOOK;
	if (!db) return { messages: [], unavailable: true };
	try {
		const { results } = await db
			.prepare(
				'SELECT id, name, message FROM guestbook WHERE approved = 1 AND private = 0 ORDER BY id DESC LIMIT 60'
			)
			.all<GuestMessage>();
		return { messages: results, unavailable: false };
	} catch (e) {
		console.error('guestbook load failed', e);
		return { messages: [], unavailable: true };
	}
};

export const actions: Actions = {
	default: async ({ request, platform, getClientAddress }) => {
		const form = await request.formData();
		// Hidden field that people never see. Bots fill it in, so pretend it worked.
		if (cleanText(form.get('website'))) return { held: false };

		const message = cleanText(form.get('message'));
		const name = cleanText(form.get('name'));
		if (!message || message.length > MESSAGE_MAX || name.length > NAME_MAX) {
			return fail(400, { reason: 'invalid' });
		}
		// Anything that is not clearly public stays secret.
		const secret = form.get('visibility') !== 'public';
		const held = !secret && needsReview(message, name);

		const env = platform?.env;
		if (!env?.GUESTBOOK) return fail(503, { reason: 'unavailable' });
		try {
			const allowed = await env.GUESTBOOK_LIMIT?.limit({ key: getClientAddress() });
			if (allowed && !allowed.success) return fail(429, { reason: 'slow' });
			await env.GUESTBOOK.prepare(
				'INSERT INTO guestbook (name, message, private, approved) VALUES (?1, ?2, ?3, ?4)'
			)
				.bind(name || null, message, secret ? 1 : 0, secret || held ? 0 : 1)
				.run();
		} catch (e) {
			console.error('guestbook insert failed', e);
			return fail(503, { reason: 'unavailable' });
		}
		return { held };
	}
};
