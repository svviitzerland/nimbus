import type { CapstoneText } from '../types';

export const en: CapstoneText = {
	title: 'Pick a provider',
	intro: [
		'You made it to the end of the Cloud track. From one laptop server to an architecture that takes a punch, you now hold all the big concepts.',
		'The next branch takes those ideas into the real world, one provider at a time. The exact same concepts, now with their real names and buttons, like EC2 and Cloud Run.',
		'Pick the provider you want to meet first. Each one has a short tour that puts its real service names on the ideas you already know.',
		'[ingat] Start with needs, assemble the parts, test failures, and check the cost.'
	],
	reactions: {
		aws: 'AWS it is! Jump into [[the AWS tour|providers/aws]] and meet EC2, S3, and the rest. The other two teach the same ideas under different names.',
		gcp: 'Google Cloud it is! Jump into [[the Google Cloud tour|providers/gcp]] and see which service does which job. The other two teach the same ideas under different names.',
		azure:
			'Azure it is! Jump into [[the Azure tour|providers/azure]] and see which service does which job. The other two teach the same ideas under different names.'
	},
	providers: [
		{ key: 'aws', name: 'AWS', sub: 'Amazon Web Services' },
		{ key: 'gcp', name: 'Google Cloud', sub: 'GCP' },
		{ key: 'azure', name: 'Azure', sub: 'Microsoft Azure' }
	],
	pickedTag: 'your pick',
	noteIdle: 'Three big providers, one shared foundation',
	notePicked: 'The tour is ready, tap the link from Nim to jump in'
};
