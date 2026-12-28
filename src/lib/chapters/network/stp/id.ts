import type { ExperimentText } from '../../types';

export const id: ExperimentText = {
	labLabel: 'Percobaanmu',
	hintLabel: 'Petunjuk',
	scope:
		'Model yang diperlambat, semua kabel dianggap setara dan Switch 1 jadi root. Di sini STP langsung bereaksi. Versi aslinya bisa butuh sampai 50 detik, Rapid STP yang lebih baru biasanya beberapa detik atau kurang.',
	title: 'Spanning tree (STP)',
	intro: [
		'Kantor nimbus.com punya tiga switch. Dua kabel sudah menghubungkan semuanya, tapi kalau satu kabel putus, satu lantai langsung offline. Jadi ada yang usul memasang kabel ketiga sebagai cadangan.',
		'Kedengarannya aman, tapi sekarang kabelnya membentuk lingkaran, namanya <b>loop</b>. Ada pesan yang memang ditujukan ke semua, misalnya pertanyaan dari [[ARP|network/arp]]. Switch meneruskan <b>broadcast</b> seperti itu ke semua port kecuali port asalnya.',
		'Di dalam loop, itu nggak ada habisnya. Salinannya berputar terus, karena frame Ethernet nggak punya hitungan yang bikin dia kedaluwarsa. Ini namanya <b>broadcast storm</b>, dan bisa melumpuhkan jaringan satu kantor.',
		'<b>Spanning Tree Protocol</b> (STP) menyelesaikannya. Para switch memilih satu di antara mereka sebagai <b>root</b>, menyimpan jalur terbaik ke sana, dan memblokir port di jalur cadangan. Kabelnya tetap terpasang, cuma nggak dilewati trafik biasa.',
		'Kalau kabel yang aktif putus, para switch menyadarinya dan membuka port yang tadi diblokir. Kamu dapat cadangan tanpa loop.',
		'[fyi] Paket IP punya hitungan yang berkurang di tiap router, namanya TTL. Makanya loop di [[routing|network/routing]] berhenti sendiri, sedangkan loop di switch nggak.',
		'[ingat] Kabel cadangan itu bagus, loop yang terbuka itu bahaya. STP membuka satu jalur dan menyimpan sisanya.',
		'Pasang kabel ketiga waktu STP mati, lalu kirim broadcast. Setelah itu nyalakan STP, coba lagi, dan cabut salah satu kabel yang aktif.'
	],
	reactions: {
		plain:
			'Switch lain masing masing dapat tepat satu salinan. Jalan, tapi belum ada kabel cadangan. Pasang kabel ketiga.',
		storm:
			'Satu pesan, dan dia berputar terus. Semua komputer harus memproses tiap salinan, dan tiap broadcast baru menambah lagi. Nyalakan STP atau cabut satu kabel buat menghentikannya.',
		calm: 'Loopnya hilang, jadi salinan terakhir ikut berhenti. Kirim broadcast baru buat melihat jalurnya sekarang.',
		once: 'Ketiga kabel terpasang, dan tiap switch tetap dapat satu salinan. STP memblokir kabel antara Switch 2 dan Switch 3. Sekarang cabut salah satu dari dua kabel lainnya.',
		failover:
			'Kabel yang aktif sudah nggak ada, jadi STP membuka kabel cadangan dan semuanya tetap terjangkau. Ini cadangan yang kamu mau.',
		split:
			'Ada switch yang nggak dapat apa apa, karena nggak ada kabel lagi yang menuju ke sana. Pasang lagi salah satunya.'
	},
	goal: 'Tambah kabel cadangan tanpa merusak jaringan',
	tasks: ['Bikin broadcast storm', 'Hentikan pakai STP', 'Bertahan saat kabel putus'],
	hint: 'Pasang ketiga kabel dengan STP mati lalu kirim broadcast. Centang STP dan kirim lagi. Setelah itu cabut kabel antara Switch 1 dan Switch 2, lalu kirim sekali lagi.',
	labels: {
		map: 'Tiga switch dan kabel di antaranya',
		sw1: 'Switch 1',
		sw2: 'Switch 2',
		sw3: 'Switch 3',
		root: 'root',
		copies: 'Angkanya menunjukkan berapa salinan yang diterima tiap switch',
		cables: 'Kabel, ketuk buat pasang atau cabut',
		plugged: 'terpasang',
		unplugged: 'dicabut',
		blocked: 'diblokir STP',
		stp: 'Spanning tree (STP)',
		send: 'Kirim broadcast',
		idle: 'Jaringan sedang tenang',
		running: 'Broadcast sedang berjalan',
		storm: 'Broadcast storm',
		done: 'Broadcast sudah selesai'
	}
};
