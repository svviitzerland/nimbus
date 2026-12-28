export type Job = { id: number; broken: boolean; attempts: number };
export type QueueState = { queue: Job[]; sent: number[]; dead: Job[] };

export const BROKEN_ID = 3;
export const start = (): QueueState => ({
	queue: [1, 2, 3, 4, 5].map((id) => ({ id, broken: id === BROKEN_ID, attempts: 0 })),
	sent: [],
	dead: []
});

/**
 * The worker tries the job at the front of an ordered queue. A failed job keeps its place, so it
 * holds up everything behind it until the attempt limit moves it to the dead letter queue.
 */
export function attempt(s: QueueState, limit: number | null): QueueState {
	const [job, ...rest] = s.queue;
	if (!job) return s;
	if (!job.broken) return { ...s, queue: rest, sent: [...s.sent, job.id] };
	const tried = { ...job, attempts: job.attempts + 1 };
	if (limit !== null && tried.attempts >= limit)
		return { ...s, queue: rest, dead: [...s.dead, tried] };
	return { ...s, queue: [tried, ...rest] };
}

/** Fix the jobs that were set aside and put them back in the queue with a clean slate. */
export const redrive = (s: QueueState): QueueState => ({
	...s,
	queue: [...s.queue, ...s.dead.map((j) => ({ ...j, broken: false, attempts: 0 }))],
	dead: []
});
