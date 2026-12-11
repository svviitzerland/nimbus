import PubsubStage from '$lib/components/stages/PubsubStage.svelte';
import type { Lesson } from '../../types';
import { id } from './id';
import { en } from './en';

export const pubsub: Lesson = {
	id: 'pubsub',
	mood: 'calm',
	moods: ['calm', 'worried', 'idea', 'happy', 'calm', 'wink', 'thinking', 'excited'],
	reactionMood: {
		direct: 'thinking',
		directFail: 'sad',
		off: 'worried',
		published: 'excited',
		backlog: 'calm',
		caughtUp: 'happy',
		added: 'idea'
	},
	playable: true,
	stage: PubsubStage,
	text: { id, en }
};
