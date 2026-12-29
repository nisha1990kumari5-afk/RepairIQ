/**
 * Lenovo ThinkPad T14 Gen 3 — original procedural 3D model.
 * Based on Lenovo public specifications: 315.6 × 221.7 × 17.9 mm, 1.48 kg.
 * ThinkPad TrackPoint (red dot), TrackPoint buttons, USB-C, USB-A, HDMI.
 * Labelled as illustrative reconstruction — not an exact manufacturer model.
 */
import * as THREE from 'three';

const BLACK = 0x1a1a1a;
const DARK_GRAY = 0x2a2a2a;
const RED_TRACKPOINT = 0xd80000;
const SCREEN_BLACK = 0x0a0a0a;

export function createThinkPadT14() {
  const group = new THREE.Group();
  group.name = 'ThinkPadT14';

  const scale = 0.025;
  const w = 315.6 * scale;
  const d = 221.7 * scale;
  const hClosed = 17.9 * scale;
  const hOpenScreen = 180 * scale;

  // Base chassis
  const baseGeo = new THREE.BoxGeometry(w, d, hClosed);
  const baseMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.6, metalness: 0.2 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.name = 'base';
  base.position.y = hClosed / 2;
  group.add(base);

  // Keyboard deck
  const keyboardDeckGeo = new THREE.BoxGeometry(w * 0.95, d * 0.85, hClosed * 0.3);
  const keyboardDeckMat = new THREE.MeshStandardMaterial({ color: DARK_GRAY, roughness: 0.6, metalness: 0.2 });
  const keyboardDeck = new THREE.Mesh(keyboardDeckGeo, keyboardDeckMat);
  keyboardDeck.name = 'keyboard-deck';
  keyboardDeck.position.set(0, hClosed - hClosed * 0.15, 0);
  group.add(keyboardDeck);

  // Trackpad
  const trackpadGeo = new THREE.BoxGeometry(w * 0.28, d * 0.22, hClosed * 0.05);
  const trackpadMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.5, metalness: 0.3 });
  const trackpad = new THREE.Mesh(trackpadGeo, trackpadMat);
  trackpad.name = 'trackpad';
  trackpad.position.set(0, hClosed - 0.006, d * 0.32);
  group.add(trackpad);

  // TrackPoint buttons (3 buttons above trackpad)
  const btnGeo = new THREE.BoxGeometry(w * 0.04, d * 0.015, hClosed * 0.04);
  const btnMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.6, metalness: 0.3 });
  const btnLeft = new THREE.Mesh(btnGeo, btnMat);
  btnLeft.name = 'trackpoint-btn-left';
  btnLeft.position.set(-w * 0.05, hClosed - 0.01, d * 0.3);
  group.add(btnLeft);

  const btnMid = new THREE.Mesh(btnGeo, btnMat);
  btnMid.name = 'trackpoint-btn-mid';
  btnMid.position.set(0, hClosed - 0.01, d * 0.3);
  group.add(btnMid);

  const btnRight = new THREE.Mesh(btnGeo, btnMat);
  btnRight.name = 'trackpoint-btn-right';
  btnRight.position.set(w * 0.05, hClosed - 0.01, d * 0.3);
  group.add(btnRight);

  // TrackPoint red dot
  const trackpointGeo = new THREE.SphereGeometry(0.004, 8, 8);
  const trackpointMat = new THREE.MeshStandardMaterial({ color: RED_TRACKPOINT, roughness: 0.3 });
  const trackpoint = new THREE.Mesh(trackpointGeo, trackpointMat);
  trackpoint.name = 'trackpoint';
  trackpoint.position.set(0, hClosed - 0.008, d * 0.3);
  group.add(trackpoint);

  // USB-C port (left side)
  const portGeo = new THREE.BoxGeometry(d * 0.06, d * 0.04, hClosed * 0.8);
  const portMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const usbC = new THREE.Mesh(portGeo, portMat);
  usbC.name = 'usb-c-port';
  usbC.rotation.z = Math.PI / 2;
  usbC.position.set(-w / 2 - 0.001, hClosed / 2, -d * 0.3);
  group.add(usbC);

  // USB-A port (left side)
  const usbAGeo = new THREE.BoxGeometry(d * 0.05, d * 0.035, hClosed * 0.7);
  const usbAMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const usbA = new THREE.Mesh(usbAGeo, usbAMat);
  usbA.name = 'usb-a-port';
  usbA.rotation.z = Math.PI / 2;
  usbA.position.set(-w / 2 - 0.001, hClosed / 2, -d * 0.1);
  group.add(usbA);

  // HDMI port (right side)
  const hdmiGeo = new THREE.BoxGeometry(d * 0.07, d * 0.05, hClosed * 0.8);
  const hdmiMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const hdmi = new THREE.Mesh(hdmiGeo, hdmiMat);
  hdmi.name = 'hdmi-port';
  hdmi.rotation.z = Math.PI / 2;
  hdmi.position.set(w / 2 + 0.001, hClosed / 2, d * 0.2);
  group.add(hdmi);

  // Ethernet (right side)
  const ethGeo = new THREE.BoxGeometry(d * 0.06, d * 0.045, hClosed * 0.8);
  const ethMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const eth = new THREE.Mesh(ethGeo, ethMat);
  eth.name = 'ethernet-port';
  eth.rotation.z = Math.PI / 2;
  eth.position.set(w / 2 + 0.001, hClosed / 2, d * 0.4);
  group.add(eth);

  // Headphone jack (right side)
  const jackGeo = new THREE.CylinderGeometry(d * 0.025, d * 0.025, hClosed * 0.8, 12);
  const jackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.8 });
  const headphoneJack = new THREE.Mesh(jackGeo, jackMat);
  headphoneJack.name = 'headphone-jack';
  headphoneJack.rotation.z = Math.PI / 2;
  headphoneJack.position.set(w / 2 + 0.001, hClosed / 2, d * 0.05);
  group.add(headphoneJack);

  // Lid
  const lidGeo = new THREE.BoxGeometry(w, d, hClosed);
  const lidMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.6, metalness: 0.2 });
  const lid = new THREE.Mesh(lidGeo, lidMat);
  lid.name = 'lid';
  lid.position.y = -hClosed / 2;
  group.add(lid);

  // ThinkPad logo on lid
  const logoGeo = new THREE.BoxGeometry(w * 0.05, hClosed * 0.04, 0.002);
  const logoMat = new THREE.MeshStandardMaterial({ color: RED_TRACKPOINT, roughness: 0.8 });
  const logo = new THREE.Mesh(logoGeo, logoMat);
  logo.name = 'thinkpad-logo';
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
  const bezelMat = new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.6, metalness: 0.2 });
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
