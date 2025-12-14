import * as THREE from 'three';
import { scene, sun as sunLight, ambient } from './world.js';
import { materials } from './materials.js';
import { WORLD_SIZE, CYCLE_DURATION } from './config.js';
import { state } from './state.js';

let sunMesh;
let cloudMesh;

export function initSky() {
  // Create Sun Mesh
  const sunGeo = new THREE.BoxGeometry(10, 10, 10);
  sunMesh = new THREE.Mesh(sunGeo, materials.sun);
  scene.add(sunMesh);

  // Create Clouds
  generateClouds();
}

export function updateSky(delta, playerPos) {
  // Day/Night Cycle
  state.gameTime += delta;
  const t = (state.gameTime % CYCLE_DURATION) / CYCLE_DURATION; // 0 to 1
  
  // 0.0 - 0.5: Day to Night
  // 0.5 - 1.0: Night to Day
  let intensity = 1.0;
  let skyColor = new THREE.Color(0x87CEEB); // Day Blue
  const nightColor = new THREE.Color(0x000033); // Night Dark Blue
  
  if (t < 0.5) {
      // Fading to night
      const ratio = t / 0.5; // 0 to 1
      skyColor.lerp(nightColor, ratio);
      intensity = 1.0 - ratio * 0.8; // Min intensity 0.2
  } else {
      // Fading to day
      const ratio = (t - 0.5) / 0.5; // 0 to 1
      skyColor.copy(nightColor).lerp(new THREE.Color(0x87CEEB), ratio);
      intensity = 0.2 + ratio * 0.8;
  }
  
  scene.background = skyColor;
  scene.fog.color.copy(skyColor);
  ambient.intensity = intensity * 0.6;
  sunLight.intensity = intensity;

  // Sync Sun Mesh with Sun Light (which follows player)
  if (sunMesh) {
    sunMesh.position.copy(sunLight.position);
    sunMesh.lookAt(playerPos);
    // Hide sun at night? Or dim it?
    sunMesh.visible = intensity > 0.3;
  }
}

function generateClouds() {
  const cloudCount = 50; // Number of cloud clusters
  const positions = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < cloudCount; i++) {
    // Random position for the cluster center
    // Spread them out over a larger area than the world to have background clouds
    const cx = (Math.random() - 0.5) * WORLD_SIZE * 4;
    const cz = (Math.random() - 0.5) * WORLD_SIZE * 4;
    const cy = 50 + Math.random() * 20; // Height between 80 and 100

    // Create a cluster of blocks
    const blocksInCluster = 5 + Math.floor(Math.random() * 10);
    for (let j = 0; j < blocksInCluster; j++) {
      const bx = cx + (Math.random() - 0.5) * 15;
      const bz = cz + (Math.random() - 0.5) * 15;
      const by = cy + (Math.random() - 0.5) * 5;
      
      // Snap to grid-ish for voxel look, or just keep float
      // Let's snap to integer to match voxel style
      positions.push({
        x: Math.floor(bx),
        y: Math.floor(by),
        z: Math.floor(bz)
      });
    }
  }

  const geo = new THREE.BoxGeometry(1, 1, 1);
  cloudMesh = new THREE.InstancedMesh(geo, materials.cloud, positions.length);
  
  positions.forEach((p, i) => {
    dummy.position.set(p.x, p.y, p.z);
    // Random scale for variety? Or fixed 1x1x1?
    // Let's do slight scale variation
    const s = 1 + Math.random() * 2;
    dummy.scale.set(s, 1, s);
    
    dummy.updateMatrix();
    cloudMesh.setMatrixAt(i, dummy.matrix);
  });

  cloudMesh.instanceMatrix.needsUpdate = true;
  cloudMesh.frustumCulled = false; // Always render
  scene.add(cloudMesh);
}
