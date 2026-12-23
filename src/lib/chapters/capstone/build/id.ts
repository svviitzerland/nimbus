import type { CapstoneText } from '../types';

export const id: CapstoneText = {
	title: 'Pilih provider',
	intro: [
		'Sampai juga di ujung jalur Cloud. Dari satu server di laptop sampai arsitektur yang tahan banting, kamu sudah paham semua konsep besarnya.',
		'Cabang berikutnya membawa konsep itu ke dunia nyata, satu penyedia demi satu. Konsepnya sama persis, cuma sekarang pakai nama dan tombol aslinya, misalnya EC2 dan Cloud Run.',
		'Pilih penyedia yang paling ingin kamu pelajari duluan. Ketiganya masih tahap pembangunan, dan pilihanmu akan diingat di perangkat ini.',
		'[ingat] Mulai dari kebutuhan, susun komponen, uji kegagalannya, lalu periksa biayanya.'
	],
	reactions: {
		picked:
			'Dicatat! Cabang itu sedang disiapkan baik baik. Sambil menunggu, konsep cloud yang sudah kamu pelajari itu fondasi yang sama untuk penyedia mana pun, jadi kamu sudah selangkah di depan.'
	},
	providers: [
		{ key: 'aws', name: 'AWS', sub: 'Amazon Web Services' },
		{ key: 'gcp', name: 'Google Cloud', sub: 'GCP' },
		{ key: 'azure', name: 'Azure', sub: 'Microsoft Azure' }
	],
	comingSoon: 'Segera hadir',
	pickedTag: 'pilihanmu',
	noteIdle: 'Tiga penyedia besar, satu fondasi yang sama',
	notePicked: 'Cabang pilihanmu masih tahap pembangunan, ditunggu ya'
};
