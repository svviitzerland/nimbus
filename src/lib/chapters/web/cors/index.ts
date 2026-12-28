import type { Lesson } from '../../types';
import Stage from '$lib/components/stages/CorsStage.svelte';
import { id } from './id';
import { en } from './en';

export const cors: Lesson = {
	id: 'cors',
	mood: 'thinking',
	playable: true,
	stage: Stage,
	text: { id, en }
};
