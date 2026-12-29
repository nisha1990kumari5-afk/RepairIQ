/**
 * Catalogue — device/problem listings and search aliases only.
 * No repair instructions live here; guides live in guides.js.
 * Device records are stored in catalog-data.js (compressed at build time).
 */
import { DEVICES } from './catalog-data.js';

export { DEVICES };

export const CATALOG_IS_PREVIEW = true;

export const CATALOG_NOTICE =
  'Catalogue preview: 9 devices and 33 listed problems. Guides are pending human verification; problems without a guide show honest unavailable states.';

export const CATEGORY_ALIASES = {
  phones: ['phone', 'smartphone', 'mobile', 'handset'],
  laptops: ['laptop', 'notebook', 'computer'],
  headphones: ['headphone', 'headset', 'earbuds', 'earphones']
};

export const CATEGORIES = [
  {
    id: 'phones',
    label: 'Phones',
    code: 'PH',
    blurb: 'Screen, battery, and charging-port issues on popular handsets.'
  },
  {
    id: 'laptops',
    label: 'Laptops',
    code: 'LT',
    blurb: 'Battery, keyboard, display, thermals, and storage servicing.'
  },
  {
    id: 'headphones',
    label: 'Headphones',
    code: 'HP',
    blurb: 'Ear pads, batteries, and charging faults on popular cans.'
  }
];

export const PROBLEM_COUNT = DEVICES.reduce((sum, device) => sum + device.problems.length, 0);
