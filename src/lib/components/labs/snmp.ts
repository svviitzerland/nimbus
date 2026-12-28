export type DeviceId = 'router' | 'core' | 'floor2' | 'ap2';
export const DEVICES: DeviceId[] = ['router', 'core', 'floor2', 'ap2'];
export const CULPRIT: DeviceId = 'floor2';

// Error counters only ever count up. The core switch has a big number from long ago that no longer
// moves, floor2 has a small one that grows on every poll.
const COUNTERS: Record<DeviceId, { start: number; perPoll: number; cpu: number }> = {
	router: { start: 0, perPoll: 0, cpu: 31 },
	core: { start: 4210, perPoll: 0, cpu: 22 },
	floor2: { start: 118, perPoll: 264, cpu: 18 },
	ap2: { start: 3, perPoll: 0, cpu: 12 }
};

/** Reading number `n` (starting at 1), with the change since the reading before it. */
export function poll(device: DeviceId, n: number) {
	const c = COUNTERS[device];
	return {
		cpu: c.cpu,
		errors: c.start + c.perPoll * (n - 1),
		change: n > 1 ? c.perPoll : null
	};
}

/** Syslog severity, 0 is an emergency and 7 is debug. */
export type LogLine = { time: string; device: DeviceId; severity: number; message: string };
export const LOGS: LogLine[] = [
	{ time: '09:01:12', device: 'router', severity: 6, message: 'DHCP lease renewed 10.0.2.31' },
	{ time: '09:01:40', device: 'ap2', severity: 6, message: 'Client joined office WiFi' },
	{ time: '09:02:03', device: 'floor2', severity: 3, message: 'Gi0/1 changed state to down' },
	{ time: '09:02:05', device: 'floor2', severity: 5, message: 'Gi0/1 changed state to up' },
	{ time: '09:02:18', device: 'core', severity: 5, message: 'Configuration saved by admin' },
	{ time: '09:02:44', device: 'ap2', severity: 6, message: 'Client left office WiFi' },
	{ time: '09:03:07', device: 'floor2', severity: 3, message: 'Gi0/1 changed state to down' },
	{ time: '09:03:09', device: 'floor2', severity: 5, message: 'Gi0/1 changed state to up' },
	{ time: '09:03:30', device: 'router', severity: 7, message: 'Debug NTP packet received' }
];

/** Lower numbers are more serious, so a filter keeps everything at or below the level. */
export const atLeast = (level: number) => LOGS.filter((l) => l.severity <= level);
