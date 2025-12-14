import * as THREE from 'three';
import { camera, controls, handGroup, highlight } from './world.js';
import { state, toKey, getBlock, removeBlock, setBlock } from './state.js';
import { rebuildMeshes } from './rendering.js';
import { createParticles } from './particles.js';
import { updateInventoryUI, updateHandVisual, selectSlot, toggleBackpack, updateHealthUI, hideGameOver } from './ui.js';
import { setPlayerVelocity } from './physics.js';
import { MAX_HEALTH } from './config.js';
import { initSounds, startBGM, playBreakSound } from './sounds.js';

let handAnimTimer = 0;
let isSwinging = false;

export function pickBlock() {
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const origin = camera.position.clone();
  let lastEmpty = null;
  for (let t = 0; t <= 6; t += 0.05) {
    const pos = origin.clone().addScaledVector(dir, t);
    const bx = Math.floor(pos.x);
    const by = Math.floor(pos.y);
    const bz = Math.floor(pos.z);
    const key = toKey(bx, by, bz);
    if (state.blockMap.has(key)) return { blockPos: new THREE.Vector3(bx, by, bz), placePos: lastEmpty };
    lastEmpty = new THREE.Vector3(bx, by, bz);
  }
  return null;
}

export function updateHighlight() {
  const hit = pickBlock();
  if (hit && hit.blockPos) {
    highlight.visible = true;
    highlight.position.set(hit.blockPos.x + 0.5, hit.blockPos.y + 0.5, hit.blockPos.z + 0.5);
  } else {
    highlight.visible = false;
  }
}

export function onMouseDown(event) {
  if (!controls.isLocked) return;
  if (state.isBackpackOpen) return;

  if (event.button === 0) {
    swingHand();
    const item = state.inventory[state.selectedSlot];
    
    if (item === 'diamond_axe' || item === 'gold_axe') {
      state.isMining = true;
    } else {
      const hit = pickBlock();
      if (!hit) return;
      
      if (state.inventoryCounts[item] <= 0) return;

      if (hit.placePos) {
        const { x, y, z } = hit.placePos;
        const p = camera.position;
        if (Math.abs(x + 0.5 - p.x) < 0.8 && Math.abs(y + 0.5 - (p.y - 0.8)) < 1.8 && Math.abs(z + 0.5 - p.z) < 0.8) return;

        if (!state.blockMap.has(toKey(x, y, z))) {
          setBlock(x, y, z, item);
          rebuildMeshes();
          state.inventoryCounts[item]--;
          updateInventoryUI();
        }
      }
    }
  }
}

export function onKeyDown(event) {
  if (event.code === 'KeyB') {
    toggleBackpack();
    return;
  }
  if (state.isBackpackOpen) return;

  switch (event.code) {
    case 'KeyW': state.moveState.forward = true; break;
    case 'KeyS': state.moveState.back = true; break;
    case 'KeyA': state.moveState.left = true; break;
    case 'KeyD': state.moveState.right = true; break;
    case 'Space': state.moveState.up = true; state.moveState.jump = true; break;
    case 'ShiftLeft': state.moveState.down = true; break;
    case 'KeyG': 
      state.isFlying = !state.isFlying; 
      setPlayerVelocity(0,0,0);
      document.getElementById('info').innerText = state.isFlying ? "模式: 飞行" : "模式: 行走";
      setTimeout(() => document.getElementById('info').innerText = "WASD 移动 | 空格 跳跃 | G 切换飞行 | 1-9 工具 | B 背包 | 左键 交互", 2000);
      break;
    case 'Digit1': selectSlot(0); break;
    case 'Digit2': selectSlot(1); break;
    case 'Digit3': selectSlot(2); break;
    case 'Digit4': selectSlot(3); break;
    case 'Digit5': selectSlot(4); break;
    case 'Digit6': selectSlot(5); break;
    case 'Digit7': selectSlot(6); break;
    case 'Digit8': selectSlot(7); break;
    case 'Digit9': selectSlot(8); break;
  }
}

export function onKeyUp(event) {
  switch (event.code) {
    case 'KeyW': state.moveState.forward = false; break;
    case 'KeyS': state.moveState.back = false; break;
    case 'KeyA': state.moveState.left = false; break;
    case 'KeyD': state.moveState.right = false; break;
    case 'Space': state.moveState.up = false; state.moveState.jump = false; break;
    case 'ShiftLeft': state.moveState.down = false; break;
  }
}

export function updateMining(delta) {
  if (!state.isMining) {
    state.miningProgress = 0;
    state.lastHitBlock = null;
    highlight.material.color.setHex(0x000000);
    return;
  }

  const hit = pickBlock();
  if (!hit || !hit.blockPos) {
    state.miningProgress = 0;
    state.lastHitBlock = null;
    highlight.material.color.setHex(0x000000);
    return;
  }

  const key = toKey(hit.blockPos.x, hit.blockPos.y, hit.blockPos.z);
  if (state.lastHitBlock !== key) {
    state.miningProgress = 0;
    state.lastHitBlock = key;
    highlight.material.color.setHex(0x000000);
  }

  const item = state.inventory[state.selectedSlot];
  
  // Check durability
  if ((item === 'diamond_axe' || item === 'gold_axe') && state.toolDurability[item] <= 0) {
      state.isMining = false;
      state.miningProgress = 0;
      highlight.material.color.setHex(0x000000);
      return; // Tool broken
  }

  if (item === 'diamond_axe') {
    breakBlock(hit.blockPos);
    state.isMining = false; 
  } else if (item === 'gold_axe') {
    state.miningProgress += delta;
    const ratio = Math.min(state.miningProgress / 1.0, 1.0);
    highlight.material.color.setRGB(ratio, 0, 0);

    if (state.miningProgress >= 1.0) {
      breakBlock(hit.blockPos);
      state.miningProgress = 0;
      highlight.material.color.setHex(0x000000);
    }
  }
}

function breakBlock(pos) {
  const b = getBlock(pos.x, pos.y, pos.z);
  if (b && b.type !== 'bedrock') {
    playBreakSound();
    createParticles(pos, b.type);
    removeBlock(pos);
    rebuildMeshes();
    
    // Decrease durability
    const item = state.inventory[state.selectedSlot];
    if (item === 'diamond_axe' || item === 'gold_axe') {
        state.toolDurability[item]--;
        if (state.toolDurability[item] < 0) state.toolDurability[item] = 0;
        updateInventoryUI();
    }

    if (state.inventoryCounts[b.type] !== undefined) {
      state.inventoryCounts[b.type]++;
      updateInventoryUI();
    }
  }
}

function swingHand() {
  if (isSwinging) return;
  isSwinging = true;
  handAnimTimer = 0;
}

export function updateHandAnimation(delta) {
  if (!isSwinging) return;
  handAnimTimer += delta * 10;
  if (handAnimTimer > Math.PI) {
    isSwinging = false;
    handGroup.rotation.set(0.2, -0.2, 0);
    handGroup.position.set(0.4, -0.4, -0.8);
  } else {
    handGroup.rotation.x = 0.2 + Math.sin(handAnimTimer) * 0.5;
    handGroup.position.z = -0.8 - Math.sin(handAnimTimer) * 0.2;
  }
}

document.addEventListener('mouseup', () => {
  state.isMining = false;
  state.miningProgress = 0;
  if (highlight) highlight.material.color.setHex(0x000000);
});

// --- UI Event Listeners ---
const startButton = document.getElementById('startButton');
const overlay = document.getElementById('overlay');

if (startButton) {
  startButton.addEventListener('click', () => {
    initSounds();
    startBGM();
    if (state.health <= 0) {
      state.health = MAX_HEALTH;
      updateHealthUI();
      hideGameOver();
    }
    controls.lock();
  });
}

controls.addEventListener('lock', () => {
  if (overlay) overlay.style.display = 'none';
});

controls.addEventListener('unlock', () => {
  if (!state.isBackpackOpen && overlay) {
    overlay.style.display = 'grid';
  }
});
