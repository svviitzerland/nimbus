import type { LessonText } from '../../types';

export interface IdempotencyText extends LessonText {
	/** Whether the app sends an idempotency key. */
	modeNone: string;
	modeKey: string;
	/** Checkbox that makes the network lose the first reply. */
	drop: string;
	/** Buttons. {price} is the order price. */
	pay: string;
	retry: string;
	price: string;
	/** What the phone shows. */
	phone: { idle: string; send: string; process: string; reply: string; lost: string; done: string };
	/** Request card. */
	requestLabel: string;
	noKey: string;
	retryTag: string;
	/** Backend card. */
	serverLabel: string;
	charging: string;
	keyHit: string;
	idle: string;
	savedLabel: string;
	savedEmpty: string;
	/** Saved result for a key, template with {n}. */
	savedResult: string;
	/** Bank statement card. {n} is the order number. */
	bankLabel: string;
	bankEmpty: string;
	orderTag: string;
	duplicate: string;
}
