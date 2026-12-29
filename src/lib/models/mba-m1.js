/**
 * MacBook Air M1 — original procedural 3D model.
 * Based on Apple public specifications: 30.41 × 21.24 × 0.16–1.61 cm, 1.29 kg.
 * Fanless design, Magic Keyboard, Force Touch trackpad, two USB-C ports.
 * Labelled as illustrative reconstruction — not an exact manufacturer model.
 */
import * as THREE from 'three';

const ALUMINUM = 0xb0b7bd;
const DARK_ALUMINUM = 0x8e9ea3;
const SCREEN_BLACK = 0x0a0a0a;
const KEY_BLACK = 0x1a1a1a;

export function createMacBookAirM1() {
  const group = new THREE.Group();
  group.name = 'MacBookAirM1';

  const scale = 0.025;
  const w = 304.1 * scale;  // 7.60
  const d = 212.4 * scale;  // 5.31
  const hClosed = 16.1 * scale; // 0.40
  const hOpenScreen = 180 * scale; // screen height when open

  // Base chassis
  const baseGeo = new THREE.BoxGeometry(w, d, hClosed);
  const baseMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.name = 'base';
  base.position.y = hClosed / 2;
  group.add(base);

  // Keyboard deck area (slightly recessed)
  const keyboardDeckGeo = new THREE.BoxGeometry(w * 0.95, d * 0.85, hClosed * 0.3);
  const keyboardDeckMat = new THREE.MeshStandardMaterial({ color: DARK_ALUMINUM, roughness: 0.5, metalness: 0.5 });
  const keyboardDeck = new THREE.Mesh(keyboardDeckGeo, keyboardDeckMat);
  keyboardDeck.name = 'keyboard-deck';
  keyboardDeck.position.set(0, hClosed - hClosed * 0.15, 0);
  group.add(keyboardDeck);

  // Trackpad (Force Touch)
  const trackpadGeo = new THREE.BoxGeometry(w * 0.35, d * 0.28, hClosed * 0.05);
  const trackpadMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.3, metalness: 0.7 });
  const trackpad = new THREE.Mesh(trackpadGeo, trackpadMat);
  trackpad.name = 'trackpad';
  trackpad.position.set(0, hClosed - 0.006, d * 0.32);
  group.add(trackpad);

  // USB-C ports (two, on sides)
  const portGeo = new THREE.BoxGeometry(d * 0.06, d * 0.04, hClosed * 0.8);
  const portMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const usbLeft = new THREE.Mesh(portGeo, portMat);
  usbLeft.name = 'usb-c-port-left';
  usbLeft.rotation.z = Math.PI / 2;
  usbLeft.position.set(-w / 2 - 0.001, hClosed / 2, -d * 0.35);
  group.add(usbLeft);

  const usbRight = new THREE.Mesh(portGeo, portMat);
  usbRight.name = 'usb-c-port-right';
  usbRight.rotation.z = Math.PI / 2;
  usbRight.position.set(w / 2 + 0.001, hClosed / 2, d * 0.35);
  group.add(usbRight);

  // MagSafe 3 charging port (right side)
  const magsafeGeo = new THREE.BoxGeometry(d * 0.08, d * 0.05, hClosed * 0.8);
  const magsafeMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const magsafe = new THREE.Mesh(magsafeGeo, magsafeMat);
  magsafe.name = 'magsafe-port';
  magsafe.rotation.z = Math.PI / 2;
  magsafe.position.set(w / 2 + 0.001, hClosed / 2, d * 0.1);
  group.add(magsafe);

  // Headphone jack (left side)
  const jackGeo = new THREE.CylinderGeometry(d * 0.025, d * 0.025, hClosed * 0.8, 12);
  const jackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const headphoneJack = new THREE.Mesh(jackGeo, jackMat);
  headphoneJack.name = 'headphone-jack';
  headphoneJack.rotation.z = Math.PI / 2;
  headphoneJack.position.set(-w / 2 - 0.001, hClosed / 2, d * 0.15);
  group.add(headphoneJack);

  // Screen lid
  const lidGeo = new THREE.BoxGeometry(w, d, hClosed);
  const lidMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const lid = new THREE.Mesh(lidGeo, lidMat);
  lid.name = 'lid';
  lid.position.y = -hClosed / 2;
  group.add(lid);

  // Apple logo on lid
  const logoGeo = new THREE.CircleGeometry(w * 0.06, 32);
  const logoMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.2, metalness: 0.8 });
  const logo = new THREE.Mesh(logoGeo, logoMat);
  logo.name = 'apple-logo';
  logo.rotation.x = Math.PI / 2;
  logo.position.set(0, -hClosed / 2 - 0.001, 0);
  group.add(logo);

  // Screen (when open, rotated from lid)
  const screenGroup = new THREE.Group();
  screenGroup.name = 'screen-group';

  const screenGeo = new THREE.PlaneGeometry(w * 0.9, hOpenScreen);
  const screenMat = new THREE.MeshStandardMaterial({ color: SCREEN_BLACK, emissive: 0x050505, emissiveIntensity: 0.2 });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.name = 'screen';
  screenGroup.add(screen);

  // Screen bezel
  const bezelGeo = new THREE.BoxGeometry(w * 0.94, hOpenScreen * 1.02, d * 0.08);
  const bezelMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.name = 'screen-bezel';
  screenGroup.add(bezel);

  // Webcam notch (top center)
  const webcamGeo = new THREE.CylinderGeometry(0.003, 0.003, d * 0.02, 8);
  const webcamMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
  const webcam = new THREE.Mesh(webcamGeo, webcamMat);
  webcam.name = 'webcam';
  webcam.position.set(0, hOpenScreen / 2 - 0.02, d * 0.05);
  screenGroup.add(webcam);

  // Attach screen group to lid position (rotated 90 degrees up)
  screenGroup.position.set(0, -hClosed / 2 + hOpenScreen / 2, d / 2);
  screenGroup.rotation.x = -Math.PI / 2;
  group.add(screenGroup);

  return group;
}
