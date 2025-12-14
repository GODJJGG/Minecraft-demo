import * as THREE from 'three';

export const materials = {
  grass: new THREE.MeshLambertMaterial({ color: 0x55aa55 }),
  dirt: new THREE.MeshLambertMaterial({ color: 0x8b5a2b }),
  stone: new THREE.MeshLambertMaterial({ color: 0x888888 }),
  bedrock: new THREE.MeshLambertMaterial({ color: 0x333333 }),
  wood: new THREE.MeshLambertMaterial({ color: 0x5c4033 }),
  leaves: new THREE.MeshLambertMaterial({ color: 0x3a5f0b, transparent: true, opacity: 0.9 }),
  brick: new THREE.MeshLambertMaterial({ color: 0xa04030 }),
  flower: new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }),
  yellowFlower: new THREE.MeshBasicMaterial({ color: 0xffff00, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }),
  plank: new THREE.MeshLambertMaterial({ color: 0xdeb887 }),
  cloud: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }),
  sun: new THREE.MeshBasicMaterial({ color: 0xffff00 }),
  torch: new THREE.MeshBasicMaterial({ color: 0xffaa00 }),
};
