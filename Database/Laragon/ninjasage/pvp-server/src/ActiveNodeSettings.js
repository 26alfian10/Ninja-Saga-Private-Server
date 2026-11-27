'use strict';

const db = require('./db');
const NLA = require('./battle/NinjaLegacyActive');

/**
 * Player memilih satu node aktif per pohon (Fighting Style dan Bloodline).
 * Payload: { node_id: 'iron_mountain_roar' }
 * Node harus milik pohon yang dimiliki karakter.
 */
async function setActiveNode(socket, data) {
  const nodeId = data && data.node_id;
  const char = socket.character;
  const node = NLA.ACTIVE[nodeId];

  const fail = (reason) => socket.emit('Character.activeNode', { ok: false, error: reason });

  if (!node) return fail('Unknown node');
  if (node.tree === 'fs' && node.style !== char.fighting_style) return fail('Node bukan milik Fighting Style kamu');
  if (node.tree === 'bl' && node.bloodline !== char.senjutsu_type) return fail('Node bukan milik Bloodline kamu');

  const column = node.tree === 'fs' ? 'active_fs_node' : 'active_bl_node';
  try {
    await db.query(`UPDATE characters SET ${column} = ? WHERE id = ?`, [nodeId, char.id]);
    char[column] = nodeId;
    socket.emit('Character.activeNode', { ok: true, tree: node.tree, node_id: nodeId });
  } catch (err) {
    console.error('[PVP] setActiveNode error:', err.message);
    fail('Server error');
  }
}

module.exports = { setActiveNode };
