import type { Lesson } from '../../types';
import Stage from '$lib/components/stages/CircuitBreakerStage.svelte';
import { id } from './id';
import { en } from './en';

export const circuitBreaker: Lesson = {
	id: 'circuit-breaker',
	mood: 'thinking',
	playable: true,
	stage: Stage,
	text: { id, en }
};
