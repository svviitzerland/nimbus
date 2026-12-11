import IdempotencyStage from '$lib/components/stages/IdempotencyStage.svelte';
import type { Lesson } from '../../types';
import { id } from './id';
import { en } from './en';

export const idempotency: Lesson = {
	id: 'idempotency',
	mood: 'calm',
	moods: ['calm', 'worried', 'sad', 'thinking', 'idea', 'wink', 'thinking', 'excited'],
	reactionMood: {
		paid: 'happy',
		lost: 'worried',
		double: 'sad',
		safe: 'excited'
	},
	playable: true,
	stage: IdempotencyStage,
	text: { id, en }
};
