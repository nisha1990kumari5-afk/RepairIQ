/**
 * Sony WH-1000XM5 — original procedural 3D model.
 * Based on Sony public specifications: over-ear ANC headphones.
 * USB-C port, power button, noise canceling button, ear cushions, headband.
 * Labelled as illustrative reconstruction — not an exact manufacturer model.
 */
import *   as THREE from 'three';

const BLACK = 0x1a1a1a;
const DARK_GRAY = 0x2a2a2a;
const PORT_BLACK = 0x0a0a0a;
const SILVER = 0xb0b7bd;

export function createSonyWH1000XM5() {
  const group = new THREE.Group();
  group.name = 'WH1000XM5';

  const scale = 0.025;
  const headbandW = 160 * scale;
  const headbandH = 15 * scale;
  const headbandD = 30 * scale;
  const earCupR = 28 * scale;
  const earCupD = 22 * scale;
  const headbandTopH = 200 * scale;

  // Headband
  const headbandGeo = new THREE.BoxGeometry(headbandW, headbandH, headbandD);
  const headbandMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.6, metalness: 0.2 });
  const headband = new THREE.Mesh(headbandGeo, headbandMat);
  headband.name = 'headband';
  headband.position.set(0, headbandTopH / 2, 0);
  group.add(headband);

  // Headband cushion (top padding)
  const cushionGeo = new THREE.BoxGeometry(headbandW * 0.8, headbandH * 0.4, headbandD * 0.6);
  const cushionMat = new THREE.MeshStandardMaterial({ color: DARK_GRAY, roughness: 0.8, metalness: 0.1 });
  const cushion = new THREE.Mesh(cushionGeo, cushionMat);
  cushion.name = 'headband-cushion';
  cushion.position.set(0, headbandTopH / 2 + headbandH / 2 + headbandH * 0.2, 0);
  group.add(cushion);

  // Left ear cup
  const leftCup = createEarCup(-headbandW / 2 - 2 * scale, headbandTopH / 2 - headbandH / 2, 0, 'left');
  leftCup.name = 'left-ear-cup';
  group.add(leftCup);

  // Right ear cup
  const rightCup = createEarCup(headbandW / 2 + 2 * scale, headbandTopH / 2 - headbandH / 2, 0, 'right');
  rightCup.name = 'right-ear-cup';
  group.add(rightCup);

  // Headband sliders (connectors)
  const sliderGeo = new THREE.CylinderGeometry(headbandD * 0.15, headbandD * 0.15, headbandD * 0.4, 12);
  const sliderMat = new THREE.MeshStandardMaterial({ color: SILVER, roughness: 0.3, metalness: 0.7 });
  const leftSlider = new THREE.Mesh(sliderGeo, sliderMat);
  leftSlider.name = 'headband-slider-left';
  leftSlider.rotation.z = Math.PI / 2;
  leftSlider.position.set(-headbandW / 2, headbandTopH / 2, headbandD * 0.2);
  group.add(leftSlider);

  const rightSlider = new THREE.Mesh(sliderGeo, sliderMat);
  rightSlider.name = 'headband-slider-right';
  rightSlider.rotation.z = Math.PI / 2;
  rightSlider.position.set(headbandW / 2, headbandTopH / 2, headbandD * 0.2);
  group.add(rightSlider);

  // USB-C port (bottom of left ear cup)
  const portGeo = new THREE.BoxGeometry(0.01, headbandD * 0.05, 0.006);
  const portMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.8 });
  const usbPort = new THREE.Mesh(portGeo, portMat);
  usbPort.name = 'usb-c-port';
  usbPort.rotation.z = Math.PI / 2;
  usbPort.position.set(-headbandW / 2 - headbandD * 0.3, headbandTopH / 2 - headbandH, headbandD * 0.1);
  group.add(usbPort);

  // Power button (right ear cup)
  const powerBtnGeo = new THREE.BoxGeometry(headbandD * 0.04, headbandD * 0.04, 0.006);
  const powerBtnMat = new THREE.MeshStandardMaterial({ color: SILVER, roughness: 0.4 });
  const powerBtn = new THREE.Mesh(powerBtnGeo, powerBtnMat);
  powerBtn.name = 'power-button';
  powerBtn.position.set(headbandW / 2 + headbandD * 0.25, headbandTopH / 2 - headbandH * 0.5, headbandD * 0.15);
  group.add(powerBtn);

  // Noise canceling button (left ear cup)
  const ncBtnGeo = new THREE.BoxGeometry(headbandD * 0.04, headbandD * 0.04, 0.006);
  const ncBtn = new THREE.Mesh(ncBtnGeo, powerBtnMat);
  ncBtn.name = 'nc-button';
  ncBtn.position.set(-headbandW / 2 - headbandD * 0.25, headbandTopH / 2 - headbandH * 0.5, headbandD * 0.15);
  group.add(ncBtn);

  return group;
}

function createEarCup(x, y, z, side) {
  const group = new THREE.Group();

  const scale = 0.025;
  const cupOuterR = 28 * scale;
  const cupInnerR = 22 * scale;
  const cupD = 22 * scale;

  // Ear cup outer shell
  const shellGeo = new THREE.CylinderGeometry(cupOuterR, cupOuterR * 0.85, cupD, 24);
  const shellMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.6, metalness: 0.2 });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.name = 'ear-cup-shell';
  shell.rotation.z = Math.PI / 2;
  group.add(shell);

  // Ear cushion
  const cushionGeo = new THREE.CylinderGeometry(cupInnerR, cupInnerR * 0.8, cupD * 0.5, 24);
  const cushionMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.9, metalness: 0.05 });
  const cushion = new THREE.Mesh(cushionGeo, cushionMat);
  cushion.name = 'ear-cushion';
  cushion.rotation.z = Math.PI / 2;
  cushion.position.set(0, 0, cupD * 0.25);
  group.add(cushion);

  // Sony logo on outer shell
  const logoGeo = new THREE.CylinderGeometry(cupOuterR * 0.25, cupOuterR * 0.25, 0.002, 24);
  const logoMat = new THREE.MeshStandardMaterial({ color: SILVER, roughness: 0.3, metalness: 0.8 });
  const logo = new THREE.Mesh(logoGeo, logoMat);
  logo.name = 'sony-logo';
  logo.position.set(0, 0, cupD * 0.45);
  group.add(logo);

  // Swivel joint (connects to headband)
  const jointGeo = new THREE.SphereGeometry(scale * 6, 12, 12);
  const jointMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.5, metalness: 0.3 });
  const joint = new THREE.Mesh(jointGeo, jointMat);
  joint.name = 'swivel-joint';
  group.add(joint);

  group.position.set(x, y, z);
  return group;
}
