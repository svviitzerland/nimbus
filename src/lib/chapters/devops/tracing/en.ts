import type { ExperimentText } from '../../types';

export const en: ExperimentText = {
	labLabel: 'Your experiment',
	hintLabel: 'Hint',
	scope:
		'A local model of one request with fixed timings. Real systems often keep only a sample of all traces, and some steps run at the same time.',
	title: 'Distributed tracing',
	intro: [
		'Checkout on nimbus.com takes 2.4 seconds, and nobody knows why. One click passes through several services, for orders, login, stock, payment, and the bank. Each team says their own part looks fine.',
		'[[Logs|devops/logs]] tell you what happened inside each service, and [[monitoring|compute/monitoring]] tells you that something is slow. What is missing is the story of this one request from start to finish.',
		'That story is a <b>trace</b>. It is made of <b>spans</b>, and each span is one piece of work with a start and an end. Draw them under each other and you see where the time went.',
		'To join the pieces, the first service creates a <b>trace ID</b> and every service passes it along with its own requests. On the web this travels in a header called <b>traceparent</b>.',
		'If one service forgets to pass it on, the trace breaks there. The rest of the work still happens, but it shows up as a separate, unrelated trace.',
		'[fyi] <b>OpenTelemetry</b> is a common open standard for this. You add it once, and the same data can go to different tools such as Jaeger or Grafana Tempo.',
		'[ingat] A trace is one request, a span is one step. A long bar may only be waiting for the bars below it, so look for the step that is slow by itself.',
		'Send a checkout and look at the trace. Something is missing at first. Fix that, then find the step that wastes the time.'
	],
	reactions: {
		broken:
			'The orders service was busy for two seconds, but nothing explains why. The payment work landed in a second trace, because orders did not pass the trace ID on.',
		joined:
			'Now it is one trace from the click to the bank. Follow the long bars down and find the step that is slow by itself.',
		parent:
			'This bar is long because it waits for the steps below it. Its own work takes very little time. Go one level deeper.',
		small: 'This step is quick. Fixing it would barely change the total. Look for a longer bar.',
		tooSoon:
			'Part of the request is still missing from this trace. Pass the trace ID on first, then judge.',
		found:
			'Found it. The payment database query takes almost two seconds on its own. A missing [[index|web/db-index]] is a common cause. Now the right team knows exactly where to look.'
	},
	goal: 'Find out why checkout is slow',
	tasks: ['See a broken trace', 'Join it with the trace ID', 'Find the slow step'],
	hint: 'Send a checkout first. Then tick the trace ID option and send again. Tap the bar that is long and has no long bar below it.',
	labels: {
		send: 'Send a checkout',
		pass: 'Orders passes the trace ID on',
		empty: 'No trace yet',
		trace: 'Trace {n}',
		pick: 'Tap the step you think is the problem',
		web: 'Website',
		orders: 'Orders',
		auth: 'Login check',
		stock: 'Stock',
		payment: 'Payment',
		paymentDb: 'Payment database query',
		bank: 'Bank',
		total: 'takes {ms} ms',
		own: '{ms} ms of its own work'
	}
};
