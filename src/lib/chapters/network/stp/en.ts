import type { ExperimentText } from '../../types';

export const en: ExperimentText = {
	labLabel: 'Your experiment',
	hintLabel: 'Hint',
	scope:
		'A slowed down model with equal cable costs and Switch 1 as the root. STP reacts instantly here. The original version can take up to 50 seconds, the newer Rapid STP usually a few seconds or less.',
	title: 'Spanning tree (STP)',
	intro: [
		'The nimbus.com office has three switches. Two cables connect them all, but if one cable breaks, a whole floor goes offline. So someone suggests adding a third cable as a backup.',
		'It sounds safe, but now the cables form a circle, called a <b>loop</b>. Some messages are meant for everyone, like the question [[ARP|network/arp]] asks. A switch passes such a <b>broadcast</b> out of every port except the one it came in on.',
		'In a loop that never ends. Copies keep going around, because an Ethernet frame has no counter that makes it expire. This is a <b>broadcast storm</b>, and it can take down the whole office network.',
		'<b>Spanning Tree Protocol</b> (STP) solves it. The switches choose one of them as the <b>root</b>, keep the best path to it, and block the port on any spare path. The cable stays plugged in, it just carries no normal traffic.',
		'When an active cable breaks, the switches notice and open the blocked port. You get the backup without the loop.',
		'[fyi] An IP packet does have a counter that runs down at every router, called TTL. That is why a [[routing|network/routing]] loop fades away on its own, while a switch loop does not.',
		'[ingat] Spare cables are good, open loops are not. STP keeps one path open and holds the rest in reserve.',
		'Plug in the third cable with STP off and send a broadcast. Then turn STP on, try again, and pull out one of the working cables.'
	],
	reactions: {
		plain:
			'Every other switch got exactly one copy. It works, but there is no spare cable yet. Plug in the third one.',
		storm:
			'One message, and it keeps going around. Every computer has to process every copy, and each new broadcast adds more. Turn on STP or unplug a cable to stop it.',
		calm: 'The loop is gone, so the last copies died out. Send a new broadcast to see how it travels now.',
		once: 'All three cables are plugged in, and still each switch got one copy. STP blocked the cable between Switch 2 and Switch 3. Now unplug one of the other two.',
		failover:
			'The working cable is gone, so STP opened the spare one and everyone is still reachable. That is the backup you wanted.',
		split: 'One switch got nothing, because no cable leads to it anymore. Plug one back in.'
	},
	goal: 'Add a backup cable without breaking the network',
	tasks: ['Cause a broadcast storm', 'Stop it with STP', 'Survive a broken cable'],
	hint: 'Plug in all three cables with STP off and send a broadcast. Tick STP and send again. Then unplug the cable between Switch 1 and Switch 2 and send once more.',
	labels: {
		map: 'Three switches and the cables between them',
		sw1: 'Switch 1',
		sw2: 'Switch 2',
		sw3: 'Switch 3',
		root: 'root',
		copies: 'The number shows how many copies each switch received',
		cables: 'Cables, tap to plug or unplug',
		plugged: 'plugged in',
		unplugged: 'unplugged',
		blocked: 'blocked by STP',
		stp: 'Spanning tree (STP)',
		send: 'Send a broadcast',
		idle: 'The network is quiet',
		running: 'The broadcast is travelling',
		storm: 'Broadcast storm',
		done: 'The broadcast has finished'
	}
};
