import type { ExperimentText } from '../../types';

export const id: ExperimentText = {
	labLabel: 'Percobaanmu',
	hintLabel: 'Petunjuk',
	scope:
		'Model lokal dengan jam simulasi. Batas di sini, yaitu 3 kegagalan, timeout 5 detik, dan jeda 10 detik, cuma angka buat belajar. Aslinya tergantung layanannya.',
	title: 'Circuit breaker',
	intro: [
		'Checkout di nimbus.com memanggil layanan pembayaran. Hari ini layanan itu mati. Dia bahkan nggak menolak, cuma diam, jadi tiap pembeli menatap loading selama lima detik lalu dapat error.',
		'Bisa lebih parah lagi. Selama menunggu, request itu menahan koneksi dan memori di backend kamu. Kalau jumlahnya cukup banyak, aplikasi kamu sendiri ikut berhenti merespons. Satu layanan rusak menarik jatuh yang lain.',
		'<b>Circuit breaker</b> berdiri di antara aplikasimu dan layanan itu, lalu menghitung kegagalan. Selama semuanya lancar, dia <b>closed</b> dan panggilan lewat seperti biasa.',
		'Setelah beberapa kali gagal berturut turut, dia jadi <b>open</b>. Sekarang panggilan langsung ditolak tanpa bertanya ke layanannya. Pembeli cepat dapat pesan yang jelas, dan layanan yang rusak bisa istirahat.',
		'Setelah jeda, dia jadi <b>half open</b> dan membiarkan satu panggilan percobaan lewat. Kalau berhasil, breaker kembali closed. Kalau gagal, dia open lagi selama satu jeda.',
		'[fyi] Namanya dari sakelar pemutus listrik di rumahmu. Jangan tertukar dengan [[rate limit|web/rate-limit]]. Rate limit melindungi layanan dari pemanggil yang terlalu banyak, sedangkan breaker melindungi pemanggil dari layanan yang rusak.',
		'[ingat] Closed artinya arus mengalir, open artinya arus terputus. Kebalikan dari pintu.',
		'Layanan pembayaran sedang mati. Buat beberapa pesanan tanpa breaker dan rasakan lamanya. Lalu nyalakan breaker, bikin dia open, dan hidupkan lagi layanannya.'
	],
	reactions: {
		slow: 'Lima detik menunggu tanpa hasil. Semua pembeli mengalami ini, dan masing masing menahan satu koneksi. Coba circuit breaker.',
		counting:
			'Masih lima detik, tapi breaker sudah mencatat kegagalan itu. Dia jadi open setelah tiga kali berturut turut.',
		opened:
			'Tiga kali gagal berturut turut, jadi breakernya open. Buat satu pesanan lagi dan lihat waktunya.',
		rejected:
			'Ditolak dalam sekejap. Pesanannya tetap gagal, tapi pembeli langsung tahu dan backend kamu tetap longgar. Sekarang perbaiki layanan pembayaran dan tunggu jedanya habis.',
		early:
			'Layanan pembayaran sudah sehat, tapi breaker masih open dan belum tahu. Tunggu 10 detik supaya dia bisa mencoba satu panggilan.',
		reopened:
			'Panggilan percobaannya gagal, jadi breaker open lagi selama satu jeda. Perbaiki layanan pembayaran dulu.',
		recovered:
			'Panggilan percobaannya berhasil, jadi breaker kembali closed sendiri. Nggak ada yang perlu menekan sakelar, dan pesanan jalan lagi.',
		fine: 'Terbayar dalam sekejap. Beginilah hari yang normal.'
	},
	goal: 'Jaga checkout tetap responsif saat pembayaran mati',
	tasks: ['Rasakan gagal yang lambat', 'Bikin breaker open dan gagal cepat', 'Biarkan pulih'],
	hint: 'Buat satu pesanan dengan breaker mati. Nyalakan breaker dan buat empat pesanan. Lalu perbaiki layanan pembayaran, tunggu 10 detik, dan buat satu pesanan lagi.',
	labels: {
		order: 'Buat pesanan',
		breaker: 'Pakai circuit breaker',
		healthy: 'Layanan pembayaran jalan',
		wait: 'Tunggu 10 detik',
		state: 'Circuit breaker',
		off: 'Nggak dipakai',
		closed: 'Closed, panggilan lewat',
		open: 'Open, panggilan ditolak',
		half: 'Half open, boleh satu percobaan',
		failures: '{n} dari 3 kegagalan berturut turut',
		remaining: 'Bisa mencoba lagi dalam {n} detik',
		log: 'Pesanan',
		empty: 'Belum ada pesanan',
		ok: 'Terbayar',
		timeout: 'Pembayaran nggak menjawab',
		rejected: 'Ditolak breaker',
		seconds: '{n} detik',
		decimal: ','
	}
};
