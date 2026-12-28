import type { ExperimentText } from '../../types';

export const id: ExperimentText = {
	labLabel: 'Percobaanmu',
	hintLabel: 'Petunjuk',
	scope:
		'Model lokal untuk satu request dengan waktu yang tetap. Sistem sungguhan sering cuma menyimpan sebagian trace, dan beberapa langkah berjalan bersamaan.',
	title: 'Distributed tracing',
	intro: [
		'Checkout di nimbus.com butuh 2,4 detik, dan nggak ada yang tahu kenapa. Satu klik melewati beberapa layanan, dari pesanan, login, stok, pembayaran, sampai bank. Tiap tim bilang bagian mereka baik baik saja.',
		'[[Log|devops/logs]] memberi tahu apa yang terjadi di dalam tiap layanan, dan [[monitoring|compute/monitoring]] memberi tahu ada yang lambat. Yang belum ada adalah cerita satu request ini dari awal sampai akhir.',
		'Cerita itu namanya <b>trace</b>. Isinya beberapa <b>span</b>, dan tiap span adalah satu pekerjaan yang punya waktu mulai dan selesai. Kalau digambar berurutan ke bawah, kelihatan waktunya habis di mana.',
		'Supaya potongannya tersambung, layanan pertama membuat <b>trace ID</b> dan tiap layanan meneruskannya di request berikutnya. Di web, ini dikirim lewat header bernama <b>traceparent</b>.',
		'Kalau ada satu layanan yang lupa meneruskannya, trace putus di situ. Pekerjaan sisanya tetap jalan, tapi muncul sebagai trace lain yang kelihatannya nggak berhubungan.',
		'[fyi] <b>OpenTelemetry</b> adalah standar terbuka yang umum dipakai buat ini. Kamu pasang sekali, dan datanya bisa dikirim ke berbagai alat seperti Jaeger atau Grafana Tempo.',
		'[ingat] Trace itu satu request, span itu satu langkah. Batang yang panjang bisa jadi cuma menunggu batang di bawahnya, jadi cari langkah yang memang lambat sendiri.',
		'Kirim satu checkout dan lihat tracenya. Awalnya ada yang hilang. Perbaiki itu dulu, lalu cari langkah yang menghabiskan waktu.'
	],
	reactions: {
		broken:
			'Layanan pesanan sibuk selama dua detik, tapi nggak ada yang menjelaskan kenapa. Pekerjaan pembayaran masuk ke trace kedua, karena layanan pesanan nggak meneruskan trace ID.',
		joined:
			'Sekarang jadi satu trace dari klik sampai bank. Ikuti batang yang panjang ke bawah dan cari langkah yang memang lambat sendiri.',
		parent:
			'Batang ini panjang karena menunggu langkah di bawahnya. Pekerjaannya sendiri cuma sebentar. Turun satu tingkat lagi.',
		small:
			'Langkah ini cepat. Kalaupun diperbaiki, totalnya hampir nggak berubah. Cari batang yang lebih panjang.',
		tooSoon:
			'Sebagian request ini masih hilang dari tracenya. Teruskan trace ID dulu, baru menilai.',
		found:
			'Ketemu. Query database pembayaran butuh hampir dua detik sendirian. Penyebab yang umum adalah [[index|web/db-index]] yang belum ada. Sekarang tim yang tepat tahu harus melihat ke mana.'
	},
	goal: 'Cari tahu kenapa checkout lambat',
	tasks: ['Lihat trace yang putus', 'Sambungkan pakai trace ID', 'Temukan langkah yang lambat'],
	hint: 'Kirim satu checkout dulu. Lalu centang pilihan trace ID dan kirim lagi. Ketuk batang yang panjang tapi nggak punya batang panjang di bawahnya.',
	labels: {
		send: 'Kirim checkout',
		pass: 'Layanan pesanan meneruskan trace ID',
		empty: 'Belum ada trace',
		trace: 'Trace {n}',
		pick: 'Ketuk langkah yang menurutmu jadi masalah',
		web: 'Website',
		orders: 'Pesanan',
		auth: 'Cek login',
		stock: 'Stok',
		payment: 'Pembayaran',
		paymentDb: 'Query database pembayaran',
		bank: 'Bank',
		total: 'butuh {ms} ms',
		own: '{ms} ms pekerjaannya sendiri'
	}
};
