import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { depth, duration, selfTime, slowest, SPANS, TOTAL, traces } from './tracing';

const span = (id: string) => SPANS.find((s) => s.id === id)!;

describe('Tracing', () => {
	it('every child fits inside its parent', () => {
		for (const s of SPANS) {
			if (!s.parent) continue;
			assert.ok(s.start >= span(s.parent).start);
			assert.ok(s.end <= span(s.parent).end);
		}
	});
	it('self times add up to the whole request', () => {
		assert.equal(
			SPANS.reduce((sum, s) => sum + selfTime(s), 0),
			TOTAL
		);
	});
	it('the longest span is not the slowest work', () => {
		assert.equal(duration(span('web')), TOTAL);
		assert.equal(slowest(), 'paymentDb');
	});
	it('a lost trace ID splits the request in two', () => {
		assert.equal(traces(true).length, 1);
		const [first, second] = traces(false);
		assert.deepEqual(
			first.map((s) => s.id),
			['web', 'orders', 'auth', 'stock']
		);
		assert.deepEqual(
			second.map((s) => s.id),
			['payment', 'paymentDb', 'bank']
		);
	});
	it('depth follows the parents', () => {
		assert.equal(depth(span('web')), 0);
		assert.equal(depth(span('bank')), 3);
	});
});
