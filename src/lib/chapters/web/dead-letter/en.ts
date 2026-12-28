import type { ExperimentText } from '../../types';

export const en: ExperimentText = {
	labLabel: 'Your experiment',
	hintLabel: 'Hint',
	scope:
		'A local model of one worker and a queue that keeps its order. In a queue without strict order the other jobs may still get through, but the broken one keeps wasting work.',
	title: 'Dead letter queue',
	intro: [
		'Every order on nimbus.com puts a confirmation email in a [[queue|web/jobs]], and a worker sends them one by one. When a send fails, the job is tried again. That is great for a short hiccup.',
		'But some jobs can never succeed. One order was saved with a broken email address. The worker tries, fails, tries, fails, and never stops. A job like that is called a <b>poison message</b>.',
		'In a queue that keeps its order, everyone behind it waits too. One bad address, and nobody gets their email anymore.',
		'The fix is a limit. After a few failed attempts, the job moves to a separate place called the <b>dead letter queue</b>, and the worker carries on with the next one.',
		'Nothing is thrown away. A person looks at the job, fixes the cause, and sends it back to the main queue. Sending it back is often called a <b>redrive</b>.',
		'[fyi] Amazon SQS calls the limit maxReceiveCount, and RabbitMQ uses a dead letter exchange. Set an alarm on this queue, because a full one that nobody reads helps no one. A job may also run twice, so keep it [[idempotent|web/idempotency]].',
		'[ingat] Retry a few times, then set it aside. The dead letter queue is a waiting room for problems, not a bin.',
		'Let the worker run without a limit and see who gets their email. Then set a limit, and rescue the job that was set aside.'
	],
	reactions: {
		stuck:
			'Job 3 has failed again and again, and jobs 4 and 5 are still waiting behind it. More attempts will not fix a broken address. Set a limit.',
		moving: 'The worker is making progress. Let it run some more.',
		aside:
			'After three failed attempts job 3 was set aside, and everyone else got their email. Now fix the address and send the job back.',
		redriven:
			'The address is fixed and the job is back in the main queue. Let the worker run once more.',
		done: 'All five emails are out, and nothing was lost. One bad job no longer stops the rest.'
	},
	goal: 'Get every email out, even with one broken job',
	tasks: ['See one job block the queue', 'Set it aside with a limit', 'Fix it and send it back'],
	hint: 'Let the worker run with no limit until job 3 keeps failing. Tick the limit and run again. When job 3 is in the dead letter queue, fix it and run the worker one last time.',
	labels: {
		run: 'Let the worker try 4 times',
		limit: 'Stop after 3 failed attempts',
		fix: 'Fix the address and send it back',
		reset: 'Start over',
		queue: 'Main queue',
		dead: 'Dead letter queue',
		sent: 'Emails sent',
		empty: 'Empty',
		job: 'Job {n}',
		fails: 'failed {n} times',
		first: 'next'
	}
};
