export const MESSAGE_MAX = 280;
export const NAME_MAX = 40;

export type GuestMessage = { id: number; name: string | null; message: string };

/** One line of plain text. Drops control characters and the invisible direction marks that can make
 *  text read differently from what was typed. HTML needs no handling here, Svelte escapes it. */
export function cleanText(v: unknown): string {
	if (typeof v !== 'string') return '';
	return v
		.replace(/\s+/g, ' ')
		.replace(/[\p{Cc}\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/gu, '')
		.trim();
}
