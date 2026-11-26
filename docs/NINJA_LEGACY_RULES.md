# Ninja Legacy: Aturan Standar

Dokumen ini mencatat keputusan yang sudah disepakati. Angka bisa diubah kalau hasil tes menunjukkan perlu.

## 1. Poin dan level

- 1 level = 1 poin bebas.
- Total poin (wind + fire + lightning + water + earth) tidak boleh lebih dari level.
- Level maksimal mengikuti rank: Genin 20, Chunin 40, Jounin 60, Special Jounin 80, Sannin/Kage 85.

## 2. Stat dasar (elemen)

Setiap elemen punya satu peran.

| Elemen | Efek | Rumus | Batas |
|---|---|---|---|
| Wind | Dodge | 5% + wind × 0,4% | Maks 30% |
| Fire | Attack % | 1 + fire × 0,25% | Maks ×1,25 |
| Lightning | Crit | 5% + lightning × 0,3% | Maks 30%. Damage crit ×1,5 |
| Water | CP maks dan purify | CP maks = 60 + level × 40 + water × 20. Purify = level × 0,2% + water × 0,3% | Purify maks 40% |
| Earth | HP maks dan regen | HP maks = 60 + level × 40 + earth × 10. Regen = earth × 0,01% per giliran | Regen maks 1% per giliran |

## 3. Agility dan urutan jalan

- Agility = 9 + level. Tidak ada tambahan dari wind.
- Yang agility-nya lebih tinggi jalan duluan.
- Kalau agility sama, urutan acak.

## 4. ATK dan DEF

- ATK = level × 5.
- DEF = level × 2.
- Tidak ada elemen yang menambah ATK atau DEF.

## 5. Aliran (pengganti talent)

Aliran berbentuk pohon, seperti talent di game. Tiap benua punya aliran sendiri.

**Bentuk pohon**
- Jumlah node: 5 atau 6.
- Bentuk per layer boleh beda, misalnya 1-1-2-1, 1-2-2, atau 2-1-2. Contoh 2-1-1 hanya 4 node, jadi harus ditambah 1 node (misalnya 2-1-2 atau 2-2-1).
- Tiap node punya level 1 sampai 10. Naik level pakai TP.
- Node bisa passive atau aktif. Aktif punya cooldown dan batas sekali per battle sesuai aturan efek.

**Node kunci dan buka cabang**
- Node kunci adalah node pertama di tiap cabang.
- Saat node kunci mencapai Lv 5, node lain di cabangnya terbuka dan bisa dinaikkan.

**Slot aliran**
- **Extreme (Lv 40):** pilih satu cabang utama dan satu node di dalamnya.
- **Secret 1 (Lv 50):** pilih satu node yang terbuka.
- **Secret 2 (Lv 60):** pilih satu node yang terbuka, boleh dari cabang lain.

**Batas**
- Efek aliran tidak boleh menambah stat elemen (dodge, crit, purify, agility, HP, CP, regen, fire).
- Efek aktif mengikuti batas per efek di bagian 8.

## 6. Bloodline (pengganti senjutsu)

- Satu bloodline per karakter.
- Memberi satu mekanik unik dengan batas cooldown dan batas sekali per battle.
- Tidak menambah stat elemen.
- Level pembukaan: masih perlu diputuskan.

## 7. Equipment

- Hanya stat tetap (HP, CP, ATK flat).
- Tidak ada poin elemen dari item.
- Efek item dibagi dua: untuk raid (persen) dan PvP (raw).

## 8. Efek tempur

### Kontrol
- **Stun:** tidak bisa jalan selama durasi.
- **Silence:** tidak bisa pakai skill, basic attack masih bisa.
- **Sleep:** tidak bisa jalan, lepas kalau diserang sebelum giliran habis.
- **Freeze:** tidak bisa jalan selama durasi. Damage yang diterima target dikurangi sekian persen.
- **Chaos:** aksi acak.

### Damage over time (DOT)
- **PvP:** damage raw per giliran, sebanyak jumlah giliran tertentu.
- **PvE:** damage persen max HP boss per giliran, sebanyak jumlah giliran tertentu.
- Efek berbeda bisa ditumpuk (burn, burning, poison, cursed, dan lainnya).
- Efek dengan nama sama tidak menumpuk. Yang dipakai adalah yang terbaru.
- Purify bisa menghapus DOT.

### Burst
- Damage sekali langsung.
- **PvP:** raw. **PvE:** persen.
- Kena dodge, dengan aturan skill (dodge dikurangi 50%).
- Di raid, perlu penanda basis: persen dari max HP atau current HP.

### Debuff
- **Weaken:** damage yang dikeluarkan target turun sekian persen. Maks -30%.
- **Expose:** damage yang diterima target naik sekian persen. Maks +30%.
- **Hinder:** dodge dan purify target turun sekian persen. Maks -20% dodge dan -50% purify (untuk menutup purify boss PvE yang 30 sampai 50%).
- Semua debuff ini memakai persen di PvP dan PvE. Durasi default 2 giliran.
- Efek dengan nama sama tidak menumpuk, yang terbaru dipakai.

### Disperse (hapus buff)
- **Jutsu:** menghapus semua buff target. Chance-nya diatur per jutsu.
  - Jutsu 100%: langsung, dengan cooldown panjang, misalnya 6 giliran.
  - Jutsu chance: peluangnya diatur per jutsu, cooldown lebih pendek.
- **Weapon:** peluang 20% saat serangan kena.
- Boss PvE bisa kena disperse. Nilai per boss akan diatur nanti.

### Buff
- **Power:** attack % dan damage % naik.
- **Guard:** damage yang diterima turun, persen atau raw.
- **Haste:** cooldown skill turun.
- **Focus:** dodge, crit, dan accuracy naik.
- **Swift (agility):** agility naik +10, durasi 2 giliran, tidak bisa ditumpuk. Urutan jalan dicek ulang setiap giliran.
- **Cleanse (purify):** purify naik +15%, durasi 2 giliran. Total purify maksimal 50%.

### Heal dan utility
- **Heal HP (instan):** PvP raw = level × 8. PvE maks 10% max HP per pemakaian.
- **Heal CP (instan):** PvP raw = level × 4. PvE maks 5% max CP per pemakaian.
- **HoT:** heal per giliran, aturannya sama dengan DOT (PvP raw, PvE persen, sejumlah giliran). Efek sama tidak menumpuk.
- Heal tidak bisa melebihi max HP atau max CP.
- **Purify (instan):** hapus semua debuff sekali pakai.
- **Cleanse (buff):** peluang purify naik sementara (lihat bagian buff).

## 9. Batas umum

- Batas stat dasar dan buff ditetapkan per efek.
- Angka bisa diubah setelah tes battle.
