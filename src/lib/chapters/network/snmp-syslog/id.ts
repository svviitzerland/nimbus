import type { ExperimentText } from '../../types';

export const id: ExperimentText = {
	labLabel: 'Percobaanmu',
	hintLabel: 'Petunjuk',
	scope:
		'Model lokal dengan empat perangkat dan angka karangan. Baris lognya dipersingkat, aslinya juga berisi facility, nama host, dan kode khusus dari pembuat perangkat.',
	title: 'SNMP dan syslog',
	intro: [
		'Orang di lantai dua bilang jaringannya sering putus sebentar. Kantor ini punya router, dua switch, dan satu access point. Kamu bisa saja login ke semuanya satu per satu, tapi lama lama capek juga.',
		'Perangkat jaringan bisa melaporkan kondisinya dengan dua cara. Lewat <b>SNMP</b>, server monitoring rutin menanyakan angka ke tiap perangkat, misalnya CPU, trafik, dan jumlah error. Bertanya rutin seperti ini namanya <b>polling</b>.',
		'Lewat <b>syslog</b>, perangkatnya yang bicara duluan. Begitu ada kejadian, misalnya sebuah port mati, dia mengirim satu baris teks ke server log.',
		'Angka error di SNMP adalah <b>counter</b>, dan counter cuma bisa naik. Angka besar bisa saja sisa kejadian tahun lalu. Yang penting adalah seberapa banyak angkanya <b>bertambah</b> di antara dua polling.',
		'Tiap baris syslog punya <b>severity</b> dari 0 sampai 7, dan urutannya terbalik dari yang mungkin kamu kira. 0 itu darurat, 3 itu error, 6 itu informasi, dan 7 cuma catatan debug.',
		'[fyi] SNMP versi lama mengirim kata sandinya, namanya community string, sebagai teks biasa. SNMPv3 bisa memakai login yang benar dan [[enkripsi|networking/encryption]], jadi pilih itu buat jaringan sungguhan. Perangkat juga bisa mengirim peringatan SNMP sendiri, namanya <b>trap</b>.',
		'[ingat] SNMP itu kamu yang tanya apa kabar. Syslog itu perangkat yang menelepon karena ada kejadian. Buat counter, lihat perubahannya, bukan totalnya.',
		'Lakukan polling dua kali lalu bandingkan. Setelah itu saring lognya sampai tinggal error, dan pilih perangkat yang jadi sumber masalah.'
	],
	reactions: {
		firstPoll:
			'Core switch punya ribuan error, kelihatannya seram. Tapi satu kali baca nggak bisa memberi tahu kapan itu terjadi. Polling lagi dan bandingkan.',
		secondPoll:
			'Sekarang kelihatan perubahannya. Angka besar di core switch nggak bergerak sama sekali, dan ada angka kecil yang naik cepat.',
		filtered:
			'Pesan rutin hilang dan tinggal error. Perhatikan, semuanya datang dari perangkat dan port yang sama.',
		wrongCore:
			'Totalnya memang paling tinggi, tapi nggak bertambah di antara dua polling. Itu error lama. Cari counter yang masih bergerak.',
		wrong:
			'Nggak ada bukti yang mengarah ke sini. Counter errornya nggak bertambah dan nggak ada log yang serius.',
		early:
			'Bisa jadi benar, tapi kumpulkan buktinya dulu. Polling dua kali dan saring lognya, supaya kamu bisa menjelaskan alasannya.',
		found:
			'Ini dia. Error di switch lantai dua terus bertambah, dan port Gi0/1 mati lalu nyala lagi. Biasanya penyebabnya kabel rusak atau konektor yang jelek, jadi periksa port itu dulu.'
	},
	goal: 'Temukan perangkat yang bikin jaringan putus putus',
	tasks: ['Bandingkan dua polling', 'Saring log sampai error', 'Tunjuk sumbernya'],
	hint: 'Tekan tombol polling dua kali dan lihat perubahannya, bukan totalnya. Atur log ke severity 3 ke bawah. Ada satu perangkat yang menonjol di dua tempat itu.',
	labels: {
		poll: 'Polling semua perangkat',
		reading: 'Polling ke {n}',
		noReading: 'Belum ada data',
		device: 'Perangkat',
		cpu: 'CPU',
		errors: 'Total error',
		change: 'Perubahan',
		router: 'Router',
		core: 'Core switch',
		floor2: 'Switch lantai 2',
		ap2: 'Access point lantai 2',
		log: 'Pesan syslog',
		filter: 'Tampilkan severity',
		all: '7 ke bawah, semuanya',
		notice: '5 ke bawah, notice dan yang lebih parah',
		error: '3 ke bawah, error dan yang lebih parah',
		ask: 'Perangkat mana yang jadi sumber masalah?'
	}
};
