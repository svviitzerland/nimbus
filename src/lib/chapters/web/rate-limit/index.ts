import RateLimitStage from '$lib/components/stages/RateLimitStage.svelte';
import type { Lesson } from '../../types';
import { id } from './id';
import { en } from './en';

export const rateLimit: Lesson = {
	id: 'rate-limit',
	mood: 'calm',
	moods: ['calm', 'worried', 'idea', 'thinking', 'calm', 'wink', 'thinking', 'excited'],
	reactionMood: {
		ok: 'happy',
		overload: 'worried',
		visitorFail: 'sad',
		limited: 'calm',
		protected: 'excited'
	},
	playable: true,
	stage: RateLimitStage,
	text: { id, en }
};
