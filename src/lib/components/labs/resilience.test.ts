import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { attempt, redrive, start, type QueueState } from './dead-letter';
import { call, COOLDOWN, fresh, settle, type Breaker } from './breaker';

const work = (s: QueueState, limit: number | null, times: number) => {
	for (let i = 0; i < times; i++) s = attempt(s, limit);
	return s;
};

describe('Dead letter queue', () => {
	it('without a limit the broken job blocks the rest', () => {
		const s = work(start(), null, 50);
		assert.deepEqual(s.sent, [1, 2]);
		assert.deepEqual(
			s.queue.map((j) => j.id),
			[3, 4, 5]
		);
	});
	it('with a limit it is set aside and the rest goes out', () => {
		const s = work(start(), 3, 7);
		assert.deepEqual(s.sent, [1, 2, 4, 5]);
		assert.deepEqual(s.dead, [{ id: 3, broken: true, attempts: 3 }]);
		assert.deepEqual(s.queue, []);
	});
	it('a fixed job can be sent back and succeeds', () => {
		const s = work(redrive(work(start(), 3, 7)), 3, 1);
		assert.deepEqual(s.sent, [1, 2, 4, 5, 3]);
		assert.deepEqual(s.dead, []);
	});
});

describe('Circuit breaker', () => {
	const trip = () => {
		let b: Breaker = fresh();
		let now = 0;
		for (let i = 0; i < 3; i++) {
			const r = call(b, false, true, now);
			now += r.seconds;
			b = r.breaker;
		}
		return { b, now };
	};
	it('three failures open it, then calls are refused without waiting', () => {
		const { b, now } = trip();
		assert.equal(b.state, 'open');
		const r = call(b, false, true, now);
		assert.equal(r.outcome, 'rejected');
		assert.ok(r.seconds < 1);
	});
	it('a successful trial closes it', () => {
		const { b, now } = trip();
		const later = now + COOLDOWN;
		assert.equal(settle(b, later).state, 'half');
		assert.equal(call(b, true, true, later).breaker.state, 'closed');
	});
	it('a failed trial opens it again right away', () => {
		const { b, now } = trip();
		assert.equal(call(b, false, true, now + COOLDOWN).breaker.state, 'open');
	});
	it('a success resets the failure count', () => {
		const one = call(fresh(), false, true, 0).breaker;
		assert.equal(one.failures, 1);
		assert.equal(call(one, true, true, 5).breaker.failures, 0);
	});
	it('without a breaker every call waits for the timeout', () => {
		let b = fresh();
		for (let i = 0; i < 6; i++) {
			const r = call(b, false, false, i * 5);
			assert.equal(r.outcome, 'timeout');
			b = r.breaker;
		}
	});
});
