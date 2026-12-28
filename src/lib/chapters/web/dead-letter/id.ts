import type { ExperimentText } from '../../types';

export const id: ExperimentText = {
	labLabel: 'Percobaanmu',
	hintLabel: 'Petunjuk',
	scope:
		'Model lokal dengan satu worker dan queue yang menjaga urutan. Di queue tanpa urutan ketat, job lain mungkin tetap lolos, tapi job yang rusak terus membuang tenaga.',
	title: 'Dead letter queue',
	intro: [
		'Tiap pesanan di nimbus.com memasukkan email konfirmasi ke [[queue|web/jobs]], lalu worker mengirimnya satu per satu. Kalau gagal, jobnya dicoba lagi. Ini pas banget buat gangguan sebentar.',
		'Tapi ada job yang nggak akan pernah berhasil. Satu pesanan tersimpan dengan alamat email yang rusak. Worker mencoba, gagal, mencoba, gagal, dan nggak pernah berhenti. Job seperti ini namanya <b>poison message</b>.',
		'Di queue yang menjaga urutan, semua yang ada di belakangnya ikut menunggu. Satu alamat rusak, dan nggak ada lagi yang dapat email.',
		'Solusinya adalah batas. Setelah beberapa kali gagal, job itu dipindah ke tempat terpisah bernama <b>dead letter queue</b>, dan worker lanjut ke job berikutnya.',
		'Nggak ada yang dibuang. Orang memeriksa jobnya, memperbaiki penyebabnya, lalu mengirimnya balik ke queue utama. Mengirim balik ini sering disebut <b>redrive</b>.',
		'[fyi] Amazon SQS menyebut batasnya maxReceiveCount, dan RabbitMQ memakai dead letter exchange. Pasang alarm di queue ini, karena percuma kalau penuh tapi nggak ada yang membaca. Job juga bisa jalan dua kali, jadi buat supaya tetap [[idempotent|web/idempotency]].',
		'[ingat] Coba beberapa kali, lalu sisihkan. Dead letter queue itu ruang tunggu buat masalah, bukan tempat sampah.',
		'Jalankan worker tanpa batas dan lihat siapa yang dapat email. Lalu pasang batas, dan selamatkan job yang disisihkan.'
	],
	reactions: {
		stuck:
			'Job 3 gagal berkali kali, dan job 4 dan 5 masih menunggu di belakangnya. Mencoba lagi nggak akan memperbaiki alamat yang rusak. Pasang batas.',
		moving: 'Workernya mulai maju. Jalankan lagi.',
		aside:
			'Setelah tiga kali gagal, job 3 disisihkan dan yang lain dapat emailnya. Sekarang perbaiki alamatnya dan kirim balik jobnya.',
		redriven:
			'Alamatnya sudah benar dan jobnya kembali ke queue utama. Jalankan worker sekali lagi.',
		done: 'Kelima email sudah terkirim, dan nggak ada yang hilang. Satu job rusak nggak lagi menghentikan yang lain.'
	},
	goal: 'Kirim semua email, walau ada satu job rusak',
	tasks: ['Lihat satu job menyumbat queue', 'Sisihkan pakai batas', 'Perbaiki dan kirim balik'],
	hint: 'Jalankan worker tanpa batas sampai job 3 terus gagal. Centang batasnya dan jalankan lagi. Kalau job 3 sudah di dead letter queue, perbaiki lalu jalankan worker sekali lagi.',
	labels: {
		run: 'Suruh worker mencoba 4 kali',
		limit: 'Berhenti setelah 3 kali gagal',
		fix: 'Perbaiki alamat dan kirim balik',
		reset: 'Mulai ulang',
		queue: 'Queue utama',
		dead: 'Dead letter queue',
		sent: 'Email terkirim',
		empty: 'Kosong',
		job: 'Job {n}',
		fails: 'gagal {n} kali',
		first: 'berikutnya'
	}
};
