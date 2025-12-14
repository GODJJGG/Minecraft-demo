import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { materials } from './materials.js';

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);
scene.fog = new THREE.Fog(0x87CEEB, 10, 90);

export const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 500);
export const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

export const controls = new PointerLockControls(camera, document.body);

export const ambient = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambient);
export const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(50, 100, 50);
sun.castShadow = true;
sun.shadow.camera.left = -60;
sun.shadow.camera.right = 60;
sun.shadow.camera.top = 60;
sun.shadow.camera.bottom = -60;
sun.shadow.mapSize.width = 2048;
sun.shadow.mapSize.height = 2048;
scene.add(sun);

export const handGroup = new THREE.Group();
camera.add(handGroup);
scene.add(camera);
handGroup.position.set(0.4, -0.4, -0.8);
handGroup.rotation.set(0.2, -0.2, 0);

export const handMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.6), new THREE.MeshLambertMaterial({ color: 0xffccaa }));
handGroup.add(handMesh);

export const axeGroup = new THREE.Group();
const axeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.6), new THREE.MeshLambertMaterial({ color: 0x5c4033 }));
const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.05), new THREE.MeshLambertMaterial({ color: 0x888888 }));
axeHead.position.set(0, 0, -0.25);
axeGroup.add(axeHandle);
axeGroup.add(axeHead);
axeGroup.visible = false;
handGroup.add(axeGroup);

export const handBlock = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), materials.dirt);
handBlock.visible = false;
handGroup.add(handBlock);

function createHighlightBox() {
  const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.01, 1.01));
  const mat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 });
  const line = new THREE.LineSegments(geo, mat);
  line.visible = false;
  return line;
}
export const highlight = createHighlightBox();
scene.add(highlight);

export function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', onWindowResize);
