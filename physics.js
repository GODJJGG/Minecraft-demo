import * as THREE from 'three';
import { controls, camera } from './world.js';
import { state, getBlock } from './state.js';
import { GRAVITY, JUMP_FORCE, WALK_SPEED, FLY_SPEED, WORLD_HALF, FALL_DAMAGE_THRESHOLD, FALL_DAMAGE_MULTIPLIER } from './config.js';
import { updateHealthUI, showGameOver } from './ui.js';

const playerVelocity = new THREE.Vector3();
const playerDirection = new THREE.Vector3();

export function updatePhysics(delta) {
  if (!controls.isLocked) return;

  playerVelocity.x -= playerVelocity.x * 10.0 * delta;
  playerVelocity.z -= playerVelocity.z * 10.0 * delta;

  playerDirection.z = Number(state.moveState.forward) - Number(state.moveState.back);
  playerDirection.x = Number(state.moveState.right) - Number(state.moveState.left);
  playerDirection.normalize();

  const speed = state.isFlying ? FLY_SPEED : WALK_SPEED;
  
  if (state.moveState.forward || state.moveState.back) playerVelocity.z -= playerDirection.z * speed * delta * 50;
  if (state.moveState.left || state.moveState.right) playerVelocity.x -= playerDirection.x * speed * delta * 50;

  if (state.isFlying) {
    playerVelocity.y -= playerVelocity.y * 8 * delta;
    if (state.moveState.up) playerVelocity.y += speed * delta * 20;
    if (state.moveState.down) playerVelocity.y -= speed * delta * 20;
    
    controls.moveRight(-playerVelocity.x * delta);
    controls.moveForward(-playerVelocity.z * delta);
    camera.position.y += playerVelocity.y * delta;
  } else {
    playerVelocity.y -= GRAVITY * delta;

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    forward.y = 0; 
    if (forward.lengthSq() > 1e-6) forward.normalize();
    else forward.set(0, 0, 0);

    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    right.y = 0; 
    if (right.lengthSq() > 1e-6) right.normalize();
    else right.set(0, 0, 0);

    const moveVec = new THREE.Vector3();
    moveVec.addScaledVector(forward, -playerVelocity.z * delta);
    moveVec.addScaledVector(right, -playerVelocity.x * delta);

    camera.position.x += moveVec.x;
    if (checkCollision()) camera.position.x -= moveVec.x;

    camera.position.z += moveVec.z;
    if (checkCollision()) camera.position.z -= moveVec.z;

    const boundary = WORLD_HALF - 2;
    if (camera.position.x < -boundary) camera.position.x = -boundary;
    if (camera.position.x > boundary) camera.position.x = boundary;
    if (camera.position.z < -boundary) camera.position.z = -boundary;
    if (camera.position.z > boundary) camera.position.z = boundary;

    camera.position.y += playerVelocity.y * delta;
    if (checkCollision()) {
      camera.position.y -= playerVelocity.y * delta;
      if (playerVelocity.y < 0) {
        // Landed
        const impactVelocity = Math.abs(playerVelocity.y);
        if (!state.isFlying && impactVelocity > FALL_DAMAGE_THRESHOLD) {
             const damage = Math.floor((impactVelocity - FALL_DAMAGE_THRESHOLD) * FALL_DAMAGE_MULTIPLIER);
             if (damage > 0) {
                 state.health -= damage;
                 if (state.health <= 0) {
                     state.health = 0;
                     showGameOver();
                 }
                 updateHealthUI();
                 console.log(`Fall damage: ${damage}, Health: ${state.health}`);
             }
        }

        playerVelocity.y = 0;
        if (state.moveState.jump) {
          playerVelocity.y = JUMP_FORCE;
        }
      } else {
        playerVelocity.y = 0;
      }
    }
  }
}

function checkCollision() {
  const pos = camera.position;
  const r = 0.3;
  
  const points = [
    { x: pos.x, z: pos.z },
    { x: pos.x + r, z: pos.z + r },
    { x: pos.x - r, z: pos.z - r },
    { x: pos.x + r, z: pos.z - r },
    { x: pos.x - r, z: pos.z + r }
  ];

  for (const p of points) {
    if (getBlock(Math.floor(p.x), Math.floor(pos.y - 1.5), Math.floor(p.z))) return true;
    if (getBlock(Math.floor(p.x), Math.floor(pos.y + 0.5), Math.floor(p.z))) return true;
  }
  
  return false;
}

export function setPlayerVelocity(x, y, z) {
    playerVelocity.set(x, y, z);
}
