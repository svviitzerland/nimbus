import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { needsReview } from './moderation';

describe('goes straight to the board', () => {
	for (const s of [
		'Makasih Nimbus, akhirnya paham subnet!',
		'Jujur materinya membosankan dan terlalu susah, bahasanya juga aneh.',
		'Jelek, banyak bug di HP.',
		'Aku masuk dari pantai sambil belajar DHCP, asik banget',
		'Baru tahu 192.168.100.100 itu IP privat, dan 255.255.255.0 itu netmask',
		'Keren bangettt!!! 10/10, lanjutkan kak',
		'Slot PCIe dan RAM jadi jelas. Port 443 juga.',
		'Aku suka Node.js dan Next.js',
		'Kelas 2025/2026 Unsyiah hadir 🎉🎉🎉',
		'I finally understand DNS, class assignment done, thanks!',
		'Cocok buat pemula. Cukup jelas, cuma kurang contoh.',
		'Anjir keren banget, scatter plot dan RTP jadi paham. Salam dari Bandar Lampung',
		'Tetap semangat, kak. Bagus bgt',
		'さすが、とても分かりやすい'
	])
		it(s, () => assert.equal(needsReview(s), false));
});

describe('waits for review', () => {
	for (const s of [
		'cek https://spam.test',
		'mampir ke situsgacor.xyz ya',
		'www.promo',
		'hubungi aku@mail.test',
		'WA 0812 3456 7890',
		'+62 812-3456-7890',
		'dasar anjing',
		'ANJIIIING',
		'a n j i n g',
		'4nj1ng',
		'g0bl0k',
		'gobloknya',
		'ｆｕｃｋ this',
		'fu\u200bck',
		'slot online gacor maxwin',
		'aaaaaaaaaaaaaaaa'
	])
		it(s, () => assert.equal(needsReview(s), true));

	it('a bad name also counts', () => assert.equal(needsReview('halo', 'kontol'), true));
});
