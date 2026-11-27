'use strict';

/**
 * Efek item Ninja Legacy (weapon) untuk battle.
 *
 * ID efek kita diterjemahkan ke nama efek yang sudah dikenal Battle.js.
 * Efek yang namanya bentrok dengan engine lama memakai awalan nl_.
 * Efek stat pasif (accuracy, atk) tidak masuk sini; sudah dihitung di buildStats.
 */

const NL = require('../data/ninjaLegacyItems');

// Regen dasar saat serangan weapon kena (persen max HP attacker)
const WEAPON_HIT_HEAL_PCT = 5;

const ENGINE_NAME = {
  stun: 'stun', sleep: 'sleep', chaos: 'chaos', burn: 'burn',
  disperse: 'disperse', purify: 'purify',
  heal_hp: 'heal', hot: 'heal',
  heal_cp: 'nl_heal_cp', burst: 'nl_burst',
  freeze: 'nl_freeze', silence: 'nl_silence',
  weaken: 'nl_weaken', expose: 'nl_expose', hinder: 'nl_hinder',
  slow: 'nl_slow', power: 'nl_power', guard: 'nl_guard',
  haste: 'nl_haste', focus: 'nl_focus',
};

// Efek yang memang instan (dijalankan sekali, tidak disimpan sebagai buff)
const INSTANT = new Set(['nl_burst', 'nl_heal_cp', 'purify', 'disperse', 'heal_instant']);
// Durasi untuk buff pasif weapon yang tidak punya durasi (berlaku sepanjang battle)
const PASSIVE_DURATION = 999;

function toEngineEffect(e) {
  const name = ENGINE_NAME[e.id];
  if (!name) return null;
  let duration = e.duration;
  if (duration === 0 && !INSTANT.has(name) && name !== 'heal') duration = PASSIVE_DURATION;
  return {
    effect:      name,
    effect_name: e.effect_name,
    type:        e.type,
    target:      e.target,
    duration,
    amount:      e.amount,
    calc_type:   e.calc_type,
    chance:      e.chance,
    no_disperse: false,
    passive:     false,
  };
}

/** Efek weapon yang siap dipakai _applyEffectList saat serangan kena. */
function weaponEffectsFor(char) {
  const w = NL.getWeapon(char && char.equipment_weapon);
  if (!w) return [];
  return (w.effects || []).map(toEngineEffect).filter(Boolean);
}

/** Cooldown skill dikurangi oleh nl_haste (persen). */
function applyHaste(participant, cooldown) {
  if (cooldown <= 0) return cooldown;
  const b = (participant.buffs || []).find(x => x.effect === 'nl_haste' && x.duration > 0);
  if (!b) return cooldown;
  return Math.max(0, cooldown - Math.floor(cooldown * b.amount / 100));
}

/** Agility dikurangi nl_slow (raw). Dipakai untuk urutan jalan. */
function effectiveAgility(participant) {
  const base = participant.stats.agility;
  const slow = (participant.buffs || [])
    .filter(x => x.effect === 'nl_slow' && x.duration > 0)
    .reduce((sum, x) => sum + (Number(x.amount) || 0), 0);
  const up = (participant.buffs || [])
    .filter(x => x.effect === 'nl_agility_up' && x.duration > 0)
    .reduce((sum, x) => sum + (Number(x.amount) || 0), 0);
  return Math.max(0, base + up - slow);
}

module.exports = { toEngineEffect, weaponEffectsFor, applyHaste, effectiveAgility, ENGINE_NAME, WEAPON_HIT_HEAL_PCT };
