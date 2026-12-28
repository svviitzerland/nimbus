import type { CapstoneText } from '../types';

export const id: CapstoneText = {
	title: 'Pilih provider',
	intro: [
		'Sampai juga di ujung jalur Cloud. Dari satu server di laptop sampai arsitektur yang tahan banting, kamu sudah paham semua konsep besarnya.',
		'Cabang berikutnya membawa konsep itu ke dunia nyata, satu penyedia demi satu. Konsepnya sama persis, cuma sekarang pakai nama dan tombol aslinya, misalnya EC2 dan Cloud Run.',
		'Pilih penyedia yang paling ingin kamu kenal duluan. Masing masing punya tur singkat yang memasangkan nama layanan aslinya ke konsep yang sudah kamu paham.',
		'[ingat] Mulai dari kebutuhan, susun komponen, uji kegagalannya, lalu periksa biayanya.'
	],
	reactions: {
		aws: 'Oke, AWS! Langsung masuk ke [[tur AWS|providers/aws]] dan kenalan sama EC2, S3, dan kawan kawannya. Dua penyedia lainnya mengajarkan konsep yang sama dengan nama berbeda.',
		gcp: 'Oke, Google Cloud! Langsung masuk ke [[tur Google Cloud|providers/gcp]] dan lihat layanan mana mengerjakan tugas apa. Dua penyedia lainnya mengajarkan konsep yang sama dengan nama berbeda.',
		azure:
			'Oke, Azure! Langsung masuk ke [[tur Azure|providers/azure]] dan lihat layanan mana mengerjakan tugas apa. Dua penyedia lainnya mengajarkan konsep yang sama dengan nama berbeda.'
	},
	providers: [
		{ key: 'aws', name: 'AWS', sub: 'Amazon Web Services' },
		{ key: 'gcp', name: 'Google Cloud', sub: 'GCP' },
		{ key: 'azure', name: 'Azure', sub: 'Microsoft Azure' }
	],
	pickedTag: 'pilihanmu',
	noteIdle: 'Tiga penyedia besar, satu fondasi yang sama',
	notePicked: 'Turnya sudah siap, ketuk tautan dari Nim buat masuk'
};
