import { scene, camera, renderer, sun, highlight } from './world.js';
import { generateTerrain, getTerrainHeight } from './terrain.js';
import { rebuildMeshes } from './rendering.js';
import { updateInventoryUI, updateHandVisual, initHealthUI } from './ui.js';
import { updatePhysics } from './physics.js';
import { updateMining, updateHandAnimation, updateHighlight, onKeyDown, onKeyUp, onMouseDown } from './interaction.js';
import { initSky, updateSky } from './sky.js';

// --- Initialization ---
generateTerrain();
initSky();
rebuildMeshes();
updateHandVisual();
updateInventoryUI();
initHealthUI();

// Set initial spawn
const spawnY = getTerrainHeight(0, 0) + 4;
camera.position.set(0, spawnY, 0);

// --- Event Listeners ---
document.addEventListener('keydown', onKeyDown);
document.addEventListener('keyup', onKeyUp);
document.addEventListener('mousedown', onMouseDown);

// --- Loop ---
let lastTime = performance.now();

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const delta = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  updatePhysics(delta);
  updateHighlight();
  updateMining(delta);
  updateHandAnimation(delta);

  // Update sun position to follow player
  sun.position.set(camera.position.x + 50, camera.position.y + 100, camera.position.z + 50);
  sun.target.position.copy(camera.position);
  sun.target.updateMatrixWorld();

  updateSky(delta, camera.position);

  renderer.render(scene, camera);
}
animate();
