# Bloodline Ninja Legacy (pengganti senjutsu)

- Dibuka di level 80. Satu bloodline per karakter, pilihan ada 3: Dragon, Phoenix, Kitsune.
- Setiap bloodline berbentuk pohon 7 node, layer 1-2-2-2.
- Node kunci = node pertama. Saat node kunci Lv 5, node lain di pohonnya terbuka.
- Node passive: fixed atau chance. Node aktif: punya CP, cooldown, dan damage (% ATK) atau efek.
- Efek sekali per battle ditandai "sekali per battle", bukan cooldown.
- Bloodline tidak menambah stat elemen.

---

## 1. Dragon (Naga): bertahan dengan api

| Node | Tipe | Efek |
|---|---|---|
| Dragon Scale (akar kunci) | Passive, fixed | Damage diterima turun 2% di Lv 1, naik 0,25% per level, maksimal 5% |
| Ember Breath (cabang kiri) | Passive, chance | 15% peluang serangan biasa memberi Burn 3% selama 2 giliran |
| Wyrm Hide (cabang kanan) | Passive, fixed | Max HP naik 3% |
| Dragon Roar (lanjutan kiri) | Aktif | CP 35, cooldown 6 giliran. Damage 120% ATK, target Weaken 10% selama 2 giliran |
| Inferno Coil (lanjutan kanan) | Aktif | CP 45, cooldown 7 giliran. Damage 140% ATK, target Burn 3% selama 3 giliran |
| Ancient Scale (lanjutan) | Passive, chance | 20% peluang saat kena, damage yang diterima turun 15% |
| Dragon Heart (ujung) | Passive, fixed | Regen HP 0,3% per giliran |

---

## 2. Phoenix (Phoenix): bangkit dan pulih

| Node | Tipe | Efek |
|---|---|---|
| Ashen Core (akar kunci) | Passive, fixed | Regen HP 0,2% per giliran di Lv 1, naik 0,02% per level, maksimal 0,4% |
| Ember Wing (cabang kiri) | Passive, fixed | Dodge naik 3% |
| Flame Feather (cabang kanan) | Passive, chance | 20% peluang serangan biasa memberi Burn 2% selama 2 giliran |
| Rebirth (lanjutan kiri) | Passive, sekali per battle | Saat HP habis, bangkit dengan 20% max HP. Setelahnya max HP turun 30% |
| Solar Burst (lanjutan kanan) | Aktif | CP 40, cooldown 6 giliran. Damage 140% ATK, hapus semua debuff sendiri |
| Phoenix Wing (ujung kiri) | Aktif | CP 30, cooldown 6 giliran. Damage 100% ATK, dodge +10% selama 2 giliran |
| Eternal Flame (ujung kanan) | Passive, fixed | ATK naik 1% |

---

## 3. Kitsune (Rubah): licik dan balik menyerang

| Node | Tipe | Efek |
|---|---|---|
| Fox Wit (akar kunci) | Passive, fixed | Purify naik 2% di Lv 1, naik 0,2% per level, maksimal 4% |
| Fox Mirror (cabang kiri) | Passive, chance | 25% peluang saat kena, serangan balik 60% ATK |
| Illusion Tail (cabang kanan) | Passive, fixed | Dodge naik 2% |
| Nine Tails Tease (lanjutan kiri) | Aktif | CP 35, cooldown 6 giliran. Damage 120% ATK, hapus semua buff lawan, agility lawan turun 8 selama 2 giliran |
| Kitsune Charm (lanjutan kanan) | Aktif | CP 40, cooldown 6 giliran. Damage 150% ATK, 60% peluang Freeze 1 giliran |
| Trickster Step (ujung kiri) | Passive, chance | 15% peluang menghindar serangan biasa lawan |
| Foxfire Trap (ujung kanan) | Passive, chance | 20% peluang serangan biasa memberi Weaken 5% selama 2 giliran |

---

## Catatan implementasi (belum dikerjakan)
- Rebirth: sekali per battle, dicek saat HP mencapai 0.
- Fox Mirror: serangan balik dihitung setelah kena damage.
- Trickster Step: menghindar tambahan di luar dodge biasa.
- Solar Burst: hapus semua debuff sendiri.
