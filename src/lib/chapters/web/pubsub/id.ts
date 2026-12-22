import type { PubsubText } from './types';

export const id: PubsubText = {
	title: 'Pub/sub dan event',
	intro: [
		'Waktu ada yang pesan di <b>nimbus.com</b>, beberapa bagian sistem perlu tahu. Layanan email ngirim struk, layanan stok mengurangi jumlah barang, dan analitik mencatat penjualannya.',
		'Cara paling gampang, backend <b>memanggil tiap layanan langsung</b>, satu per satu. Pengunjung harus nunggu semua panggilan selesai, dan kalau satu layanan mati, seluruh pesanan gagal.',
		'<b>Pub/sub</b> (publish dan subscribe) mengubah bentuknya. Backend <b>mem-publish</b> satu pesan, sebuah <b>event</b> yang bilang ada pesanan baru, ke sebuah <b>topic</b>. Backend nggak perlu tahu siapa saja yang mendengarkan.',
		'Tiap layanan yang peduli <b>subscribe</b> ke topic itu. Sistem pesannya menyimpan salinan tiap event untuk setiap subscription, jadi tiap layanan dapat salinannya sendiri dan bekerja dengan kecepatannya sendiri.',
		'Kalau satu subscriber mati, salinannya menunggu di subscription miliknya. Begitu nyala lagi, dia mengejar ketinggalan, dan subscriber lain nggak terganggu sama sekali.',
		'[fyi] Queue dan topic kelihatan mirip, tapi cara membagi kerjanya beda. Di [[queue dan background job|web/jobs]], satu job diambil satu worker. Di pub/sub, satu event sampai ke semua subscriber.',
		'[ingat] Queue memberi satu job ke satu worker. Topic menyalin satu event ke semua subscriber.',
		'Coba pesan pakai panggilan langsung dan pakai topic. Habis itu matikan satu layanan, pesan lagi, lalu nyalakan lagi dan lihat dia mengejar ketinggalan.'
	],
	reactions: {
		direct:
			'Pesanan masuk, tapi pengunjung nunggu tiga panggilan berturut turut. Backend harus kenal tiap layanan dan memanggilnya sendiri satu per satu.',
		directFail:
			'Satu layanan nggak menjawab, jadi backend menyerah dan seluruh pesanan gagal. Dengan panggilan langsung, satu layanan yang mati bisa merusak checkout buat semua orang.',
		off: 'Layanan itu sekarang mati. Coba pesan di tiap mode dan bandingkan apa yang dialami pengunjung.',
		published:
			'Pesanan masuk hampir seketika. Backend cukup mem-publish satu event lalu lanjut, dan topic memberi salinannya ke tiap subscriber.',
		backlog:
			'Pesanan tetap berhasil. Layanan yang mati nggak kehilangan salinannya, salinan itu menunggu di subscription miliknya. Coba nyalakan lagi layanannya.',
		caughtUp:
			'Layanannya nyala lagi dan mengerjakan event yang tadi terlewat. Sistem nyata biasanya mengirim minimal sekali, jadi subscriber harus aman kalau menerima event yang sama dua kali.',
		added:
			'Subscriber baru bergabung tanpa mengubah backend sama sekali. Dia menerima event yang di-publish mulai sekarang. Dengan panggilan langsung, seseorang harus mengedit backend untuk menambah satu panggilan lagi.'
	},
	modeDirect: 'Panggilan langsung',
	modeTopic: 'Topic pub/sub',
	order: 'Pesan sekarang',
	addSub: 'Tambah cek fraud',
	phone: {
		idle: 'Keranjang siap',
		waiting: 'Lagi diproses',
		done: 'Pesanan masuk',
		failed: 'Pesanan gagal'
	},
	waited: 'Nunggu {s} detik',
	backendLabel: 'Backend',
	calling: 'Memanggil {name}',
	publishing: 'Mem-publish event',
	timeout: '{name} nggak menjawab',
	idle: 'nganggur',
	topicLabel: 'Topic order.created',
	topicNote: 'Tiap subscription dapat salinan sendiri dari setiap event',
	subs: {
		email: 'Layanan email',
		stock: 'Layanan stok',
		analytics: 'Analitik',
		fraud: 'Cek fraud'
	},
	waiting: '{n} menunggu',
	handled: '{n} selesai',
	working: 'bekerja',
	offline: 'mati',
	turnOff: 'Matikan',
	turnOn: 'Nyalakan'
};
