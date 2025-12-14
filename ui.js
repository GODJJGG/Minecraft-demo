import { state } from './state.js';
import { controls, axeGroup, handBlock } from './world.js';
import { materials } from './materials.js';
import { MAX_TOOL_DURABILITY } from './config.js';

const slots = document.querySelectorAll('.slot');

export function initHealthUI() {
  updateHealthUI();
}

export function updateHealthUI() {
  const healthBar = document.getElementById('health-bar');
  if (healthBar) {
    const hearts = '❤️'.repeat(Math.max(0, Math.ceil(state.health)));
    healthBar.innerText = hearts;
  }
}

export function updateInventoryUI() {
  slots.forEach((slot, i) => {
    const item = state.inventory[i];
    let countEl = slot.querySelector('.count');
    if (!countEl) {
      countEl = document.createElement('div');
      countEl.className = 'count';
      slot.appendChild(countEl);
    }
    
    // Durability Bar
    let durBar = slot.querySelector('.durability-bar');
    if (item === 'diamond_axe' || item === 'gold_axe') {
        if (!durBar) {
            durBar = document.createElement('div');
            durBar.className = 'durability-bar';
            durBar.style.position = 'absolute';
            durBar.style.bottom = '2px';
            durBar.style.left = '2px';
            durBar.style.right = '2px';
            durBar.style.height = '4px';
            durBar.style.backgroundColor = '#333';
            
            const inner = document.createElement('div');
            inner.className = 'durability-inner';
            inner.style.height = '100%';
            inner.style.backgroundColor = 'red';
            durBar.appendChild(inner);
            slot.appendChild(durBar);
        }
        const pct = (state.toolDurability[item] / MAX_TOOL_DURABILITY) * 100;
        durBar.querySelector('.durability-inner').style.width = `${pct}%`;
    } else {
        if (durBar) durBar.remove();
    }

    if (state.inventoryCounts[item] !== undefined) {
      countEl.innerText = state.inventoryCounts[item];
    } else {
      countEl.innerText = '';
    }
  });

  const grid = document.getElementById('backpack-grid');
  if (grid) {
    grid.innerHTML = '';
    
    // Crafting Section
    const craftingDiv = document.createElement('div');
    craftingDiv.style.gridColumn = '1 / -1';
    craftingDiv.style.borderTop = '1px solid #ccc';
    craftingDiv.style.marginTop = '10px';
    craftingDiv.style.paddingTop = '10px';
    craftingDiv.innerHTML = '<h3>合成</h3>';
    
    // Diamond Axe Repair
    if (state.toolDurability['diamond_axe'] <= 0) {
        const btn = document.createElement('button');
        btn.innerText = '修复钻石斧 (需要: 泥土, 石头, 木头, 砖块, 树叶, 草地 各1个)';
        btn.onclick = () => tryCraftTool('diamond_axe');
        craftingDiv.appendChild(btn);
    }
    
    // Gold Axe Repair
    if (state.toolDurability['gold_axe'] <= 0) {
        const btn = document.createElement('button');
        btn.innerText = '修复金斧 (需要任意4种不同方块)';
        btn.style.marginTop = '5px';
        btn.onclick = () => tryCraftTool('gold_axe');
        craftingDiv.appendChild(btn);
    }
    
    grid.appendChild(craftingDiv);

    for (const [item, count] of Object.entries(state.inventoryCounts)) {
      const div = document.createElement('div');
      div.className = 'bp-item';
      div.innerText = `${item}: ${count}`;
      grid.appendChild(div);
    }
  }
}

function tryCraftTool(tool) {
    if (tool === 'diamond_axe') {
        const req = ['dirt', 'stone', 'wood', 'brick', 'leaves', 'grass'];
        if (req.every(r => state.inventoryCounts[r] >= 1)) {
            req.forEach(r => state.inventoryCounts[r]--);
            state.toolDurability['diamond_axe'] = MAX_TOOL_DURABILITY;
            showCraftEffect('hexagon');
            updateInventoryUI();
        } else {
            alert('材料不足！');
        }
    } else if (tool === 'gold_axe') {
        // Need 4 different types
        const availableTypes = Object.keys(state.inventoryCounts).filter(k => state.inventoryCounts[k] >= 1);
        if (availableTypes.length >= 4) {
            // Consume first 4 found
            for(let i=0; i<4; i++) state.inventoryCounts[availableTypes[i]]--;
            state.toolDurability['gold_axe'] = MAX_TOOL_DURABILITY;
            showCraftEffect('quad');
            updateInventoryUI();
        } else {
            alert('材料不足 (需要4种不同类型的方块)！');
        }
    }
}

function showCraftEffect(type) {
    const overlay = document.getElementById('overlay');
    const effectDiv = document.createElement('div');
    effectDiv.style.position = 'absolute';
    effectDiv.style.top = '50%';
    effectDiv.style.left = '50%';
    effectDiv.style.transform = 'translate(-50%, -50%)';
    effectDiv.style.width = '200px';
    effectDiv.style.height = '200px';
    effectDiv.style.pointerEvents = 'none';
    effectDiv.style.zIndex = '1000';
    
    if (type === 'hexagon') {
        effectDiv.style.border = '5px solid cyan';
        effectDiv.style.clipPath = 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)';
        effectDiv.style.animation = 'spin 1s ease-out';
    } else {
        effectDiv.style.border = '5px solid gold';
        effectDiv.style.clipPath = 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)'; // Rhombus/Quad
        effectDiv.style.animation = 'spin 1s ease-out';
    }
    
    // Add keyframes if not exists
    if (!document.getElementById('anim-style')) {
        const style = document.createElement('style');
        style.id = 'anim-style';
        style.innerHTML = `
            @keyframes spin {
                0% { transform: translate(-50%, -50%) scale(0) rotate(0deg); opacity: 1; }
                100% { transform: translate(-50%, -50%) scale(2) rotate(360deg); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(effectDiv);
    setTimeout(() => effectDiv.remove(), 1000);
}

export function toggleBackpack() {
  state.isBackpackOpen = !state.isBackpackOpen;
  const bp = document.getElementById('backpack');
  bp.style.display = state.isBackpackOpen ? 'block' : 'none';
  if (state.isBackpackOpen) {
    controls.unlock();
    updateInventoryUI();
  } else {
    controls.lock();
  }
}

export function showGameOver() {
  controls.unlock();
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.style.display = 'grid';
  const msg = document.getElementById('gameOverMsg');
  if (msg) msg.style.display = 'block';
}

export function hideGameOver() {
  const msg = document.getElementById('gameOverMsg');
  if (msg) msg.style.display = 'none';
}

export function selectSlot(index) {
  state.selectedSlot = index;
  slots.forEach((s, i) => s.classList.toggle('active', i === index));
  updateHandVisual();
}

export function updateHandVisual() {
  const item = state.inventory[state.selectedSlot];
  if (item === 'diamond_axe' || item === 'gold_axe') {
    axeGroup.visible = true;
    handBlock.visible = false;
    const headMesh = axeGroup.children[1];
    if (headMesh) headMesh.material.color.setHex(item === 'diamond_axe' ? 0x00ffff : 0xffd700);
  } else {
    axeGroup.visible = false;
    handBlock.visible = true;
    handBlock.material = materials[item] || materials.dirt;
  }
}
