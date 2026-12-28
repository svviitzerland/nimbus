export const FAILURE_LIMIT = 3;
export const COOLDOWN = 10;
/** Seconds a caller waits before giving up on a service that does not answer. */
export const TIMEOUT = 5;
export const FAST = 0.1;

export type Breaker = { state: 'closed' | 'open' | 'half'; failures: number; openedAt: number };
export type Outcome = 'ok' | 'timeout' | 'rejected';

export const fresh = (): Breaker => ({ state: 'closed', failures: 0, openedAt: 0 });

/** After the cooldown an open breaker lets one trial call through. */
export function settle(b: Breaker, now: number): Breaker {
	return b.state === 'open' && now - b.openedAt >= COOLDOWN ? { ...b, state: 'half' } : b;
}

export function call(b: Breaker, healthy: boolean, enabled: boolean, now: number) {
	const cur = settle(b, now);
	if (enabled && cur.state === 'open')
		return { breaker: cur, outcome: 'rejected' as Outcome, seconds: FAST };
	const seconds = healthy ? FAST : TIMEOUT;
	const outcome: Outcome = healthy ? 'ok' : 'timeout';
	if (!enabled || healthy) return { breaker: fresh(), outcome, seconds };
	const failures = cur.failures + 1;
	const opens = cur.state === 'half' || failures >= FAILURE_LIMIT;
	return {
		breaker: opens
			? { state: 'open' as const, failures, openedAt: now + seconds }
			: { ...cur, failures },
		outcome,
		seconds
	};
}
