import type { ExperimentText } from '../../types';

export const en: ExperimentText = {
	labLabel: 'Your experiment',
	hintLabel: 'Hint',
	scope:
		'A local model with four devices and made up readings. The log lines are shortened, real ones also carry a facility, a host name, and a vendor specific code.',
	title: 'SNMP and syslog',
	intro: [
		'People on the second floor say the network keeps dropping for a moment. The office has a router, two switches, and an access point. You could log in to each one and look around, but that gets old fast.',
		'Network devices can report on themselves in two ways. With <b>SNMP</b>, a monitoring server asks every device for its numbers on a schedule, such as CPU, traffic, and errors. Asking like this is called <b>polling</b>.',
		'With <b>syslog</b>, the device speaks first. The moment something happens, like a port going down, it sends a line of text to a log server.',
		'SNMP error numbers are <b>counters</b>, and a counter only goes up. A big number may be from an accident last year. What matters is how much it <b>grew</b> between two polls.',
		'Every syslog line has a <b>severity</b> from 0 to 7, and it runs backwards from what you might expect. 0 is an emergency, 3 is an error, 6 is information, and 7 is debug noise.',
		'[fyi] Older SNMP versions send their password, the community string, as plain text. SNMPv3 can add a proper login and [[encryption|networking/encryption]], so pick that one for a real network. A device can also send an SNMP alert by itself, called a <b>trap</b>.',
		'[ingat] SNMP is you asking how are you. Syslog is the device calling to say something happened. For counters, look at the change, not the total.',
		'Poll the devices twice and compare. Then filter the log down to errors, and pick the device that causes the trouble.'
	],
	reactions: {
		firstPoll:
			'The core switch has thousands of errors, that looks scary. But one reading cannot tell you when they happened. Poll again and compare.',
		secondPoll:
			'Now you can see the change. The big number on the core switch did not move at all, and a small one is growing fast.',
		filtered:
			'The routine messages are gone and only the errors are left. Notice that they all come from the same device and the same port.',
		wrongCore:
			'Its total is the highest, but it did not grow between the polls. Those errors are old. Look for the counter that is still moving.',
		wrong:
			'Nothing points at this one. Its error counter is not growing and it has no serious log lines.',
		early:
			'You may be right, but gather the evidence first. Poll twice and filter the log, so you can explain why.',
		found:
			'That is the one. Errors keep growing on the second floor switch, and port Gi0/1 goes down and up again. The usual suspects are a damaged cable or a bad connector, so check that port first.'
	},
	goal: 'Find the device behind the dropping network',
	tasks: ['Compare two polls', 'Filter the log to errors', 'Name the culprit'],
	hint: 'Press the poll button twice and look at the change, not the total. Set the log to severity 3 or lower. One device stands out in both places.',
	labels: {
		poll: 'Poll all devices',
		reading: 'Poll number {n}',
		noReading: 'No readings yet',
		device: 'Device',
		cpu: 'CPU',
		errors: 'Errors in total',
		change: 'Change',
		router: 'Router',
		core: 'Core switch',
		floor2: 'Floor 2 switch',
		ap2: 'Floor 2 access point',
		log: 'Syslog messages',
		filter: 'Show severity',
		all: '7 or lower, everything',
		notice: '5 or lower, notices and worse',
		error: '3 or lower, errors and worse',
		ask: 'Which device causes the trouble?'
	}
};
