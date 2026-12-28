import type { Lesson } from '../../types';
import Stage from '$lib/components/stages/StpStage.svelte';
import { id } from './id';
import { en } from './en';

export const stp: Lesson = {
	id: 'stp',
	mood: 'thinking',
	playable: true,
	stage: Stage,
	text: { id, en }
};
