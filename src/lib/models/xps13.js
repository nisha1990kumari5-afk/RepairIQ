/**
 * Dell XPS 13 (9310) — original procedural 3D model.
 * Based on Dell public specifications: 296.4 × 190.6 × 1.58–1.73 cm, 1.25 kg.
 * InfinityEdge display, two Thunderbolt 4 ports, microSD card reader.
 * Labelled as illustrative reconstruction — not an exact manufacturer model.
 */
import * as THREE from 'three';

const ALUMINUM = 0xb0b7bd;
const DARK_ALUMINUM = 0x8e9ea3;
const SCREEN_BLACK = 0x0a0a0a;
const KEY_BLACK = 0x1a1a1a;

export function createDellXPS13() {
  const group = new THREE.Group();
  group.name = 'DellXPS13';

  const scale = 0.025;
  const w = 296.4 * scale;
  const d = 190.6 * scale;
  const hClosed = 17.3 * scale;
  const hOpenScreen = 180 * scale;

  // Base chassis
  const baseGeo = new THREE.BoxGeometry(w, d, hClosed);
  const baseMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.name = 'base';
  base.position.y = hClosed / 2;
  group.add(base);

  // Keyboard deck
  const keyboardDeckGeo = new THREE.BoxGeometry(w * 0.95, d * 0.85, hClosed * 0.3);
  const keyboardDeckMat = new THREE.MeshStandardMaterial({ color: DARK_ALUMINUM, roughness: 0.5, metalness: 0.5 });
  const keyboardDeck = new THREE.Mesh(keyboardDeckGeo, keyboardDeckMat);
  keyboardDeck.name = 'keyboard-deck';
  keyboardDeck.position.set(0, hClosed - hClosed * 0.15, 0);
  group.add(keyboardDeck);

  // Trackpad
  const trackpadGeo = new THREE.BoxGeometry(w * 0.32, d * 0.25, hClosed * 0.05);
  const trackpadMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.3, metalness: 0.7 });
  const trackpad = new THREE.Mesh(trackpadGeo, trackpadMat);
  trackpad.name = 'trackpad';
  trackpad.position.set(0, hClosed - 0.006, d * 0.32);
  group.add(trackpad);

  // Thunderbolt 4 ports (two on left, one on right)
  const portGeo = new THREE.BoxGeometry(d * 0.06, d * 0.04, hClosed * 0.8);
  const portMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const tb1 = new THREE.Mesh(portGeo, portMat);
  tb1.name = 'thunderbolt-4-1';
  tb1.rotation.z = Math.PI / 2;
  tb1.position.set(-w * 0.28, hClosed / 2, -d * 0.4);
  group.add(tb1);

  const tb2 = new THREE.Mesh(portGeo, portMat);
  tb2.name = 'thunderbolt-4-2';
  tb2.rotation.z = Math.PI / 2;
  tb2.position.set(-w * 0.15, hClosed / 2, -d * 0.4);
  group.add(tb2);

  const tb3 = new THREE.Mesh(portGeo, portMat);
  tb3.name = 'thunderbolt-4-3';
  tb3.rotation.z = Math.PI / 2;
  tb3.position.set(w / 2 + 0.001, hClosed / 2, d * 0.3);
  group.add(tb3);

  // microSD card reader (left side)
  const sdGeo = new THREE.BoxGeometry(d * 0.05, d * 0.035, hClosed * 0.6);
  const sdMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const sdReader = new THREE.Mesh(sdGeo, sdMat);
  sdReader.name = 'microsd-reader';
  sdReader.rotation.z = Math.PI / 2;
  sdReader.position.set(-w / 2 - 0.001, hClosed / 2, -d * 0.15);
  group.add(sdReader);

  // Headphone jack (right side)
  const jackGeo = new THREE.CylinderGeometry(d * 0.025, d * 0.025, hClosed * 0.8, 12);
  const jackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const headphoneJack = new THREE.Mesh(jackGeo, jackMat);
  headphoneJack.name = 'headphone-jack';
  headphoneJack.rotation.z = Math.PI / 2;
  headphoneJack.position.set(w / 2 + 0.001, hClosed / 2, d * 0.1);
  group.add(headphoneJack);

  // Lid
  const lidGeo = new THREE.BoxGeometry(w, d, hClosed);
  const lidMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const lid = new THREE.Mesh(lidGeo, lidMat);
  lid.name = 'lid';
  lid.position.y = -hClosed / 2;
  group.add(lid);

  // Dell logo on lid
  const logoGeo = new THREE.BoxGeometry(w * 0.04, hClosed * 0.03, 0.002);
  const logoMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.8 });
  const logo = new THREE.Mesh(logoGeo, logoMat);
  logo.name = 'dell-logo';
  logo.rotation.x = Math.PI / 2;
  logo.position.set(0, -hClosed / 2 - 0.001, 0);
  group.add(logo);

  // Screen
  const screenGroup = new THREE.Group();
  screenGroup.name = 'screen-group';

  const screenGeo = new THREE.PlaneGeometry(w * 0.88, hOpenScreen);
  const screenMat = new THREE.MeshStandardMaterial({ color: SCREEN_BLACK, emissive: 0x050505, emissiveIntensity: 0.2 });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.name = 'screen';
  screenGroup.add(screen);

  const bezelGeo = new THREE.BoxGeometry(w * 0.92, hOpenScreen * 1.02, d * 0.08);
  const bezelMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.name = 'screen-bezel';
  screenGroup.add(bezel);

  // Webcam (top center)
  const webcamGeo = new THREE.CylinderGeometry(0.003, 0.003, d * 0.02, 8);
  const webcamMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
  const webcam = new THREE.Mesh(webcamGeo, webcamMat);
  webcam.name = 'webcam';
  webcam.position.set(0, hOpenScreen / 2 - 0.02, d * 0.05);
  screenGroup.add(webcam);

  screenGroup.position.set(0, -hClosed / 2 + hOpenScreen / 2, d / 2);
  screenGroup.rotation.x = -Math.PI / 2;
  group.add(screenGroup);

  return group;
}
