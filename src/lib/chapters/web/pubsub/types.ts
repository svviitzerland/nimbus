import type { LessonText } from '../../types';

export type SubKey = 'email' | 'stock' | 'analytics' | 'fraud';

export interface PubsubText extends LessonText {
	/** The two ways the backend can tell other services about an order. */
	modeDirect: string;
	modeTopic: string;
	order: string;
	/** Adds the fraud check subscriber (topic mode only). */
	addSub: string;
	/** What the phone shows. */
	phone: { idle: string; waiting: string; done: string; failed: string };
	/** Stopwatch caption, template with {s}. */
	waited: string;
	backendLabel: string;
	/** Backend status lines. {name} is a service name. */
	calling: string;
	publishing: string;
	timeout: string;
	idle: string;
	/** Topic card. */
	topicLabel: string;
	topicNote: string;
	/** Name of each subscribing service. */
	subs: Record<SubKey, string>;
	/** Subscriber card labels. {n} is a count. */
	waiting: string;
	handled: string;
	working: string;
	offline: string;
	turnOff: string;
	turnOn: string;
}
