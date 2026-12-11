import type { PubsubText } from './types';

export const en: PubsubText = {
	title: 'Pub/sub and events',
	intro: [
		'When someone places an order on <b>nimbus.com</b>, several parts of the system care about it. The email service sends a receipt, the stock service lowers the count, and analytics records the sale.',
		'The simple way is for the backend to <b>call each service directly</b>, one after another. The visitor waits for every call, and if one service is down, the whole order fails.',
		'<b>Pub/sub</b> (publish and subscribe) changes the shape. The backend <b>publishes</b> one message, an <b>event</b> that says an order was created, to a <b>topic</b>. It does not need to know who is listening.',
		'Every service that cares <b>subscribes</b> to the topic. The messaging system keeps a copy of each event for every subscription, so each service gets its own copy and works at its own pace.',
		'If a subscriber is down, its copies wait in its own subscription. When it comes back, it catches up, and the other subscribers never noticed anything.',
		'[fyi] A queue and a topic look alike, but they split work differently. In [[queues and background jobs|web/jobs]], one job goes to one worker. In pub/sub, one event goes to every subscriber.',
		'[ingat] A queue gives one job to one worker. A topic copies one event to every subscriber.',
		'Place an order with direct calls and with a topic. Then turn a service off, place another order, and turn it back on to watch it catch up.'
	],
	reactions: {
		direct:
			'Order placed, but the visitor waited for three calls in a row. The backend had to know every service by name and call each one itself.',
		directFail:
			'One service did not answer, so the backend gave up and the whole order failed. With direct calls, a single service that is down can break checkout for everyone.',
		off: 'That service is offline now. Place an order in each mode and compare what happens to the visitor.',
		published:
			'Order placed almost instantly. The backend published one event and moved on, and the topic gave a copy to every subscriber.',
		backlog:
			'The order still went through. The offline service did not lose its copy, it is waiting in that subscription. Turn the service back on.',
		caughtUp:
			'The service came back and worked through the events it missed. Real systems usually deliver at least once, so a subscriber should handle the same event twice safely.',
		added:
			'A new subscriber joined without any change to the backend. It receives events published from now on. With direct calls, someone would have to edit the backend to add another call.'
	},
	modeDirect: 'Direct calls',
	modeTopic: 'Pub/sub topic',
	order: 'Place order',
	addSub: 'Add fraud check',
	phone: {
		idle: 'Cart ready',
		waiting: 'Processing',
		done: 'Order placed',
		failed: 'Order failed'
	},
	waited: 'Waited {s} s',
	backendLabel: 'Backend',
	calling: 'Calling {name}',
	publishing: 'Publishing the event',
	timeout: '{name} did not answer',
	idle: 'idle',
	topicLabel: 'Topic order.created',
	topicNote: 'Each subscription gets its own copy of every event',
	subs: {
		email: 'Email service',
		stock: 'Stock service',
		analytics: 'Analytics',
		fraud: 'Fraud check'
	},
	waiting: '{n} waiting',
	handled: '{n} handled',
	working: 'working',
	offline: 'offline',
	turnOff: 'Turn off',
	turnOn: 'Turn on'
};
