'use strict';

const path = require('path');
const fs = require('fs');

// Data item Ninja Legacy. ID berawalan nl_ dan tidak bentrok dengan data lama.
const DIR = path.join(__dirname, 'ninja-legacy');

function load(file) {
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8');
  return new Map(JSON.parse(raw).map((item) => [item.id, item]));
}

const weapons    = load('weapon.json');
const backItems  = load('back_item.json');
const accessories = load('accessory.json');

function getWeapon(id)    { return (id && weapons.get(id))     || null; }
function getBackItem(id)  { return (id && backItems.get(id))   || null; }
function getAccessory(id) { return (id && accessories.get(id)) || null; }

module.exports = { getWeapon, getBackItem, getAccessory };
