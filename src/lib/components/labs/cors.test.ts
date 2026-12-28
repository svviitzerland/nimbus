import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { corsRequest } from './cors';

describe('CORS', () => {
	it('a GET reaches the server even when the page may not read it', () => {
		assert.deepEqual(
			corsRequest({ from: 'site', method: 'GET', allow: 'none', allowDelete: false }),
			{ preflight: false, sent: true, readable: false }
		);
	});
	it('an allowed origin can read, another origin cannot', () => {
		const base = { method: 'GET', allow: 'site', allowDelete: false } as const;
		assert.equal(corsRequest({ ...base, from: 'site' }).readable, true);
		assert.equal(corsRequest({ ...base, from: 'outside' }).readable, false);
	});
	it('a wildcard lets every origin read', () => {
		assert.equal(
			corsRequest({ from: 'outside', method: 'GET', allow: 'any', allowDelete: false }).readable,
			true
		);
	});
	it('DELETE is only sent after the preflight allows origin and method', () => {
		const base = { from: 'site', method: 'DELETE' } as const;
		assert.equal(corsRequest({ ...base, allow: 'site', allowDelete: false }).sent, false);
		assert.equal(corsRequest({ ...base, allow: 'none', allowDelete: true }).sent, false);
		assert.deepEqual(corsRequest({ ...base, allow: 'site', allowDelete: true }), {
			preflight: true,
			sent: true,
			readable: true
		});
	});
});
