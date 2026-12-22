import type { RateLimitText } from './types';

export const en: RateLimitText = {
	title: 'Rate limiting',
	intro: [
		'The <b>nimbus.com</b> API answers requests from the app, like listing products. A server can only handle so many requests per second before it slows down or fails for everyone.',
		'Most clients behave. But one buggy script or one bot can send hundreds of requests in a few seconds, and suddenly real visitors get errors too.',
		'<b>Rate limiting</b> caps how many requests each client may send in a period of time. Requests over the cap are refused early, before they reach the busy backend.',
		'A common way to count is the <b>token bucket</b>. Each client has a bucket of tokens, and every request spends one. The bucket refills at a steady rate, so a short burst is fine, but a nonstop flood runs it dry.',
		'An empty bucket means the answer is <b>429 Too Many Requests</b>. The server can add a <b>Retry-After</b> header that tells the client how many seconds to wait before trying again.',
		'[fyi] Rate limits also slow down password guessing, and a flood from thousands of machines at once needs extra help on top. See [[brute force|security/brute-force]] and [[DDoS|security/ddos]].',
		'[ingat] Every request spends one token, tokens refill over time, and an empty bucket gets 429.',
		'Flood the API with the bot while the limit is off, then send a request as the visitor. Turn the limit on and try the same thing again.'
	],
	reactions: {
		ok: 'The visitor got 200 OK. One request, far below any limit.',
		overload:
			'The bot flooded the server and it started failing with 503 Service Unavailable. Every client shares that server, so a visitor arriving now fails too. Send a request as the visitor.',
		visitorFail:
			'Even the visitor got 503. They did nothing wrong, the bot used up the server for everyone. Turn the rate limit on and flood again.',
		limited:
			'The bot spent its tokens and now gets 429 Too Many Requests. Those refusals are cheap, they never reach the backend. Now send a request as the visitor.',
		protected:
			"The visitor still got 200 OK while the bot was being refused. Each client has its own bucket, so one noisy client cannot use up everyone else's share."
	},
	modeOff: 'No rate limit',
	modeOn: 'Rate limit on',
	clients: { visitor: 'Visitor', bot: 'Bot script' },
	send: 'Send a request',
	flood: 'Flood 20 requests',
	tokens: '{n} of 5 tokens',
	limiterLabel: 'Rate limiter',
	limiterNote: 'One bucket per client, refills one token per second',
	limiterOff: 'Off, every request goes straight to the backend',
	serverLabel: 'Backend',
	load: '{n} requests in the last second',
	overloaded: 'overloaded',
	healthy: 'healthy',
	logLabel: 'Responses',
	logEmpty: 'No requests yet',
	status: {
		ok: '200 OK',
		limited: '429 Too Many Requests',
		overloaded: '503 Service Unavailable'
	},
	retryAfter: 'Retry-After {s}'
};
