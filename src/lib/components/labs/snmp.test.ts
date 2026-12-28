import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { atLeast, CULPRIT, DEVICES, LOGS, poll } from './snmp';

describe('SNMP and syslog', () => {
	it('the first reading has no change to compare', () => {
		for (const d of DEVICES) assert.equal(poll(d, 1).change, null);
	});
	it('only the culprit has a counter that keeps growing', () => {
		assert.deepEqual(
			DEVICES.filter((d) => (poll(d, 2).change ?? 0) > 0),
			[CULPRIT]
		);
		assert.equal(poll(CULPRIT, 3).errors - poll(CULPRIT, 2).errors, poll(CULPRIT, 3).change!);
	});
	it('the biggest total is not the culprit', () => {
		const top = [...DEVICES].sort((a, b) => poll(b, 2).errors - poll(a, 2).errors)[0];
		assert.notEqual(top, CULPRIT);
	});
	it('severity error or worse leaves only the culprit', () => {
		assert.deepEqual(new Set(atLeast(3).map((l) => l.device)), new Set([CULPRIT]));
		assert.equal(atLeast(7).length, LOGS.length);
	});
});
