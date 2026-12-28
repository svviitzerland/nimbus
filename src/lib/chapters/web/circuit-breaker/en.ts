import type { ExperimentText } from '../../types';

export const en: ExperimentText = {
	labLabel: 'Your experiment',
	hintLabel: 'Hint',
	scope:
		'A local model with a simulated clock. The limits here, 3 failures, a 5 second timeout, and a 10 second pause, are teaching values. Real ones depend on the service.',
	title: 'Circuit breaker',
	intro: [
		'Checkout on nimbus.com calls a payment service. Today that service is down. It does not even refuse, it simply never answers, so every shopper stares at a spinner for five seconds and then gets an error.',
		'It gets worse. While they wait, those requests hold on to connections and memory in your backend. Enough of them, and your own app stops responding too. One broken service pulls down the next one.',
		'A <b>circuit breaker</b> stands between your app and the service, and counts failures. While things go well it is <b>closed</b>, and calls pass through as usual.',
		'After several failures in a row it <b>opens</b>. Now calls are refused right away, without asking the service at all. The shopper quickly sees a clear message, and the broken service gets some rest.',
		'After a pause it becomes <b>half open</b> and lets one trial call through. If that works, the breaker closes again. If it fails, it opens for another pause.',
		'[fyi] The name comes from the switch in your fuse box at home. Do not mix it up with a [[rate limit|web/rate-limit]]. That one protects a service from too many callers, while a breaker protects the caller from a broken service.',
		'[ingat] Closed means the current flows, open means it is cut. It is the opposite of a door.',
		'The payment service is down. Place a few orders without the breaker and feel the wait. Then turn it on, trip it, and bring the service back.'
	],
	reactions: {
		slow: 'Five seconds of waiting for nothing. Every shopper goes through this, and each one keeps a connection busy. Try the circuit breaker.',
		counting:
			'Still five seconds, but the breaker counted that failure. It opens after three in a row.',
		opened:
			'Three failures in a row, so the breaker opened. Place another order and watch the time.',
		rejected:
			'Refused in a fraction of a second. The order still fails, but the shopper knows right away and your backend stays free. Now repair the payment service and wait for the pause to end.',
		early:
			'The payment service is healthy again, but the breaker is still open and does not know yet. Wait 10 seconds so it can try one call.',
		reopened:
			'The trial call failed, so the breaker opened again for another pause. Repair the payment service first.',
		recovered:
			'The trial call worked, so the breaker closed by itself. Nobody had to flip a switch, and orders flow again.',
		fine: 'Paid in a fraction of a second. This is how it looks on a normal day.'
	},
	goal: 'Keep checkout responsive while payment is down',
	tasks: ['Feel a slow failure', 'Trip the breaker and fail fast', 'Let it recover'],
	hint: 'Place an order with the breaker off. Turn it on and place four orders. Then repair the payment service, wait 10 seconds, and place one more.',
	labels: {
		order: 'Place an order',
		breaker: 'Use a circuit breaker',
		healthy: 'Payment service is working',
		wait: 'Wait 10 seconds',
		state: 'Circuit breaker',
		off: 'Not used',
		closed: 'Closed, calls pass through',
		open: 'Open, calls are refused',
		half: 'Half open, one trial call allowed',
		failures: '{n} of 3 failures in a row',
		remaining: 'Trial call possible in {n} seconds',
		log: 'Orders',
		empty: 'No orders yet',
		ok: 'Paid',
		timeout: 'No answer from payment',
		rejected: 'Refused by the breaker',
		seconds: '{n} seconds',
		decimal: '.'
	}
};
