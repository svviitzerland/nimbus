import type { IdempotencyText } from './types';

export const id: IdempotencyText = {
	title: 'Idempotency dan retry yang aman',
	intro: [
		'Kamu menekan Bayar di <b>nimbus.com</b>. Request sampai ke backend, kartu berhasil ditagih, lalu balasannya hilang di jalan karena sinyal jelek. HP kamu cuma melihat timeout.',
		'Berhasil atau nggak? Aplikasi nggak bisa tahu, jadi dia mengirim request yang sama sekali lagi. Itu namanya <b>retry</b>, dan retry terjadi di mana mana, di aplikasi, di antrean job, sampai di pengiriman pub/sub.',
		'Kalau backend menganggap retry itu pembayaran baru, kamu ditagih dua kali. Request tadi aman dikirim sekali, tapi nggak aman diulang.',
		'Sebuah operasi disebut <b>idempotent</b> kalau dikerjakan berkali kali hasilnya sama dengan dikerjakan sekali. Mengatur stok jadi tepat 5 itu idempotent. Mengurangi stok sebanyak 1 itu nggak.',
		'Supaya pembayaran aman di-retry, aplikasi menempelkan <b>idempotency key</b>, ID unik untuk satu pembayaran ini, dan mengirim key yang sama di setiap retry. Backend menyimpan tiap key beserta hasilnya. Kalau key itu datang lagi, backend mengembalikan hasil yang tersimpan, bukan menagih lagi.',
		'[fyi] HTTP sendiri sudah menganggap beberapa method idempotent. GET, PUT, dan DELETE memang dirancang aman diulang, POST nggak. Makanya API pembayaran seperti Stripe menerima header <code>Idempotency-Key</code> di request POST. Lihat [[HTTP|web/http]].',
		'[ingat] Key sama, hasil sama. Retry dengan key yang sudah pernah dilihat server akan dapat jawaban tersimpan dan nggak bikin tagihan baru.',
		'Coba bayar dengan balasan dibuang, lalu retry, sekali tanpa key dan sekali pakai key. Bandingkan mutasi rekeningnya.'
	],
	reactions: {
		paid: 'Pembayaran beres dan balasannya sampai. Satu request, satu tagihan. Sekarang centang kotak buang balasan, lalu bayar lagi.',
		lost: 'Kartunya sudah ditagih, tapi balasannya nggak pernah sampai ke HP. Dari sisi HP, berhasil dan gagal kelihatan sama. Tekan Retry.',
		double:
			'Ditagih dua kali! Tanpa key, backend nggak punya cara membedakan retry dari pembayaran baru. Lihat mutasi rekeningnya.',
		safe: 'Backend menemukan key ini di daftar key tersimpan dan mengirim balik hasil yang sudah ada. Retry ini nggak bikin tagihan baru, dan HP akhirnya dapat jawabannya.'
	},
	modeNone: 'Tanpa key',
	modeKey: 'Pakai idempotency key',
	drop: 'Buang balasan pertama',
	pay: 'Bayar {price}',
	retry: 'Retry',
	price: 'Rp150.000',
	phone: {
		idle: 'Siap bayar',
		send: 'Mengirim',
		process: 'Menunggu bank',
		reply: 'Menunggu balasan',
		lost: 'Nggak ada balasan, timeout',
		done: 'Lunas'
	},
	requestLabel: 'Request',
	noKey: 'tanpa idempotency key',
	retryTag: 'retry',
	serverLabel: 'Backend',
	charging: 'Menagih kartu',
	keyHit: 'Key sudah pernah dilihat, mengirim hasil tersimpan',
	idle: 'nganggur',
	savedLabel: 'Key tersimpan',
	savedEmpty: 'Belum ada',
	savedResult: 'lunas, pesanan {n}',
	bankLabel: 'Mutasi rekening',
	bankEmpty: 'Belum ada tagihan',
	orderTag: 'Pesanan {n}',
	duplicate: 'ganda'
};
