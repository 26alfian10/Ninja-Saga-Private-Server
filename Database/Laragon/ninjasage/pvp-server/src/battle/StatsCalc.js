'use strict';

const SkillData = require('../SkillData');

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
const DODGE_CAP   = 30;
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
  const finalMaxHp = Math.round(maxHp * (1 + s.maxHpPct / 100));
  const finalMaxCp = Math.round(maxCp * (1 + s.maxCpPct / 100));

  return {
    maxHp:    finalMaxHp,
    maxCp:    finalMaxCp,
    hp:       finalMaxHp,
    cp:       finalMaxCp,
    agility:  agility + s.agility,
    critPct:  Math.min(CRIT_CAP, critPct + s.critPct),
    dodgePct: Math.min(DODGE_CAP, dodgePct + s.dodgePct),
    purifyPct: Math.min(PURIFY_CAP, purifyPct + s.purifyPct),
    regenPct:  Math.min(REGEN_CAP, regenPct + s.regenPct),
    fireMult,
    atk:      Math.floor(atk * (1 + s.atkPct / 100)),
    def,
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
  ]);
  const DODGE_DOWN = new Set([
    'darkness', 'blind', 'pet_blind', 'slow', 'muddy',
    'embrace', 'dark_curse',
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

  return Math.max(0, Math.min(95, dodge));
}

/**
 * Calculate weapon-attack damage.
 * Returns { damage, crit, dodged }.
 */
function calcWeaponDamage(attackerStats, defenderStats) {
  // Check dodge first (factoring in active buff/debuff modifiers)
  if (Math.random() * 100 < calcEffectiveDodge(defenderStats, attackerStats)) {
    return { damage: 0, crit: false, dodged: true };
  }

  // Base damage with ±20% variance
  const variance = 0.8 + Math.random() * 0.4;
  let damage = Math.floor(attackerStats.atk * variance);

  // Defense reduction (diminishing returns)
  const defReduction = Math.floor(defenderStats.def * 0.5);
  damage = Math.max(1, damage - defReduction);

  // Fire = attack %
  damage = Math.floor(damage * attackerStats.fireMult);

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
  ]);
  const DAMAGE_DOWN_EFFECTS = new Set([
    'protection', 'defense_up', 'turtle', 'absorb_damage',
    'plus_protection', 'tolerance',
  ]);
  const WEAKEN_EFFECTS = new Set(['weaken', 'conduction', 'vulnerable', 'infection']);
  // Debuffs applied to the attacker that reduce their outgoing damage
  const ATTACKER_DEBUFF_DOWN = new Set([
    'numb', 'disorient', 'dark_curse', 'embrace', 'holdback', 'ecstasy',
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

  return Math.max(1, Math.floor(damage * Math.max(0, multiplier)));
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
  calcSkillDamage,
  skillCpCost,
  getSkillCooldown,
  chargeAmount,
  applyDamageModifiers,
};
