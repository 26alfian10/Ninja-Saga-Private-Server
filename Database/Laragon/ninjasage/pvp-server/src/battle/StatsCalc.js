'use strict';

const SkillData = require('../SkillData');
const NL = require('../data/ninjaLegacyItems');

/**
 * Server-side stat calculator.
 * Mirrors the formulas in the client's StatManager.as / EffectsManager.as.
 *
 * Standard ruleset (1 element = 1 role, 1 point per level):
 *
 *   agility      = 9 + level                       (level only, no wind)
 *   dodge%       = min(30, 5 + wind      * 0.4)    wind      → dodge
 *   attack mult  = min(1.25, 1 + fire    * 0.0025) fire      → attack %
 *   critical%    = min(30, 5 + lightning * 0.3)    lightning → critical chance
 *   purify%      = min(40, level * 0.2 + water * 0.3)  water + level → purify chance
 *   maxHP        = 60 + level * 40 + earth * 10    earth     → max HP
 *   maxCP        = 60 + level * 40 + water * 20    water     → max CP
 *   regen%       = min(1, earth * 0.01)            earth     → HP/CP regen per turn (% of max)
 *
 * Points: 1 per level, total points (wind+fire+lightning+water+earth) <= level.
 * ATK / DEF stay level-based only, so no element adds to them.
 */
const DODGE_CAP   = 75;
const CRIT_CAP    = 30;
const PURIFY_CAP  = 40;
const REGEN_CAP   = 1;
const FIRE_MULT_CAP = 1.25;

// Node aliran dihitung di level 10 (asumsi, sama dengan default dashboard).
// Node bloodline memakai level karakter.
const STYLE_NODE_LV = 10;

/**
 * Passive aliran (fighting_style) dan bloodline (senjutsu_type).
 * Angka sama dengan dashboard simulasi. Hanya passive; skill aktif dan
 * chance effect dipasang di Battle.js.
 */
function styleBonuses(char, lvl) {
  const s = {
    maxHpPct: 0, maxCpPct: 0, atkPct: 0, agility: 0,
    dodgePct: 0, critPct: 0, critDmgPct: 0,
    dmgTakenPct: 0, regenPct: 0, purifyPct: 0,
  };
  const capped = (base, per, cap, lv) => Math.min(cap, base + per * (lv - 1));

  switch (char.fighting_style) {
    case 'iron':
      s.dmgTakenPct += capped(2, 0.25, 5, STYLE_NODE_LV); // Tiger Hide
      s.maxHpPct    += 3;                                 // Iron Ridge
      break;
    case 'crimson':
      s.atkPct     += capped(3, 0.5, 6, STYLE_NODE_LV);   // Demon Blood
      s.regenPct   += capped(0.5, 0.05, 1, STYLE_NODE_LV); // Ember Eyes
      s.critDmgPct += 5;                                  // Last Stand
      break;
    case 'hawk':
      s.dodgePct += capped(2, 0.2, 4, STYLE_NODE_LV);     // Hawk Eye
      s.agility  += 3;                                    // Sky Guard
      break;
    case 'frost':
      s.purifyPct += capped(3, 0.3, 6, STYLE_NODE_LV);    // Frost Blood
      s.maxCpPct  += 3;                                   // Permafrost
      break;
    case 'titan':
      s.dmgTakenPct += capped(3, 0.3, 6, STYLE_NODE_LV);  // Titan Core
      s.atkPct      += 5;                                 // Titan Vigor
      break;
    case 'shadow':
      s.dodgePct += capped(2, 0.2, 6, STYLE_NODE_LV);     // Shadow Veil
      s.critPct  += 3;                                    // Shadow Step
      break;
  }

  switch (char.senjutsu_type) {
    case 'dragon':
      s.dmgTakenPct += capped(2, 0.25, 5, lvl);           // Dragon Scale
      s.maxHpPct    += 3;                                 // Wyrm Hide
      s.regenPct    += 0.3;                               // Dragon Heart
      break;
    case 'phoenix':
      s.regenPct += capped(0.2, 0.02, 0.4, lvl);          // Ashen Core
      s.dodgePct += 3;                                    // Ember Wing
      s.atkPct   += 1;                                    // Eternal Flame
      break;
    case 'kitsune':
      s.purifyPct += capped(2, 0.2, 4, lvl);              // Fox Wit
      s.dodgePct  += 2;                                   // Illusion Tail
      break;
  }

  return s;
}


/**
 * Bonus stat dari item Ninja Legacy. Hanya efek stat pasif yang dihitung di sini.
 * Efek control, DOT, dan burst dipasang di Battle.js.
 */
function itemStatBonuses(item, acc) {
  if (!item) return acc;
  if (item.damage_raw) acc.weaponDamageRaw = (acc.weaponDamageRaw || 0) + item.damage_raw;
  for (const e of item.effects || []) {
    const v = Number(e.amount) || 0;
    switch (e.id) {
      case 'accuracy':  acc.accuracyPct += v; break;
      case 'crit':      acc.critPct     += v; break;
      case 'dodge':     acc.dodgePct    += v; break;
      case 'atk':       if (e.calc_type === 'raw') acc.atkRaw += v; else acc.atkPct += v; break;
      case 'def':       if (e.calc_type === 'raw') acc.defRaw += v; else acc.defPct += v; break;
      case 'max_hp':    acc.maxHpPct += v; break;
      case 'max_cp':    acc.maxCpPct += v; break;
      case 'hp_raw':    acc.maxHpRaw += v; break;
      case 'cp_raw':    acc.maxCpRaw += v; break;
      case 'purify':    acc.purifyPct += v; break;
      case 'agility':   acc.agility   += v; break;
      case 'regen':     acc.regenPct  += v; break;
      case 'damage_raw': acc.atkRaw   += v; break;
      default: break;
    }
  }
  return acc;
}

function equipmentBonuses(char) {
  const acc = {
    accuracyPct: 0, critPct: 0, dodgePct: 0, atkPct: 0, atkRaw: 0,
    defPct: 0, defRaw: 0, maxHpPct: 0, maxCpPct: 0, maxHpRaw: 0, maxCpRaw: 0,
    purifyPct: 0, agility: 0, regenPct: 0, weaponDamageRaw: 0,
  };
  itemStatBonuses(NL.getWeapon(char.equipment_weapon), acc);
  itemStatBonuses(NL.getBackItem(char.equipment_back), acc);
  itemStatBonuses(NL.getAccessory(char.equipment_accessory), acc);
  return acc;
}

function buildStats(char) {
  const lvl        = parseInt(char.level,           10) || 1;
  const earth      = parseInt(char.point_earth,     10) || 0;
  const water      = parseInt(char.point_water,     10) || 0;
  const wind       = parseInt(char.point_wind,      10) || 0;
  const lightning  = parseInt(char.point_lightning, 10) || 0;
  const fire       = parseInt(char.point_fire,      10) || 0;

  const maxHp    = 60 + lvl * 40 + earth * 10;
  const maxCp    = 60 + lvl * 40 + water * 20;
  const agility  = 9 + lvl;
  const dodgePct = parseFloat(Math.min(DODGE_CAP, 5 + wind * 0.4).toFixed(2));
  const critPct  = parseFloat(Math.min(CRIT_CAP, 5 + lightning * 0.3).toFixed(2));
  const purifyPct = parseFloat(Math.min(PURIFY_CAP, lvl * 0.2 + water * 0.3).toFixed(2));
  const regenPct = parseFloat(Math.min(REGEN_CAP, earth * 0.01).toFixed(2));
  const fireMult = parseFloat(Math.min(FIRE_MULT_CAP, 1 + fire * 0.0025).toFixed(4));

  const atk = Math.floor(lvl * 5);
  const def = Math.floor(lvl * 2);

  const s = styleBonuses(char, lvl);
  const e = equipmentBonuses(char);
  const finalMaxHp = Math.round((maxHp + e.maxHpRaw) * (1 + (s.maxHpPct + e.maxHpPct) / 100));
  const finalMaxCp = Math.round((maxCp + e.maxCpRaw) * (1 + (s.maxCpPct + e.maxCpPct) / 100));

  return {
    maxHp:    finalMaxHp,
    maxCp:    finalMaxCp,
    hp:       finalMaxHp,
    cp:       finalMaxCp,
    agility:  agility + s.agility + e.agility,
    critPct:  Math.min(CRIT_CAP, critPct + s.critPct + e.critPct),
    dodgePct: Math.min(DODGE_CAP, dodgePct + s.dodgePct + e.dodgePct),
    purifyPct: Math.min(PURIFY_CAP, purifyPct + s.purifyPct + e.purifyPct),
    regenPct:  Math.min(REGEN_CAP, regenPct + s.regenPct + e.regenPct),
    fireMult,
    atk:      Math.floor((atk + e.atkRaw) * (1 + (s.atkPct + e.atkPct) / 100)),
    def:      Math.floor((def + e.defRaw) * (1 + e.defPct / 100)),
    accuracyPct: e.accuracyPct,
    weaponDamageRaw: e.weaponDamageRaw,
    // Passive yang belum dipasang di Battle.js (Tiger Hide, Last Stand, dan lainnya)
    critDmgPct:  s.critDmgPct,
    dmgTakenPct: s.dmgTakenPct,
    // Raw points kept for reference / UI
    fire,
    lightning,
    wind,
    earth,
    water,
  };
}

/**
 * Compute effective dodge% for a defender, factoring in active buff/debuff modifiers.
 *   - Dodge-increasing buffs on the defender add to dodge%.
 *   - Dodge-decreasing debuffs on the defender subtract from dodge%.
 *   - Accuracy-decreasing debuffs on the attacker effectively increase dodge%.
 * Capped at [0, 95] so a hit is always possible.
 */
function calcEffectiveDodge(defenderStats, attackerStats) {
  let dodge = defenderStats.dodgePct;

  const DODGE_UP = new Set([
    'reflexes', 'flexible', 'energize', 'pet_energize',
    'evade', 'overwhelm', 'meditation', 'peace', 'invincible',
    'nl_focus', 'nl_dodge_up',
  ]);
  const DODGE_DOWN = new Set([
    'darkness', 'blind', 'pet_blind', 'slow', 'muddy',
    'embrace', 'dark_curse', 'nl_hinder',
  ]);
  // These debuffs on the attacker reduce accuracy (= defender dodges more)
  const ACCURACY_DOWN = new Set(['darkness', 'blind', 'pet_blind']);

  for (const b of (defenderStats.activeBuffs || [])) {
    if (b.duration <= 0) continue;
    if (b.type === 'Buff'   && DODGE_UP.has(b.effect)   && b.calc_type === 'percent') dodge += b.amount;
    if (b.type === 'Debuff' && DODGE_DOWN.has(b.effect) && b.calc_type === 'percent') dodge -= b.amount;
  }
  for (const b of (attackerStats.activeBuffs || [])) {
    if (b.duration <= 0) continue;
    if (b.type === 'Debuff' && ACCURACY_DOWN.has(b.effect) && b.calc_type === 'percent') dodge += b.amount;
  }

  // Ninja Legacy accuracy: setiap 1% accuracy attacker mengurangi 1 poin dodge defender
  dodge -= (attackerStats.accuracyPct || 0);

  return Math.max(0, Math.min(95, dodge));
}

/**
 * Calculate weapon-attack damage.
 * Returns { damage, crit, dodged }.
 */
function calcWeaponDamage(attackerStats, defenderStats, weaponDamageRaw = attackerStats.weaponDamageRaw || 0) {
  const baseRaw = Math.max(0, Math.floor(weaponDamageRaw) || 0) + attackerStats.atk;
  return resolveHit(attackerStats, defenderStats, baseRaw, 0);
}

/**
 * Skill aktif Fighting Style / Bloodline: damage = persen dari ATK.
 * extraCrit adalah tambahan crit% untuk serangan ini saja.
 */
function calcActiveDamage(attackerStats, defenderStats, pct, extraCrit = 0) {
  const baseRaw = Math.floor(attackerStats.atk * pct / 100);
  return resolveHit(attackerStats, defenderStats, baseRaw, extraCrit);
}

/**
 * Rumus serangan bersama: dodge, variance, DEF, fire, modifier, dan crit.
 */
function resolveHit(attackerStats, defenderStats, baseRaw, extraCrit = 0) {
  // Check dodge first (factoring in active buff/debuff modifiers)
  if (Math.random() * 100 < calcEffectiveDodge(defenderStats, attackerStats)) {
    return { damage: 0, crit: false, dodged: true };
  }

  // Base damage dengan variance ±20%
  const variance = 0.8 + Math.random() * 0.4;
  let damage = Math.floor(baseRaw * variance);

  // Defense reduction (diminishing returns)
  const defReduction = Math.floor(defenderStats.def * 0.5);
  damage = Math.max(1, damage - defReduction);

  // Fire = attack %
  damage = Math.floor(damage * attackerStats.fireMult);

  // Apply active buff/debuff modifiers
  damage = applyDamageModifiers(damage, attackerStats, defenderStats);

  // Critical hit: fixed ×1.5 (+ critDmgPct, + focus, + extraCrit)
  const focusBuff = (attackerStats.activeBuffs || []).find(b => b.effect === 'nl_focus' && b.duration > 0);
  const critChance = attackerStats.critPct + (focusBuff ? focusBuff.amount : 0) + extraCrit;
  const crit = Math.random() * 100 < critChance;
  if (crit) {
    damage = Math.floor(damage * (1.5 + (attackerStats.critDmgPct || 0) / 100));
  }

  return { damage, crit, dodged: false };
}

/**
 * Calculate skill damage.
 *
 * Uses the actual skill_damage value from skills.bin as the base, then applies
 * elemental multipliers that mirror the client's
 * EffectsManager.increaseFromPassiveEffects_Element_Multiplicative():
 *
 *   - Fire always adds (fire * 0.4)% multiplicatively.
 *   - The skill's type adds the matching element's points as an extra % bonus:
 *       type 1 → wind%, type 2 → fire%, type 3 → lightning%,
 *       type 4 → earth%, type 5 → water%
 *
 * Returns { damage, crit, dodged }.
 */
function calcSkillDamage(attackerStats, defenderStats, skillId) {
  const skill = SkillData.getSkill(skillId);

  // Skills are harder to dodge (50 % of normal dodge chance)
  if (Math.random() * 100 < calcEffectiveDodge(defenderStats, attackerStats) * 0.5) {
    return { damage: 0, crit: false, dodged: true };
  }

  // Base damage: use skill_damage from data; fall back to atk-based estimate
  const base = skill.skill_damage > 0 ? skill.skill_damage : Math.floor(attackerStats.atk * 0.5);

  // Fire = attack % (applies to every skill). Element type no longer adds bonus.
  const elementMult = attackerStats.fireMult;

  // ±15% variance
  const variance = 0.85 + Math.random() * 0.3;
  let damage = Math.floor(base * variance * elementMult);

  // Defense reduction (skills penetrate more than weapon attacks)
  const defReduction = Math.floor(defenderStats.def * 0.3);
  damage = Math.max(1, damage - defReduction);

  // Apply active buff/debuff modifiers
  damage = applyDamageModifiers(damage, attackerStats, defenderStats);

  // Critical hit: fixed ×1.5
  const crit = Math.random() * 100 < attackerStats.critPct;
  if (crit) {
    damage = Math.floor(damage * 1.5);
  }

  return { damage, crit, dodged: false };
}

/**
 * Apply damage-modifying buffs/debuffs stored in attackerStats.activeBuffs
 * and defenderStats.activeBuffs.
 *
 * Both stats objects carry an optional `activeBuffs` array that Battle.js
 * populates from participant.buffs before passing to the calc functions.
 *
 * Damage-increasing attacker buffs: strengthen, power_up, rage, rampage,
 *   solar_might, invincible, unyielding, sage_mode, stealth, lightning_armor,
 *   domain_expansion
 * Damage-reducing defender buffs: protection, defense_up, turtle
 * Damage-increasing defender debuffs (attackers deal more): weaken
 */
function applyDamageModifiers(damage, attackerStats, defenderStats) {
  const DAMAGE_UP_EFFECTS = new Set([
    'strengthen', 'power_up', 'rage', 'rampage', 'solar_might',
    'invincible', 'unyielding', 'sage_mode', 'stealth',
    'lightning_armor', 'domain_expansion', 'pet_strengthen',
    'taijutsu_strengthen', 'senjutsu_strengthen',
    'concentration',    // skill-damage increase buff (40%)
    'attention',        // accuracy/damage buff (30%)
    'nl_power',         // Ninja Legacy: ATK dan damage naik
  ]);
  const DAMAGE_DOWN_EFFECTS = new Set([
    'protection', 'defense_up', 'turtle', 'absorb_damage',
    'plus_protection', 'tolerance',
    'nl_guard',         // Ninja Legacy: damage diterima turun (persen)
  ]);
  const WEAKEN_EFFECTS = new Set(['weaken', 'conduction', 'vulnerable', 'infection', 'nl_expose']);
  // Debuffs applied to the attacker that reduce their outgoing damage
  const ATTACKER_DEBUFF_DOWN = new Set([
    'numb', 'disorient', 'dark_curse', 'embrace', 'holdback', 'ecstasy',
    'nl_weaken',        // Ninja Legacy: damage keluar turun
  ]);

  let multiplier = 1.0;

  // Attacker's damage-up buffs and damage-down debuffs
  for (const b of (attackerStats.activeBuffs || [])) {
    if (b.duration > 0 && b.type === 'Buff' && DAMAGE_UP_EFFECTS.has(b.effect)) {
      if (b.calc_type === 'percent') multiplier += b.amount / 100;
    }
    if (b.duration > 0 && b.type === 'Debuff' && ATTACKER_DEBUFF_DOWN.has(b.effect)) {
      if (b.calc_type === 'percent') multiplier -= b.amount / 100;
    }
    // lock: when HP >= 50% acts as a weaken (damage-down debuff on the attacker)
    if (b.duration > 0 && b.effect === 'lock' && b.type === 'Debuff') {
      if (attackerStats.hp >= attackerStats.maxHp * 0.5 && b.calc_type === 'percent') {
        multiplier -= b.amount / 100;
      }
    }
  }

  // Defender's damage-reduction buffs and amplifying debuffs
  for (const b of (defenderStats.activeBuffs || [])) {
    if (b.duration > 0 && b.type === 'Buff' && DAMAGE_DOWN_EFFECTS.has(b.effect)) {
      if (b.calc_type === 'percent') multiplier -= b.amount / 100;
    }
    if (b.duration > 0 && b.type === 'Debuff' && WEAKEN_EFFECTS.has(b.effect)) {
      if (b.calc_type === 'percent') multiplier += b.amount / 100;
    }
  }

  // Passive Fighting Style / Bloodline: damage yang diterima turun (persen)
  if (defenderStats.dmgTakenPct) multiplier -= defenderStats.dmgTakenPct / 100;

  // Ninja Legacy guard raw: pengurangan damage flat setelah pengali
  let flatGuard = 0;
  for (const b of (defenderStats.activeBuffs || [])) {
    if (b.duration > 0 && b.type === 'Buff' && b.effect === 'nl_guard' && b.calc_type === 'raw') {
      flatGuard += Number(b.amount) || 0;
    }
  }

  return Math.max(1, Math.floor(damage * Math.max(0, multiplier)) - flatGuard);
}

/**
 * Real CP cost for a skill, looked up from skills.bin.
 */
function skillCpCost(skillId) {
  return SkillData.getSkill(skillId).skill_cp_cost;
}

/**
 * Real cooldown (in turns) for a skill, looked up from skills.bin.
 */
function getSkillCooldown(skillId) {
  return SkillData.getSkill(skillId).skill_cooldown;
}

/**
 * CP gained per charge action.
 */
function chargeAmount(attackerStats) {
  return Math.floor(attackerStats.maxCp * 0.2);
}

module.exports = {
  buildStats,
  calcEffectiveDodge,
  calcWeaponDamage,
  calcActiveDamage,
  calcSkillDamage,
  skillCpCost,
  getSkillCooldown,
  chargeAmount,
  applyDamageModifiers,
};
