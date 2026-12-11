import type { LessonText } from '../../types';

export type ClientKey = 'visitor' | 'bot';

export interface RateLimitText extends LessonText {
	/** Rate limiter switch. */
	modeOff: string;
	modeOn: string;
	/** Name and button of each client. */
	clients: Record<ClientKey, string>;
	send: string;
	flood: string;
	/** Token bucket caption, template with {n} tokens left. */
	tokens: string;
	limiterLabel: string;
	limiterNote: string;
	limiterOff: string;
	serverLabel: string;
	/** Server load caption, template with {n} requests in the last second. */
	load: string;
	overloaded: string;
	healthy: string;
	logLabel: string;
	logEmpty: string;
	/** Meaning of each status code shown in the log. */
	status: { ok: string; limited: string; overloaded: string };
	/** Retry-After hint on a 429 row, template with {s}. */
	retryAfter: string;
}
