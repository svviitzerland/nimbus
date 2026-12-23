// Decides whether a guestbook note goes straight to the board or waits for the maintainer.
// Honest criticism must pass. Only links, contact details, spam, and abusive words are held.

/** Leave out words with an honest use here, such as scatter (plots), RTP (the protocol), or a mild
 *  "anjir". Whole words, so "asu" never matches "masuk" and "tai" never matches "pantai". */
const WORDS = [
	// Indonesian insults and vulgar words
	'anjing|anjg|bangsat|bgst|bajingan|brengsek|babi|monyet|asu|jancok|jancuk|cok|cuk',
	'kontol|kntl|memek|mmk|ngentot|ngentod|entot|ngewe|pepek|pukimak|pantek|kimak|jembut|peler|titit|itil',
	'tolol|goblok|goblog|gblk|bego|idiot|kampret|tai|taik|lonte|pelacur|perek|bencong|banci|bokep|coli|colmek',
	// English
	'fuck|fucks|fucked|fucker|fucking|motherfucker|shit|bullshit|bitch|bitches|asshole|bastard|cunt|dick|cock',
	'pussy|whore|slut|nigger|nigga|faggot|fag|retard|rape|porn|porno|xxx',
	// gambling and loan spam
	'gacor|togel|judi|judol|maxwin|sbobet|pinjol|casino|jackpot|bonus\\s+deposit|slot\\s+online'
].join('|');
const BAD_WORD = new RegExp(`(?<![a-z])(?:${WORDS})(?:nya|mu|lu|lo)?(?![a-z])`);

const LINK =
	/https?:|www\.|\b[a-z0-9-]+\.(?:com|net|org|id|io|co|me|xyz|info|biz|site|online|shop|link|click|top|vip|club|live|app|dev|ly|gg|cc|tk|ru|cn)\b/;
const EMAIL = /\S+@\S+/;
/** Nine digits or more. Dots are not a separator here, so IP addresses pass. */
const PHONE = /(?:\d[\s()-]{0,2}){9,}/;
/** The same character eight times in a row, or a wall of symbols. */
const NOISE = /(\S)\1{7,}|[^\p{L}\p{N}\s]{12,}/u;

const LEET: Record<string, string> = {
	'0': 'o',
	'1': 'i',
	'3': 'e',
	'4': 'a',
	'5': 's',
	'7': 't',
	'@': 'a',
	$: 's',
	'!': 'i'
};

/** Fold fancy letters and accents, so "ｆｕｃｋ" and "fück" read as plain text. Zero width marks go too. */
const fold = (s: string) =>
	s
		.normalize('NFKD')
		.replace(/[\p{M}\p{Cf}]/gu, '')
		.toLowerCase();

function hasBadWord(text: string): boolean {
	const leet = text.replace(/[013457@$!]/g, (c) => LEET[c]);
	return [text, leet].some((v) => {
		// "a n j i n g" and "a.n.j.i.n.g" become one word again
		const joined = v.replace(/(?<![a-z])(?:[a-z][\s._*-]+){2,}[a-z](?![a-z])/g, (m) =>
			m.replace(/[^a-z]/g, '')
		);
		// "anjiiing" becomes "anjing"
		const single = joined.replace(/([a-z])\1+/g, '$1');
		return BAD_WORD.test(joined) || BAD_WORD.test(single);
	});
}

export function needsReview(...parts: string[]): boolean {
	return parts.some((part) => {
		const text = fold(part);
		return (
			LINK.test(text) ||
			EMAIL.test(text) ||
			PHONE.test(text) ||
			NOISE.test(text) ||
			hasBadWord(text)
		);
	});
}
