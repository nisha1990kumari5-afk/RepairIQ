/**
 * iPhone 13 — original procedural 3D model.
 * Based on Apple public specifications: 146.7 × 71.5 × 7.65 mm, 174 g.
 * Diagonal camera arrangement (distinguishes from iPhone 12).
 * Lightning port, volume buttons, side button, speaker grille.
 * Labelled as illustrative reconstruction — not an exact manufacturer model.
 */
import * as THREE from 'three';

const METAL = 0x8e9ea3;
const GLASS = 0x1a1a1a;
const ALUMINUM = 0xb0b7bd;
const PORT_BLACK = 0x0a0a0a;

export function createIPhone13() {
  const group = new THREE.Group();
  group.name = 'iPhone13';

  const scale = 0.025; // mm to Three.js units
  const w = 71.5 * scale;  // 1.79
  const h = 146.7 * scale; // 3.67
  const d = 7.65 * scale;  // 0.19

  // Main body (aluminum frame)
  const bodyGeo = new THREE.BoxGeometry(w, h, d);
  const bodyMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.name = 'body';
  body.position.y = 0;
  group.add(body);

  // Front glass (screen + bezel)
  const glassGeo = new THREE.BoxGeometry(w * 0.92, h * 0.88, d * 0.12);
  const glassMat = new THREE.MeshStandardMaterial({ color: GLASS, roughness: 0.1, metalness: 0.1 });
  const frontGlass = new THREE.Mesh(glassGeo, glassMat);
  frontGlass.name = 'front-glass';
  frontGlass.position.set(0, 0, d / 2 + 0.006);
  group.add(frontGlass);

  // Screen area
  const screenGeo = new THREE.PlaneGeometry(w * 0.86, h * 0.78);
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x111111, emissiveIntensity: 0.3 });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.name = 'screen';
  screen.position.set(0, 0, d / 2 + 0.019);
  group.add(screen);

  // Notch
  const notchGeo = new THREE.BoxGeometry(w * 0.22, h * 0.06, d * 0.02);
  const notchMat = new THREE.MeshStandardMaterial({ color: GLASS, roughness: 0.1 });
  const notch = new THREE.Mesh(notchGeo, notchMat);
  notch.name = 'notch';
  notch.position.set(0, h * 0.39, d / 2 + 0.021);
  group.add(notch);

  // Back glass
  const backGlassGeo = new THREE.BoxGeometry(w * 0.92, h * 0.88, d * 0.12);
  const backGlassMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.15, metalness: 0.1 });
  const backGlass = new THREE.Mesh(backGlassGeo, backGlassMat);
  backGlass.name = 'back-glass';
  backGlass.position.set(0, 0, -(d / 2 + 0.006));
  group.add(backGlass);

  // Camera module (diagonal arrangement - iPhone 13 distinguishing feature)
  const cameraModuleGeo = new THREE.BoxGeometry(w * 0.34, h * 0.30, d * 0.08);
  const cameraModuleMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3 });
  const cameraModule = new THREE.Mesh(cameraModuleGeo, cameraModuleMat);
  cameraModule.name = 'camera-module';
  cameraModule.position.set(w * 0.28, -h * 0.32, -(d / 2 + 0.05));
  group.add(cameraModule);

  // Camera lenses (2, diagonal)
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.05, metalness: 0.9 });
  const lens1 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 16), lensMat);
  lens1.name = 'camera-lens-1';
  lens1.rotation.x = Math.PI / 2;
  lens1.position.set(w * 0.24, -h * 0.28, -(d / 2 + 0.056));
  group.add(lens1);

  const lens2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 16), lensMat);
  lens2.name = 'camera-lens-2';
  lens2.rotation.x = Math.PI / 2;
  lens2.position.set(w * 0.32, -h * 0.36, -(d / 2 + 0.056));
  group.add(lens2);

  // Flash
  const flashGeo = new THREE.BoxGeometry(0.008, 0.004, 0.002);
  const flashMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x444444 });
  const flash = new THREE.Mesh(flashGeo, flashMat);
  flash.name = 'flash';
  flash.position.set(w * 0.30, -h * 0.40, -(d / 2 + 0.056));
  group.add(flash);

  // Lightning port (bottom)
  const portGeo = new THREE.BoxGeometry(w * 0.12, d * 0.05, 0.004);
  const portMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.8 });
  const lightningPort = new THREE.Mesh(portGeo, portMat);
  lightningPort.name = 'lightning-port';
  lightningPort.rotation.z = Math.PI / 2;
  lightningPort.position.set(0, h * 0.43, d / 2 + 0.002);
  group.add(lightningPort);

  // Speaker grille (bottom)
  const speakerGeo = new THREE.BoxGeometry(w * 0.5, h * 0.015, d * 0.03);
  const speakerMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.9 });
  const speaker = new THREE.Mesh(speakerGeo, speakerMat);
  speaker.name = 'speaker-bottom';
  speaker.position.set(0, h * 0.45, d / 2 + 0.016);
  group.add(speaker);

  // Volume buttons (left side)
  const btnGeo = new THREE.BoxGeometry(d * 0.5, h * 0.025, d * 0.03);
  const btnMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const volUp = new THREE.Mesh(btnGeo, btnMat);
  volUp.name = 'volume-up';
  volUp.position.set(-w / 2 - 0.001, h * 0.18, 0);
  group.add(volUp);

  const volDown = new THREE.Mesh(btnGeo, btnMat);
  volDown.name = 'volume-down';
  volDown.position.set(-w / 2 - 0.001, h * 0.10, 0);
  group.add(volDown);

  // Silent switch (left side, above volume)
  const switchGeo = new THREE.BoxGeometry(d * 0.4, h * 0.015, d * 0.03);
  const silentSwitch = new THREE.Mesh(switchGeo, btnMat);
  silentSwitch.name = 'silent-switch';
  silentSwitch.position.set(-w / 2 - 0.001, h * 0.26, 0);
  group.add(silentSwitch);

  // Side button (right side)
  const sideBtnGeo = new THREE.BoxGeometry(d * 0.5, h * 0.035, d * 0.03);
  const sideBtn = new THREE.Mesh(sideBtnGeo, btnMat);
  sideBtn.name = 'side-button';
  sideBtn.position.set(w / 2 + 0.001, -h * 0.05, 0);
  group.add(sideBtn);

  // Speaker grille (top, earpiece)
  const earpieceGeo = new THREE.BoxGeometry(w * 0.18, h * 0.012, d * 0.03);
  const earpiece = new THREE.Mesh(earpieceGeo, speakerMat);
  earpiece.name = 'earpiece';
  earpiece.position.set(0, h * 0.41, d / 2 + 0.016);
  group.add(earpiece);

  return group;
}
