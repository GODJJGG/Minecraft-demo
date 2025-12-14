export const state = {
  blockMap: new Map(),
  meshes: [],
  health: 10,
  gameTime: 0,
  isFlying: false,
  selectedSlot: 0,
  inventory: ['diamond_axe', 'gold_axe', 'dirt', 'stone', 'wood', 'brick', 'leaves', 'grass', 'torch'],
  inventoryCounts: { dirt: 64, stone: 64, wood: 64, brick: 64, leaves: 64, grass: 64, torch: 64 },
  toolDurability: { diamond_axe: 20, gold_axe: 20 },
  isBackpackOpen: false,
  miningTimer: 0,
  miningTarget: null,
  isMining: false,
  miningProgress: 0,
  lastHitBlock: null,
  moveState: { forward: false, back: false, left: false, right: false, up: false, down: false, jump: false }
};

export function toKey(x, y, z) { return `${x},${y},${z}`; }
export function fromKey(key) { const [x, y, z] = key.split(',').map(Number); return { x, y, z }; }
export function getBlock(x, y, z) { return state.blockMap.get(toKey(x, y, z)); }
export function setBlock(x, y, z, type) { state.blockMap.set(toKey(x, y, z), { type }); }
export function removeBlock(vec) { state.blockMap.delete(toKey(vec.x, vec.y, vec.z)); }
