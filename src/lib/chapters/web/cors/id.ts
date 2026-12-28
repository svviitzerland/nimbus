import type { ExperimentText } from '../../types';

export const id: ExperimentText = {
	labLabel: 'Percobaanmu',
	hintLabel: 'Petunjuk',
	scope:
		'Model lokal untuk request tanpa cookie. Browser sungguhan memeriksa lebih banyak hal, misalnya header khusus, kredensial, dan berapa lama jawaban preflight boleh dipakai ulang.',
	title: 'CORS',
	intro: [
		'Halaman nimbus.com meminta daftar produk ke api.nimbus.com. API itu lancar kalau dibuka langsung, tapi halamannya malah menampilkan error soal <b>CORS</b>. Hampir semua web developer pernah ketemu yang satu ini.',
		'Browser memisahkan halaman berdasarkan <b>origin</b>, yaitu gabungan skema, host, dan port. Jadi https://nimbus.com dan https://api.nimbus.com adalah dua origin berbeda, walaupun pemiliknya sama.',
		'Secara bawaan, JavaScript dari satu origin nggak boleh membaca jawaban dari origin lain. Tanpa aturan ini, halaman apa pun yang kamu buka bisa diam diam membaca data dari situs lain lewat browsermu.',
		'<b>CORS</b> (cross origin resource sharing) adalah cara server memberi pengecualian. Server menambahkan header <b>Access-Control-Allow-Origin</b> di jawabannya, isinya origin yang boleh membaca. Jadi yang diperbaiki itu API, bukan halamannya.',
		'Beberapa request, misalnya DELETE, diperiksa sebelum dikirim. Browser bertanya dulu lewat request OPTIONS, namanya <b>preflight</b>. Request aslinya baru berangkat kalau server mengizinkan origin dan method itu.',
		'[fyi] CORS bukan gembok buat API kamu. Alat di luar browser nggak peduli sama CORS, jadi server tetap butuh [[login dan pemeriksaan izin|web/auth]]. CORS juga nggak menggantikan perlindungan dari [[CSRF|security/csrf]].',
		'[ingat] Server yang memberi izin, browser yang menegakkannya. Kalau headernya nggak ada, jawabannya sampai tapi halaman nggak boleh membacanya.',
		'Minta daftar produk tanpa header dan lihat hasilnya. Lalu perbaiki API, coba DELETE, dan pastikan halaman luar tetap nggak bisa membaca apa apa.'
	],
	reactions: {
		blocked:
			'Perhatikan, server menjawab 200. Browser menerima jawabannya tapi menolak memberikannya ke halaman, karena nggak ada header yang mengizinkan origin ini.',
		read: 'Headernya menyebut origin ini, jadi browser memberikan daftarnya ke halaman. Yang kamu ubah itu API, bukan halamannya.',
		preflightBlocked:
			'Preflight gagal, jadi DELETE nggak pernah keluar dari browser dan nggak ada yang terhapus. Server harus mengizinkan origin sekaligus methodnya.',
		deleted:
			'Preflight lolos dulu, baru DELETE yang asli berangkat. Makanya di developer tools kelihatan ada dua request.',
		outsideBlocked:
			'Halaman luar nggak dapat apa apa, karena headernya cuma menyebut https://nimbus.com. Pengecualiannya bekerja sesuai rencana.',
		outsideRead:
			'Dengan * semua halaman di internet boleh membaca jawaban ini. Itu nggak masalah buat data yang memang publik, tapi terlalu longgar buat API ini. Sebutkan satu origin saja.'
	},
	goal: 'Izinkan nimbus.com memakai API, yang lain jangan',
	tasks: [
		'Lihat browser memblokir GET',
		'Izinkan nimbus.com membaca',
		'Loloskan satu DELETE',
		'Tahan halaman luar'
	],
	hint: 'Kirim GET tanpa header. Lalu pilih https://nimbus.com sebagai origin yang diizinkan dan kirim lagi. Buat DELETE, centang juga methodnya. Terakhir, ganti halamannya ke halaman luar.',
	labels: {
		page: 'Halaman yang mengirim request',
		method: 'Request',
		get: 'GET daftar produk',
		delete: 'DELETE satu produk',
		send: 'Kirim request',
		api: 'Pengaturan di api.nimbus.com',
		allow: 'Access-Control-Allow-Origin',
		none: 'Belum diatur',
		any: '* (semua origin)',
		allowDelete: 'Izinkan method DELETE',
		traffic: 'Yang dikirim',
		verdict: 'Yang didapat halaman',
		waiting: 'Belum ada request',
		readable: 'Halaman bisa membaca jawabannya',
		unreadable: 'Diblokir, browser menahan jawabannya dari halaman',
		unsent: 'Diblokir, request aslinya nggak pernah dikirim',
		notSent: 'nggak dikirim'
	}
};
