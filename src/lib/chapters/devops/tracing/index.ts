import type { Lesson } from '../../types';
import Stage from '$lib/components/stages/TracingStage.svelte';
import { id } from './id';
import { en } from './en';

export const tracing: Lesson = {
	id: 'tracing',
	mood: 'thinking',
	playable: true,
	stage: Stage,
	text: { id, en }
};
