/**
 * Device-specific 3D models for REPAIRIQ v5.0 premium visuals.
 *
 * All models are original procedural Three.js geometry created from public
 * manufacturer specifications and teardown references. They are labelled as
 * illustrative reconstructions — not exact manufacturer models.
 *
 * Each model exports a createDeviceModel(deviceId) function that returns a
 * THREE.Group with named meshes for component selection/highlighting.
 *
 * No GLB files — all geometry is code-based to keep the entry under budget.
 * Models are lazy-loaded per device.
 */
import * as THREE from 'three';

import { createIPhone13 } from './iphone13.js';
import { createGalaxyS23 } from './galaxys23.js';
import { createPixel7 } from './pixel7.js';
import { createMacBookAirM1 } from './mba-m1.js';
import { createDellXPS13 } from './xps13.js';
import { createThinkPadT14 } from './t14.js';
import { createAirPodsPro2 } from './airpods2.js';
import { createSonyWH1000XM5 } from './xm5.js';
import { createBoseQC45 } from './qc45.js';

const MODEL_FACTORIES = {
  'apple-iphone-13': createIPhone13,
  'samsung-galaxy-s23': createGalaxyS23,
  'google-pixel-7': createPixel7,
  'apple-macbook-air-m1': createMacBookAirM1,
  'dell-xps-13': createDellXPS13,
  'lenovo-thinkpad-t14': createThinkPadT14,
  'apple-airpods-pro-2': createAirPodsPro2,
  'sony-wh-1000xm5': createSonyWH1000XM5,
  'bose-qc-45': createBoseQC45,
};

const DEVICE_INFO = {
  'apple-iphone-13': { name: 'iPhone 13', brand: 'Apple', category: 'phones' },
  'samsung-galaxy-s23': { name: 'Galaxy S23', brand: 'Samsung', category: 'phones' },
  'google-pixel-7': { name: 'Pixel 7', brand: 'Google', category: 'phones' },
  'apple-macbook-air-m1': { name: 'MacBook Air M1', brand: 'Apple', category: 'laptops' },
  'dell-xps-13': { name: 'XPS 13', brand: 'Dell', category: 'laptops' },
  'lenovo-thinkpad-t14': { name: 'ThinkPad T14', brand: 'Lenovo', category: 'laptops' },
  'apple-airpods-pro-2': { name: 'AirPods Pro 2', brand: 'Apple', category: 'headphones' },
  'sony-wh-1000xm5': { name: 'WH-1000XM5', brand: 'Sony', category: 'headphones' },
  'bose-qc-45': { name: 'QuietComfort 45', brand: 'Bose', category: 'headphones' },
};

export function getDeviceInfo(deviceId) {
  return DEVICE_INFO[deviceId] || null;
}

export function createDeviceModel(deviceId) {
  const factory = MODEL_FACTORIES[deviceId];
  if (!factory) return null;
  return factory();
}

export const SUPPORTED_DEVICE_IDS = Object.keys(MODEL_FACTORIES);
