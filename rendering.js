import * as THREE from 'three';
import { scene } from './world.js';
import { state, fromKey } from './state.js';
import { materials } from './materials.js';

export const torchLights = [];

export function rebuildMeshes() {
  state.meshes.forEach((m) => { scene.remove(m); m.geometry.dispose(); });
  state.meshes.length = 0;
  
  // Clear old lights
  torchLights.forEach(l => scene.remove(l));
  torchLights.length = 0;

  const positionsByType = {};
  for (const key in materials) positionsByType[key] = [];

  for (const key of state.blockMap.keys()) {
    const { x, y, z } = fromKey(key);
    const block = state.blockMap.get(key);
    if (positionsByType[block.type]) positionsByType[block.type].push({ x, y, z });
  }

  const box = new THREE.BoxGeometry(1, 1, 1);
  const torchGeo = new THREE.BoxGeometry(0.2, 0.6, 0.2);
  
  const v = new Float32Array([
    -0.35, 0.7, 0.35,  0.35, 0.7, -0.35, -0.35, 0, 0.35,
    0.35, 0.7, -0.35,  0.35, 0, -0.35,   -0.35, 0, 0.35,
    -0.35, 0.7, -0.35, 0.35, 0.7, 0.35,  -0.35, 0, -0.35,
    0.35, 0.7, 0.35,   0.35, 0, 0.35,    -0.35, 0, -0.35
  ]);
  const u = new Float32Array([
    0,1, 1,1, 0,0,  1,1, 1,0, 0,0,
    0,1, 1,1, 0,0,  1,1, 1,0, 0,0
  ]);
  const crossGeo = new THREE.BufferGeometry();
  crossGeo.setAttribute('position', new THREE.BufferAttribute(v, 3));
  crossGeo.setAttribute('uv', new THREE.BufferAttribute(u, 2));
  crossGeo.computeVertexNormals();

  for (const type in positionsByType) {
    const positions = positionsByType[type];
    if (!positions.length) continue;
    
    let geo = box;
    let mat = materials[type];
    
    if (type === 'flower' || type === 'yellowFlower') {
      geo = crossGeo;
    } else if (type === 'torch') {
      geo = torchGeo;
    }

    const mesh = new THREE.InstancedMesh(geo, mat, positions.length);
    const matrix = new THREE.Matrix4();
    
    positions.forEach((p, i) => {
      matrix.makeTranslation(p.x + 0.5, p.y + 0.5, p.z + 0.5);
      if (type === 'flower' || type === 'yellowFlower') {
        matrix.makeTranslation(p.x + 0.5, p.y, p.z + 0.5);
        matrix.scale(new THREE.Vector3(1, 1, 1));
      } else if (type === 'torch') {
          // Torch sits on bottom
          matrix.makeTranslation(p.x + 0.5, p.y + 0.3, p.z + 0.5);
          
          // Add PointLight
          const light = new THREE.PointLight(0xffaa00, 1, 10);
          light.position.set(p.x + 0.5, p.y + 0.8, p.z + 0.5);
          scene.add(light);
          torchLights.push(light);
      }
      mesh.setMatrixAt(i, matrix);
    });
    
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = !mat.transparent && type !== 'torch'; // Torches don't cast shadow
    mesh.receiveShadow = true;
    mesh.frustumCulled = false; 
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    mesh.geometry.boundingSphere.radius = Infinity;
    
    scene.add(mesh);
    state.meshes.push(mesh);
  }
}
