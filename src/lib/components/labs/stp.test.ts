import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { blockedCable, broadcast, forwarding, hop, type Cables, type Switch } from './stp';

function run(plugged: Cables, stp: boolean, hops: number) {
	const cables = forwarding(plugged, stp);
	const count: Record<Switch, number> = { sw1: 0, sw2: 0, sw3: 0 };
	let frames = broadcast('sw1', cables);
	for (let i = 0; i < hops; i++) {
		const next = hop(frames, cables);
		for (const s of next.received) count[s]++;
		frames = next.frames;
	}
	return { count, travelling: frames.length };
}
const all: Cables = { c12: true, c13: true, c23: true };

describe('Spanning tree', () => {
	it('a loop without STP never runs out of copies', () => {
		const r = run(all, false, 30);
		assert.equal(r.travelling, 2);
		assert.ok(r.count.sw1 > 5);
	});
	it('STP blocks one cable and everyone gets one copy', () => {
		assert.equal(blockedCable(all, true), 'c23');
		assert.deepEqual(run(all, true, 5), { count: { sw1: 0, sw2: 1, sw3: 1 }, travelling: 0 });
	});
	it('the spare cable takes over when an active one is unplugged', () => {
		for (const cut of ['c12', 'c13'] as const) {
			const plugged = { ...all, [cut]: false };
			assert.equal(blockedCable(plugged, true), null);
			assert.deepEqual(run(plugged, true, 5), {
				count: { sw1: 0, sw2: 1, sw3: 1 },
				travelling: 0
			});
		}
	});
	it('two missing cables leave a switch cut off', () => {
		assert.equal(run({ c12: true, c13: false, c23: false }, true, 5).count.sw3, 0);
	});
});
