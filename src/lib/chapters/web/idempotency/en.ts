import type { IdempotencyText } from './types';

export const en: IdempotencyText = {
	title: 'Idempotency and safe retries',
	intro: [
		'You press Pay on <b>nimbus.com</b>. The request reaches the backend, the card is charged, and then the reply gets lost on a shaky connection. Your phone only sees a timeout.',
		'Did it work or not? The app cannot tell, so it sends the same request again. That is a <b>retry</b>, and retries happen everywhere, in apps, in job queues, and in pub/sub deliveries.',
		'If the backend treats the retry as a brand new payment, you are charged twice. The request was fine to send once, but not safe to repeat.',
		'An operation is <b>idempotent</b> when doing it many times has the same effect as doing it once. Setting the stock to exactly 5 is idempotent. Lowering the stock by 1 is not.',
		'To make a payment safe to retry, the app attaches an <b>idempotency key</b>, a unique ID for this one payment, and sends the same key on every retry. The backend saves each key with its result. When a key comes back, it returns the saved result instead of charging again.',
		'[fyi] HTTP already treats some methods as idempotent. GET, PUT, and DELETE are meant to be safe to repeat, POST is not. That is why payment APIs such as Stripe accept an <code>Idempotency-Key</code> header on POST requests. See [[HTTP|web/http]].',
		'[ingat] Same key, same result. A retry with a key the server has already seen gets the saved answer and causes no new charge.',
		'Pay with the reply dropped, then retry, once without a key and once with one. Compare the bank statement.'
	],
	reactions: {
		paid: 'Payment done and the reply arrived. One request, one charge. Now tick the box that drops the reply and pay again.',
		lost: 'The card was charged, but the reply never reached the phone. From the phone, success and failure look the same. Press Retry.',
		double:
			'Charged twice! Without a key, the backend had no way to tell the retry apart from a new payment. Look at the bank statement.',
		safe: 'The backend found this key in its saved keys and sent back the stored result. The retry charged nothing new, and the phone finally got its answer.'
	},
	modeNone: 'No key',
	modeKey: 'With idempotency key',
	drop: 'Drop the first reply',
	pay: 'Pay {price}',
	retry: 'Retry',
	price: 'Rp150.000',
	phone: {
		idle: 'Ready to pay',
		send: 'Sending',
		process: 'Waiting for the bank',
		reply: 'Waiting for the reply',
		lost: 'No reply, timed out',
		done: 'Paid'
	},
	requestLabel: 'Request',
	noKey: 'no idempotency key',
	retryTag: 'retry',
	serverLabel: 'Backend',
	charging: 'Charging the card',
	keyHit: 'Key already seen, sending the saved result',
	idle: 'idle',
	savedLabel: 'Saved keys',
	savedEmpty: 'None yet',
	savedResult: 'paid, order {n}',
	bankLabel: 'Bank statement',
	bankEmpty: 'No charges yet',
	orderTag: 'Order {n}',
	duplicate: 'duplicate'
};
