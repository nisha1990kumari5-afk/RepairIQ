/**
 * AirPods Pro (2nd generation) — original procedural 3D model.
 * Based on Apple public specifications: charging case 45.2 × 60.6 × 21.7 mm.
 * Lightning port, status light, pairing button, earbuds.
 * Labelled as illustrative reconstruction — not an exact manufacturer model.
 */
import * as THREE from 'three';

const WHITE = 0xffffff;
const LIGHT_GRAY = 0xe8e8e8;
const PORT_BLACK = 0x0a0a0a;
const STATUS_AMBER = 0xffaa00;
const STATUS_WHITE = 0xffffff;

export function createAirPodsPro2() {
  const group = new THREE.Group();
  group.name = 'AirPodsPro2';

  const scale = 0.025;
  const cw = 45.2 * scale;   // case width
  const ch = 60.6 * scale;   // case height
  const cd = 21.7 * scale;   // case depth

  // Charging case body
  const caseGeo = new THREE.BoxGeometry(cw, ch, cd);
  const caseMat = new THREE.MeshStandardMaterial({ color: WHITE, roughness: 0.3, metalness: 0.1 });
  const caseBody = new THREE.Mesh(caseGeo, caseMat);
  caseBody.name = 'case-body';
  group.add(caseBody);

  // Lid seam line
  const seamGeo = new THREE.BoxGeometry(cw * 0.95, 0.01, cd * 0.8);
  const seamMat = new THREE.MeshStandardMaterial({ color: LIGHT_GRAY, roughness: 0.5 });
  const seam = new THREE.Mesh(seamGeo, seamMat);
  seam.name = 'lid-seam';
  seam.position.set(0, ch * 0.18, cd / 2 + 0.006);
  group.add(seam);

  // Status light (front)
  const statusLightGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.002, 16);
  const statusLightMat = new THREE.MeshStandardMaterial({ color: STATUS_WHITE, emissive: STATUS_WHITE, emissiveIntensity: 0.5 });
  const statusLight = new THREE.Mesh(statusLightGeo, statusLightMat);
  statusLight.name = 'status-light';
  statusLight.position.set(0, ch * 0.38, cd / 2 + 0.003);
  group.add(statusLight);

  // Pairing button (back)
  const btnGeo = new THREE.BoxGeometry(0.01, cd * 0.04, 0.006);
  const btnMat = new THREE.MeshStandardMaterial({ color: LIGHT_GRAY, roughness: 0.4 });
  const pairingBtn = new THREE.Mesh(btnGeo, btnMat);
  pairingBtn.name = 'pairing-button';
  pairingBtn.position.set(cw / 2 + 0.006, 0, 0);
  group.add(pairingBtn);

  // Lightning port (bottom of case)
  const portGeo = new THREE.BoxGeometry(cw * 0.1, cd * 0.04, 0.004);
  const portMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.8 });
  const lightningPort = new THREE.Mesh(portGeo, portMat);
  lightningPort.name = 'lightning-port';
  lightningPort.rotation.z = Math.PI / 2;
  lightningPort.position.set(0, -ch * 0.35, cd / 2 + 0.002);
  group.add(lightningPort);

  // Left AirPod (outside case, for display)
  const leftEarbud = createAirPod(-cw * 0.28, 0, 0);
  leftEarbud.name = 'left-earbud';
  group.add(leftEarbud);

  // Right AirPod (outside case, for display)
  const rightEarbud = createAirPod(cw * 0.28, 0, 0);
  rightEarbud.name = 'right-earbud';
  group.add(rightEarbud);

  return group;
}

function createAirPod(x, y, z) {
  const group = new THREE.Group();

  const scale = 0.025;
  const stemH = 28 * scale;
  const stemW = 8 * scale;
  const stemD = 6 * scale;
  const headR = 11 * scale;

  // Stem
  const stemGeo = new THREE.BoxGeometry(stemW, stemH, stemD);
  const stemMat = new THREE.MeshStandardMaterial({ color: WHITE, roughness: 0.3, metalness: 0.1 });
  const stem = new THREE.Mesh(stemGeo, stemMat);
  stem.name = 'stem';
  stem.position.set(0, -stemH / 2 - headR * 0.5, 0);
  group.add(stem);

  // Head (earpiece)
  const headGeo = new THREE.SphereGeometry(headR, 16, 16);
  const headMat = new THREE.MeshStandardMaterial({ color: WHITE, roughness: 0.3, metalness: 0.1 });
  const head = new THREE.Mesh(headGeo, headMat);
  head.name = 'head';
  head.position.set(0, headR * 0.4, 0);
  group.add(head);

  // Speaker mesh (black circle on head)
  const speakerGeo = new THREE.CylinderGeometry(headR * 0.5, headR * 0.5, 0.002, 16);
  const speakerMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.9 });
  const speaker = new THREE.Mesh(speakerGeo, speakerMat);
  speaker.name = 'speaker-mesh';
  speaker.rotation.x = Math.PI / 2;
  speaker.position.set(0, headR * 0.4, headR + 0.002);
  group.add(speaker);

  // Sensors (two small dots on stem)
  const sensorGeo = new THREE.CylinderGeometry(0.002, 0.002, 0.001, 8);
  const sensorMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.8 });
  const sensor1 = new THREE.Mesh(sensorGeo, sensorMat);
  sensor1.name = 'sensor-1';
  sensor1.position.set(stemW * 0.3, -stemH / 4, stemD / 2 + 0.001);
  group.add(sensor1);

  const sensor2 = new THREE.Mesh(sensorGeo, sensorMat);
  sensor2.name = 'sensor-2';
  sensor2.position.set(-stemW * 0.3, -stemH / 4, stemD / 2 + 0.001);
  group.add(sensor2);

  group.position.set(x, y, z);
  return group;
}
