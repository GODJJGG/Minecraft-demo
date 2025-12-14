import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js';
import { state, setBlock, toKey, getBlock } from './state.js';
import { WORLD_HALF, NOISE_SCALE, BASE_HEIGHT, HEIGHT_VARIATION, MAX_BUILD_HEIGHT } from './config.js';

export function generateTerrain() {
  const noise = new ImprovedNoise();
  const seed = Math.random() * 100;
  
  for (let x = -WORLD_HALF; x < WORLD_HALF; x++) {
    for (let z = -WORLD_HALF; z < WORLD_HALF; z++) {
      setBlock(x, 0, z, 'bedrock');
      const n = noise.noise(x / NOISE_SCALE, z / NOISE_SCALE, seed);
      const height = Math.floor(BASE_HEIGHT + n * HEIGHT_VARIATION);
      
      for (let y = 1; y <= height; y++) {
        let type = 'stone';
        if (y === height) type = 'grass';
        else if (y > height - 3) type = 'dirt';
        setBlock(x, y, z, type);
      }

      if (x > -WORLD_HALF + 2 && x < WORLD_HALF - 2 && z > -WORLD_HALF + 2 && z < WORLD_HALF - 2) {
        const r = Math.random();
        if (r < 0.015) generateTree(x, height + 1, z);
        else if (r < 0.03) setBlock(x, height + 1, z, 'flower');
        else if (r < 0.04) setBlock(x, height + 1, z, 'yellowFlower');
        else if (r < 0.042) generateHouse(x, height + 1, z);
      }
    }
  }
}

function generateTree(x, y, z) {
  const h = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < h; i++) setBlock(x, y + i, z, 'wood');
  for (let lx = x - 2; lx <= x + 2; lx++) {
    for (let ly = y + h - 2; ly <= y + h + 1; ly++) {
      for (let lz = z - 2; lz <= z + 2; lz++) {
        if (lx === x && lz === z && ly < y + h) continue;
        if (Math.abs(lx - x) + Math.abs(ly - (y + h - 1)) + Math.abs(lz - z) <= 3) {
           if (!state.blockMap.has(toKey(lx, ly, lz))) setBlock(lx, ly, lz, 'leaves');
        }
      }
    }
  }
}

function generateHouse(x, y, z) {
  for (let dx = 0; dx < 5; dx++) {
    for (let dz = 0; dz < 5; dz++) {
      for (let dy = 0; dy < 4; dy++) {
        const bx = x + dx;
        const by = y + dy;
        const bz = z + dz;
        if (dy === 0 || dy === 3 || dx === 0 || dx === 4 || dz === 0 || dz === 4) {
          if (!(dx === 2 && dz === 0 && dy < 2)) { 
             setBlock(bx, by, bz, 'brick');
          }
        }
      }
    }
  }
  setBlock(x + 2, y + 1, z + 2, 'plank');
}

export function getTerrainHeight(x, z) {
  for (let y = MAX_BUILD_HEIGHT; y >= 0; y--) {
    if (state.blockMap.has(toKey(x, y, z))) return y;
  }
  return 0;
}
