# Catatan balance Ninja Legacy (versi awal)

Status: versi awal dipakai dulu. Belum balance sempurna. Lanjut tuning nanti.

## Nilai yang dipakai sekarang

Aliran (lihat `ALIRAN.md`):
- Heavy Pounce (Iron): damage 165% ATK.
- Demon Blood (Crimson): cap ATK 6%.
- Crimson Rage (Crimson): agility +8 selama 2 giliran.
- Frozen Lash (Frost): Freeze mengurangi damage target 30%.
- Shadow Veil (Shadow): cap dodge 6%.
- Hawk Eye, Mountain Roar, Titan Vigor: tidak berubah.

Bloodline (lihat `BLOODLINE.md`):
- Fox Mirror (Kitsune): peluang 25%, balasan 60% ATK.
- Rebirth (Phoenix): bangkit 20% max HP, lalu max HP turun 30%.
- Dragon, Kitsune (selain Fox Mirror), dan Phoenix (selain Rebirth): tidak berubah.

Stat standar: dodge dari wind 0,4 per poin (naik dari 0,3 setelah sweep).

## Hasil sweep terakhir

Hanya membandingkan build dengan bloodline yang sama. 300 duel per pasangan, level 80, 5 aliran × 5 pembagian poin per aliran.

| Bloodline | Rentang menang | Sebaran (sd) |
|---|---|---|
| Dragon | 38–61% | 5,8 |
| Phoenix | 39–60% | 5,4 |
| Kitsune | 37–67% | 8,1 |

Build tanpa bloodline belum dicek dengan sweep yang sama.

## Masalah yang tersisa

- Build Dodge/Wind dan Frost selalu paling lemah di semua bloodline.
- Build Crimson dengan Critical/Fire atau Earth/Wind selalu paling kuat.
- Kitsune paling sensitif terhadap Fox Mirror dan Kitsune Charm.

## Opsi yang sudah diuji tapi belum diterapkan

- Dodge dari wind 0,3 → 0,4: sudah diterapkan. Sd Kitsune turun 8,3 → 7,6.
- Blood Ritual dodge 10% → 8%: hampir tidak berpengaruh.
- Last Stand crit 5% → 3%: hampir tidak berpengaruh.

## Catatan

- Sampel 150–300 duel per pasangan. Selisih di bawah sekitar 0,3 sd kemungkinan hanya noise.
- Simulator adalah duel satu lawan satu. Belum mencakup item, boss PvE, atau raid.
- Rebirth dan Fox Mirror diuji di simulator, bukan di pvp-server.

## Arah balance (keputusan terbaru)

- Di level 80, bloodline wajib. Build tanpa bloodline dianggap tidak bersaing, jadi tidak dipakai sebagai patokan balance.
- Perbedaan kekuatan antar style atau bloodline diatur lewat harga, bukan dengan membuat semua sama kuat.
- Harga bisa berupa bayaran atau aktivasi pakai gemstone. Yang lebih kuat bayar lebih mahal.
- Patokan balance: build dengan bloodline yang sama dibandingkan satu sama lain (sudah dicek, lihat di atas).
- Hasil cek bloodline vs tanpa bloodline (level 80): Dragon 94,5%, Phoenix 97,2%, Kitsune 96,9%. Ketiganya setara, jadi belum perlu beda harga.
- Perbedaan terbesar ada di dalam tiap bloodline, lewat style dan pembagian poin. Ini kandidat untuk kelas harga.

## Kelas harga per style (keputusan terbaru)

- Harga dibayar tiap aktivasi. Jika style di-reset, harus bayar gemstone lagi.
- Harga dipasang per style, bukan per kombinasi poin.
- Skor kekuatan: rata-rata menang tiap style lawan semua bloodline dan pembagian poin (50 = rata-rata). Dihitung dengan nilai balance terbaru.

| Style | Skor | Usulan kelas |
|---|---|---|
| Crimson | 56,0 | Kelas 3 (paling mahal) |
| Hawk | 52,6 | Kelas 2 |
| Titan | 52,4 | Kelas 2 |
| Shadow | 48,3 | Kelas 1 |
| Iron | 47,0 | Kelas 1 |
| Frost | 43,6 | Kelas 1 (paling murah) |

- Harga final per style (dibayar tiap aktivasi, bayar lagi saat reset):
  - Frost: 150.000 gold.
  - Iron dan Shadow: 500 gemstone.
  - Hawk dan Titan: 2.500 gemstone.
  - Crimson: 5.000 gemstone.
- Frost paling rendah dalam skor, tapi memakai gold, jadi mata uangnya berbeda dari style lain. Perbandingan harga langsung dengan gemstone belum bisa dilakukan.
- Kalau ingin dibuat lebih menarik, bisa ditambah buff nanti.
