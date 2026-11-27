'use strict';

/**
 * Skill aktif Fighting Style dan Bloodline (Ninja Legacy).
 * Tiap pohon punya dua node aktif. Player memilih satu node per pohon.
 * Damage dalam persen ATK. CP dan cooldown mengikuti data di docs.
 */

// Helper efek dalam format yang dibaca _applyEffectList
const e = (effect, effect_name, type, target, duration, amount, calc_type, chance = 100) =>
  ({ effect, effect_name, type, target, duration, amount, calc_type, chance, no_disperse: false, passive: false });

const ACTIVE = {
  // ── Fighting Style ──
  iron_mountain_roar: { tree: 'fs', style: 'iron',    name: 'Mountain Roar', pct: 110, cp: 30, cooldown: 5,
    effects: [e('nl_weaken', 'Weaken', 'Debuff', 'enemy', 2, 10, 'percent')] },
  iron_heavy_pounce:  { tree: 'fs', style: 'iron',    name: 'Heavy Pounce',  pct: 165, cp: 50, cooldown: 7, effects: [] },
  crimson_rage:       { tree: 'fs', style: 'crimson', name: 'Crimson Rage',  pct: 170, cp: 35, cooldown: 6,
    effects: [e('nl_agility_up', 'Agility', 'Buff', 'self', 2, 8, 'raw')] },
  crimson_blood_ritual: { tree: 'fs', style: 'crimson', name: 'Blood Ritual', pct: 100, cp: 30, cooldown: 7,
    effects: [e('nl_dodge_up', 'Dodge', 'Buff', 'self', 2, 10, 'percent')] },
  hawk_lightning_dive: { tree: 'fs', style: 'hawk',   name: 'Lightning Dive', pct: 130, cp: 30, cooldown: 5,
    effects: [e('nl_agility_up', 'Agility', 'Buff', 'self', 2, 8, 'raw')] },
  hawk_storm_talon:   { tree: 'fs', style: 'hawk',    name: 'Storm Talon',   pct: 150, cp: 40, cooldown: 6, extraCrit: 10, effects: [] },
  frost_frozen_lash:  { tree: 'fs', style: 'frost',   name: 'Frozen Lash',   pct: 140, cp: 30, cooldown: 5,
    effects: [e('nl_freeze', 'Freeze', 'Debuff', 'enemy', 1, 0, 'none', 50)] },
  frost_serpent_glide: { tree: 'fs', style: 'frost',  name: 'Serpent Glide', pct: 100, cp: 25, cooldown: 7,
    effects: [e('nl_dodge_up', 'Dodge', 'Buff', 'self', 2, 10, 'percent')] },
  titan_earth_shield: { tree: 'fs', style: 'titan',   name: 'Earth Shield',  pct: 60,  cp: 40, cooldown: 7,
    effects: [e('nl_guard', 'Guard', 'Buff', 'self', 1, 30, 'percent')] },
  titan_quake_step:   { tree: 'fs', style: 'titan',   name: 'Quake Step',    pct: 150, cp: 40, cooldown: 6, effects: [] },
  shadow_panther_pounce: { tree: 'fs', style: 'shadow', name: 'Panther Pounce', pct: 150, cp: 35, cooldown: 6,
    effects: [e('disperse', 'Disperse', 'Debuff', 'enemy', 0, 0, 'none', 50)] },
  shadow_dark_dash:   { tree: 'fs', style: 'shadow',  name: 'Dark Dash',     pct: 120, cp: 25, cooldown: 5,
    effects: [e('nl_agility_up', 'Agility', 'Buff', 'self', 2, 10, 'raw')] },

  // ── Bloodline ──
  dragon_roar:        { tree: 'bl', bloodline: 'dragon',  name: 'Dragon Roar',   pct: 120, cp: 35, cooldown: 6,
    effects: [e('nl_weaken', 'Weaken', 'Debuff', 'enemy', 2, 10, 'percent')] },
  dragon_inferno_coil: { tree: 'bl', bloodline: 'dragon', name: 'Inferno Coil',  pct: 140, cp: 45, cooldown: 7,
    effects: [e('burn', 'Burn', 'Debuff', 'enemy', 3, 3, 'percent')] },
  phoenix_solar_burst: { tree: 'bl', bloodline: 'phoenix', name: 'Solar Burst',  pct: 140, cp: 40, cooldown: 6,
    effects: [e('purify', 'Purify', 'Buff', 'self', 0, 0, 'none')] },
  phoenix_wing:       { tree: 'bl', bloodline: 'phoenix', name: 'Phoenix Wing',  pct: 100, cp: 30, cooldown: 6,
    effects: [e('nl_dodge_up', 'Dodge', 'Buff', 'self', 2, 10, 'percent')] },
  kitsune_nine_tails_tease: { tree: 'bl', bloodline: 'kitsune', name: 'Nine Tails Tease', pct: 120, cp: 35, cooldown: 6,
    effects: [e('disperse', 'Disperse', 'Debuff', 'enemy', 0, 0, 'none', 100),
              e('nl_slow', 'Slow', 'Debuff', 'enemy', 2, 8, 'raw')] },
  kitsune_charm:      { tree: 'bl', bloodline: 'kitsune', name: 'Kitsune Charm', pct: 150, cp: 40, cooldown: 6,
    effects: [e('nl_freeze', 'Freeze', 'Debuff', 'enemy', 1, 0, 'none', 60)] },
};

// Node aktif per pohon, urut sesuai data (node pertama = default)
const STYLE_NODES = {
  iron: ['iron_mountain_roar', 'iron_heavy_pounce'],
  crimson: ['crimson_rage', 'crimson_blood_ritual'],
  hawk: ['hawk_lightning_dive', 'hawk_storm_talon'],
  frost: ['frost_frozen_lash', 'frost_serpent_glide'],
  titan: ['titan_earth_shield', 'titan_quake_step'],
  shadow: ['shadow_panther_pounce', 'shadow_dark_dash'],
};
const BLOODLINE_NODES = {
  dragon: ['dragon_roar', 'dragon_inferno_coil'],
  phoenix: ['phoenix_solar_burst', 'phoenix_wing'],
  kitsune: ['kitsune_nine_tails_tease', 'kitsune_charm'],
};

/** Node aktif yang dipilih player untuk pohon tertentu (default: node pertama). */
function chosenNode(char, tree) {
  if (tree === 'fs') {
    const list = STYLE_NODES[char.fighting_style] || [];
    const pick = char.active_fs_node;
    return list.includes(pick) ? pick : (list[0] || null);
  }
  const list = BLOODLINE_NODES[char.senjutsu_type] || [];
  const pick = char.active_bl_node;
  return list.includes(pick) ? pick : (list[0] || null);
}

/** Node yang boleh dipakai karakter ini (satu per pohon). */
function allowedNodes(char) {
  return [chosenNode(char, 'fs'), chosenNode(char, 'bl')].filter(Boolean);
}

module.exports = { ACTIVE, allowedNodes, chosenNode };
