import type { Lesson } from '../../types';
import Stage from '$lib/components/stages/SnmpSyslogStage.svelte';
import { id } from './id';
import { en } from './en';

export const snmpSyslog: Lesson = {
	id: 'snmp-syslog',
	mood: 'thinking',
	playable: true,
	stage: Stage,
	text: { id, en }
};
