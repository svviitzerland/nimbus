export type SpanId = 'web' | 'orders' | 'auth' | 'stock' | 'payment' | 'paymentDb' | 'bank';
export type Span = { id: SpanId; parent: SpanId | null; start: number; end: number };

// One checkout, in milliseconds since the click.
export const SPANS: Span[] = [
	{ id: 'web', parent: null, start: 0, end: 2400 },
	{ id: 'orders', parent: 'web', start: 40, end: 2380 },
	{ id: 'auth', parent: 'orders', start: 60, end: 110 },
	{ id: 'stock', parent: 'orders', start: 120, end: 210 },
	{ id: 'payment', parent: 'orders', start: 220, end: 2330 },
	{ id: 'paymentDb', parent: 'payment', start: 260, end: 2230 },
	{ id: 'bank', parent: 'payment', start: 2240, end: 2320 }
];
export const TOTAL = 2400;

export const duration = (s: Span) => s.end - s.start;

/** Time a span spent on its own work. The children here never overlap, so a plain sum is enough. */
export function selfTime(span: Span) {
	const children = SPANS.filter((s) => s.parent === span.id);
	return duration(span) - children.reduce((sum, c) => sum + duration(c), 0);
}

export const slowest = () => SPANS.reduce((a, b) => (selfTime(b) > selfTime(a) ? b : a)).id;

export function depth(span: Span): number {
	const parent = SPANS.find((s) => s.id === span.parent);
	return parent ? depth(parent) + 1 : 0;
}

const under = (span: Span, root: SpanId): boolean =>
	span.id === root || SPANS.some((s) => s.id === span.parent && under(s, root));

/** When orders does not pass the trace ID on, payment starts a trace of its own. */
export function traces(passedOn: boolean): Span[][] {
	if (passedOn) return [SPANS];
	return [SPANS.filter((s) => !under(s, 'payment')), SPANS.filter((s) => under(s, 'payment'))];
}
