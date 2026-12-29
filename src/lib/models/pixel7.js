/**
 * Google Pixel 7 — original procedural 3D model.
 * Based on Google public specifications: 155.6 × 73.2 × 8.7 mm, 197 g.
 * Distinctive camera bar across back, USB-C port, centered punch-hole.
 * Labelled as illustrative reconstruction — not an exact manufacturer model.
 */
import * as THREE from 'three';

const METAL = 0x8e9ea3;
const GLASS = 0x1a1a1a;
const ALUMINUM = 0xb0b7bd;
const PORT_BLACK = 0x0a0a0a;

export function createPixel7() {
  const group = new THREE.Group();
  group.name = 'Pixel7';

  const scale = 0.025;
  const w = 73.2 * scale;
  const h = 155.6 * scale;
  const d = 8.7 * scale;

  // Main body
  const bodyGeo = new THREE.BoxGeometry(w, h, d);
  const bodyMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.name = 'body';
  group.add(body);

  // Front glass
  const glassGeo = new THREE.BoxGeometry(w * 0.88, h * 0.82, d * 0.12);
  const glassMat = new THREE.MeshStandardMaterial({ color: GLASS, roughness: 0.1, metalness: 0.1 });
  const frontGlass = new THREE.Mesh(glassGeo, glassMat);
  frontGlass.name = 'front-glass';
  frontGlass.position.set(0, 0, d / 2 + 0.006);
  group.add(frontGlass);

  // Screen
  const screenGeo = new THREE.PlaneGeometry(w * 0.83, h * 0.74);
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x111111, emissiveIntensity: 0.3 });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.name = 'screen';
  screen.position.set(0, 0, d / 2 + 0.019);
  group.add(screen);

  // Center punch-hole camera
  const punchHoleGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.002, 12);
  const punchHoleMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
  const punchHole = new THREE.Mesh(punchHoleGeo, punchHoleMat);
  punchHole.name = 'punch-hole-camera';
  punchHole.position.set(0, h * 0.395, d / 2 + 0.021);
  group.add(punchHole);

  // Back glass
  const backGlassGeo = new THREE.BoxGeometry(w * 0.88, h * 0.82, d * 0.12);
  const backGlassMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.15, metalness: 0.1 });
  const backGlass = new THREE.Mesh(backGlassGeo, backGlassMat);
  backGlass.name = 'back-glass';
  backGlass.position.set(0, 0, -(d / 2 + 0.006));
  group.add(backGlass);

  // Camera bar (distinctive Pixel 7 feature - horizontal bar across back)
  const cameraBarGeo = new THREE.BoxGeometry(w * 0.98, h * 0.22, d * 0.15);
  const cameraBarMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3, metalness: 0.2 });
  const cameraBar = new THREE.Mesh(cameraBarGeo, cameraBarMat);
  cameraBar.name = 'camera-bar';
  cameraBar.position.set(0, -h * 0.39, -(d / 2 + 0.09));
  group.add(cameraBar);

  // Camera lenses within bar (2 lenses + flash)
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.05, metalness: 0.9 });
  const lens1 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.005, 16), lensMat);
  lens1.name = 'camera-lens-1';
  lens1.rotation.x = Math.PI / 2;
  lens1.position.set(-w * 0.22, -h * 0.39, -(d / 2 + 0.097));
  group.add(lens1);

  const lens2 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.005, 16), lensMat);
  lens2.name = 'camera-lens-2';
  lens2.rotation.x = Math.PI / 2;
  lens2.position.set(w * 0.22, -h * 0.39, -(d / 2 + 0.097));
  group.add(lens2);

  // Flash on camera bar
  const flashGeo = new THREE.BoxGeometry(0.01, 0.004, 0.002);
  const flashMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x444444 });
  const flash = new THREE.Mesh(flashGeo, flashMat);
  flash.name = 'flash';
  flash.position.set(0, -h * 0.39, -(d / 2 + 0.097));
  group.add(flash);

  // USB-C port (bottom)
  const portGeo = new THREE.BoxGeometry(w * 0.12, d * 0.05, 0.004);
  const portMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.8 });
  const usbPort = new THREE.Mesh(portGeo, portMat);
  usbPort.name = 'usb-c-port';
  usbPort.rotation.z = Math.PI / 2;
  usbPort.position.set(0, h * 0.44, d / 2 + 0.002);
  group.add(usbPort);

  // Speaker grille (bottom)
  const speakerGeo = new THREE.BoxGeometry(w * 0.6, h * 0.015, d * 0.03);
  const speakerMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.9 });
  const speaker = new THREE.Mesh(speakerGeo, speakerMat);
  speaker.name = 'speaker-bottom';
  speaker.position.set(0, h * 0.465, d / 2 + 0.016);
  group.add(speaker);

  // Volume buttons (right side)
  const btnGeo = new THREE.BoxGeometry(d * 0.5, h * 0.025, d * 0.03);
  const btnMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const volUp = new THREE.Mesh(btnGeo, btnMat);
  volUp.name = 'volume-up';
  volUp.position.set(w / 2 + 0.001, h * 0.18, 0);
  group.add(volUp);

  const volDown = new THREE.Mesh(btnGeo, btnMat);
  volDown.name = 'volume-down';
  volDown.position.set(w / 2 + 0.001, h * 0.10, 0);
  group.add(volDown);

  // Side button / power (right side)
  const sideBtnGeo = new THREE.BoxGeometry(d * 0.5, h * 0.035, d * 0.03);
  const sideBtn = new THREE.Mesh(sideBtnGeo, btnMat);
  sideBtn.name = 'side-button';
  sideBtn.position.set(w / 2 + 0.001, h * 0.02, 0);
  group.add(sideBtn);

  // Earpiece (top)
  const earpieceGeo = new THREE.BoxGeometry(w * 0.18, h * 0.012, d * 0.03);
  const earpiece = new THREE.Mesh(earpieceGeo, speakerMat);
  earpiece.name = 'earpiece';
  earpiece.position.set(0, h * 0.42, d / 2 + 0.016);
  group.add(earpiece);

  return group;
}
