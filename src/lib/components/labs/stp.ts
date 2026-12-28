// Three switches in a triangle. sw1 has the lowest bridge ID, so it is always the root.
export type Switch = 'sw1' | 'sw2' | 'sw3';
export type Cable = 'c12' | 'c13' | 'c23';
export type Cables = Record<Cable, boolean>;
export type Frame = { to: Switch; via: Cable };

const ENDS: Record<Cable, [Switch, Switch]> = {
	c12: ['sw1', 'sw2'],
	c13: ['sw1', 'sw3'],
	c23: ['sw2', 'sw3']
};
const ALL = Object.keys(ENDS) as Cable[];

/** With equal cable costs, the cable that does not touch the root is the spare one. */
export function blockedCable(plugged: Cables, stp: boolean): Cable | null {
	return stp && ALL.every((c) => plugged[c]) ? 'c23' : null;
}

export function forwarding(plugged: Cables, stp: boolean): Cable[] {
	const blocked = blockedCable(plugged, stp);
	return ALL.filter((c) => plugged[c] && c !== blocked);
}

/** A switch floods a broadcast out of every cable except the one it came in on. */
function flood(from: Switch, cables: Cable[], except?: Cable): Frame[] {
	return cables
		.filter((c) => c !== except && ENDS[c].includes(from))
		.map((c) => ({ to: ENDS[c][0] === from ? ENDS[c][1] : ENDS[c][0], via: c }));
}

export const broadcast = (from: Switch, cables: Cable[]) => flood(from, cables);

/** One hop. Returns who got a copy and the copies still travelling afterwards. */
export function hop(frames: Frame[], cables: Cable[]) {
	const alive = frames.filter((f) => cables.includes(f.via));
	return {
		received: alive.map((f) => f.to),
		frames: alive.flatMap((f) => flood(f.to, cables, f.via))
	};
}
