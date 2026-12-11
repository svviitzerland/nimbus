import type { RateLimitText } from './types';

export const id: RateLimitText = {
	title: 'Rate limiting',
	intro: [
		'API <b>nimbus.com</b> menjawab request dari aplikasi, misalnya menampilkan daftar produk. Satu server cuma sanggup menangani sekian request per detik sebelum melambat atau gagal buat semua orang.',
		'Kebanyakan klien sopan. Tapi satu script yang bug atau satu bot bisa mengirim ratusan request dalam beberapa detik, dan tiba tiba pengunjung asli ikut kena error.',
		'<b>Rate limiting</b> membatasi berapa banyak request yang boleh dikirim tiap klien dalam jangka waktu tertentu. Request yang lewat batas ditolak lebih awal, sebelum sampai ke backend yang sibuk.',
		'Cara menghitung yang umum namanya <b>token bucket</b>. Tiap klien punya ember berisi token, dan tiap request memakai satu. Embernya terisi lagi dengan kecepatan tetap, jadi lonjakan sebentar masih aman, tapi banjir terus menerus bikin embernya kosong.',
		'Ember kosong artinya jawabannya <b>429 Too Many Requests</b>. Server bisa menambahkan header <b>Retry-After</b> yang memberi tahu klien berapa detik harus menunggu sebelum mencoba lagi.',
		'[fyi] Rate limit juga memperlambat tebak tebakan password, dan banjir dari ribuan mesin sekaligus butuh bantuan tambahan. Lihat [[brute force|security/brute-force]] dan [[DDoS|security/ddos]].',
		'[ingat] Tiap request memakai satu token, token terisi lagi seiring waktu, dan ember kosong dapat 429.',
		'Banjiri API pakai bot waktu limit mati, lalu kirim request sebagai pengunjung. Nyalakan limit dan coba hal yang sama lagi.'
	],
	reactions: {
		ok: 'Pengunjung dapat 200 OK. Satu request, jauh di bawah batas mana pun.',
		overload:
			'Bot membanjiri server dan server mulai gagal dengan 503 Service Unavailable. Semua klien berbagi server yang sama, jadi pengunjung yang datang sekarang juga ikut gagal. Coba kirim request sebagai pengunjung.',
		visitorFail:
			'Pengunjung pun dapat 503. Dia nggak salah apa apa, bot yang menghabiskan server buat semua orang. Nyalakan rate limit dan banjiri lagi.',
		limited:
			'Token bot sudah habis dan sekarang dia dapat 429 Too Many Requests. Penolakan ini murah, nggak pernah sampai ke backend. Sekarang kirim request sebagai pengunjung.',
		protected:
			'Pengunjung tetap dapat 200 OK sementara bot sedang ditolak. Tiap klien punya ember sendiri, jadi satu klien yang berisik nggak bisa menghabiskan jatah orang lain.'
	},
	modeOff: 'Tanpa rate limit',
	modeOn: 'Rate limit nyala',
	clients: { visitor: 'Pengunjung', bot: 'Script bot' },
	send: 'Kirim request',
	flood: 'Banjiri 20 request',
	tokens: '{n} dari 5 token',
	limiterLabel: 'Rate limiter',
	limiterNote: 'Satu ember per klien, terisi satu token per detik',
	limiterOff: 'Mati, semua request langsung ke backend',
	serverLabel: 'Backend',
	load: '{n} request dalam satu detik terakhir',
	overloaded: 'kewalahan',
	healthy: 'sehat',
	logLabel: 'Respons',
	logEmpty: 'Belum ada request',
	status: {
		ok: '200 OK',
		limited: '429 Too Many Requests',
		overloaded: '503 Service Unavailable'
	},
	retryAfter: 'Retry-After {s}'
};
