/**
 * Samsung Galaxy S23 — original procedural 3D model.
 * Based on Samsung public specifications: 146.3 × 70.9 × 7.6 mm, 168 g.
 * USB-C port, single camera module with three lenses, volume/power buttons.
 * Labelled as illustrative reconstruction — not an exact manufacturer model.
 */
import * as THREE from 'three';

const METAL = 0x8e9ea3;
const GLASS = 0x1a1a1a;
const ALUMINUM = 0xb0b7bd;
const PORT_BLACK = 0x0a0a0a;

export function createGalaxyS23() {
  const group = new THREE.Group();
  group.name = 'GalaxyS23';

  const scale = 0.025;
  const w = 70.9 * scale;
  const h = 146.3 * scale;
  const d = 7.6 * scale;

  // Main body
  const bodyGeo = new THREE.BoxGeometry(w, h, d);
  const bodyMat = new THREE.MeshStandardMaterial({ color: ALUMINUM, roughness: 0.4, metalness: 0.6 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.name = 'body';
  group.add(body);

  // Front glass
  const glassGeo = new THREE.BoxGeometry(w * 0.90, h * 0.86, d * 0.12);
  const glassMat = new THREE.MeshStandardMaterial({ color: GLASS, roughness: 0.1, metalness: 0.1 });
  const frontGlass = new THREE.Mesh(glassGeo, glassMat);
  frontGlass.name = 'front-glass';
  frontGlass.position.set(0, 0, d / 2 + 0.006);
  group.add(frontGlass);

  // Screen
  const screenGeo = new THREE.PlaneGeometry(w * 0.85, h * 0.76);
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
  const backGlassGeo = new THREE.BoxGeometry(w * 0.90, h * 0.86, d * 0.12);
  const backGlassMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.15, metalness: 0.1 });
  const backGlass = new THREE.Mesh(backGlassGeo, backGlassMat);
  backGlass.name = 'back-glass';
  backGlass.position.set(0, 0, -(d / 2 + 0.006));
  group.add(backGlass);

  // Camera module (top-left, three lenses in vertical line)
  const cameraModuleGeo = new THREE.BoxGeometry(w * 0.18, h * 0.16, d * 0.09);
  const cameraModuleMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3 });
  const cameraModule = new THREE.Mesh(cameraModuleGeo, cameraModuleMat);
  cameraModule.name = 'camera-module';
  cameraModule.position.set(-w * 0.32, -h * 0.36, -(d / 2 + 0.055));
  group.add(cameraModule);

  // Three camera lenses (vertical arrangement)
  const lensMat = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.05, metalness: 0.9 });
  const lensPositions = [
    [-w * 0.32, -h * 0.30],
    [-w * 0.32, -h * 0.36],
    [-w * 0.32, -h * 0.42],
  ];
  lensPositions.forEach(([x, y], i) => {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.005, 16), lensMat);
    lens.name = `camera-lens-${i + 1}`;
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, y, -(d / 2 + 0.062));
    group.add(lens);
  });

  // USB-C port (bottom, oval)
  const portCurve = new THREE.Shape();
  portCurve.absarc(0, 0, w * 0.06, 0, Math.PI * 2);
  const portGeo = new THREE.ExtrudeGeometry(portCurve, { depth: 0.003, bevelEnabled: false });
  const portMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.8 });
  const usbPort = new THREE.Mesh(portGeo, portMat);
  usbPort.name = 'usb-c-port';
  usbPort.rotation.x = Math.PI / 2;
  usbPort.position.set(0, h * 0.43, d / 2 + 0.002);
  group.add(usbPort);

  // Speaker grille (bottom)
  const speakerGeo = new THREE.BoxGeometry(w * 0.55, h * 0.015, d * 0.03);
  const speakerMat = new THREE.MeshStandardMaterial({ color: PORT_BLACK, roughness: 0.9 });
  const speaker = new THREE.Mesh(speakerGeo, speakerMat);
  speaker.name = 'speaker-bottom';
  speaker.position.set(0, h * 0.455, d / 2 + 0.016);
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

  // Side button / power (right side, below volume)
  const sideBtnGeo = new THREE.BoxGeometry(d * 0.5, h * 0.035, d * 0.03);
  const sideBtn = new THREE.Mesh(sideBtnGeo, btnMat);
  sideBtn.name = 'side-button';
  sideBtn.position.set(w / 2 + 0.001, h * 0.02, 0);
  group.add(sideBtn);

  // Earpiece (top)
  const earpieceGeo = new THREE.BoxGeometry(w * 0.2, h * 0.012, d * 0.03);
  const earpiece = new THREE.Mesh(earpieceGeo, speakerMat);
  earpiece.name = 'earpiece';
  earpiece.position.set(0, h * 0.415, d / 2 + 0.016);
  group.add(earpiece);

  return group;
}
