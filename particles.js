import * as THREE from 'three';
import { scene } from './world.js';
import { materials } from './materials.js';

export function createParticles(pos, type) {
  const count = 8;
  const geo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  const mat = materials[type] || materials.dirt;
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  
  const dummy = new THREE.Object3D();
  const velocities = [];
  
  for(let i=0; i<count; i++) {
    dummy.position.set(pos.x + 0.5 + (Math.random()-0.5)*0.5, pos.y + 0.5 + (Math.random()-0.5)*0.5, pos.z + 0.5 + (Math.random()-0.5)*0.5);
    dummy.rotation.set(Math.random()*Math.PI, Math.random()*Math.PI, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    velocities.push({
      x: (Math.random() - 0.5) * 5,
      y: Math.random() * 5,
      z: (Math.random() - 0.5) * 5
    });
  }
  
  scene.add(mesh);
  
  let life = 1.0;
  function animateParticles() {
    life -= 0.05;
    if (life <= 0) {
      scene.remove(mesh);
      mesh.geometry.dispose();
      return;
    }
    
    for(let i=0; i<count; i++) {
      mesh.getMatrixAt(i, dummy.matrix);
      dummy.matrix.decompose(dummy.position, dummy.quaternion, dummy.scale);
      
      dummy.position.x += velocities[i].x * 0.016;
      dummy.position.y += velocities[i].y * 0.016;
      dummy.position.z += velocities[i].z * 0.016;
      velocities[i].y -= 9.8 * 0.016;
      
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    requestAnimationFrame(animateParticles);
  }
  animateParticles();
}
