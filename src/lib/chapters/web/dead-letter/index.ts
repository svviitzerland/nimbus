import type { Lesson } from '../../types';
import Stage from '$lib/components/stages/DeadLetterStage.svelte';
import { id } from './id';
import { en } from './en';

export const deadLetter: Lesson = {
	id: 'dead-letter',
	mood: 'thinking',
	playable: true,
	stage: Stage,
	text: { id, en }
};
