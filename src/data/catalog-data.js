/** Catalogue device/problem data. Compressed at build time by vite.config.js. */
export const DEVICES = [
  {
    id: 'apple-iphone-13',
    name: 'iPhone 13',
    brand: 'Apple',
    model: 'iPhone 13',
    category: 'phones',
    aliases: ['iphone13', 'iphone 13', 'apple iphone 13', 'iphone'],
    tagline: '2021 flagship, 6.1-inch Super Retina XDR.',
    keywords: ['apple', 'iphone', 'ios', 'screen', 'battery', 'lightning'],
    problems: [
      { id: 'p-iphone13-screen', title: 'Screen replacement', severity: 'high', aliases: ['screen', 'display', 'cracked screen', 'broken screen'] },
      { id: 'p-iphone13-battery', title: 'Battery replacement', severity: 'medium', aliases: ['battery', 'battery life', 'wont hold charge', 'battery drain'] },
      { id: 'p-iphone13-port', title: 'Charging port issue', severity: 'medium', aliases: ['charging', 'wont charge', 'not charging', 'charging slowly', 'charger'] }
    ]
  },
  {
    id: 'samsung-galaxy-s23',
    name: 'Samsung Galaxy S23',
    brand: 'Samsung',
    model: 'Galaxy S23',
    category: 'phones',
    aliases: ['galaxy s23', 'samsung s23', 's23', 'galaxy'],
    tagline: '2023 flagship, 6.1-inch AMOLED.',
    keywords: ['samsung', 'galaxy', 'android', 'amoled', 'usb-c', 'battery'],
    problems: [
      { id: 'p-galaxys23-screen', title: 'Screen replacement', severity: 'high', aliases: ['screen', 'display', 'cracked screen'] },
      { id: 'p-galaxys23-battery', title: 'Battery replacement', severity: 'medium', aliases: ['battery', 'battery life'] },
      { id: 'p-galaxys23-port', title: 'Charging port issue', severity: 'medium', aliases: ['charging', 'wont charge', 'not charging', 'charger'] }
    ]
  },
  {
    id: 'google-pixel-7',
    name: 'Google Pixel 7',
    brand: 'Google',
    model: 'Pixel 7',
    category: 'phones',
    aliases: ['pixel7', 'pixel 7', 'google pixel', 'pixel'],
    tagline: '2022 handset with Tensor G2.',
    keywords: ['google', 'pixel', 'android', 'tensor', 'usb-c', 'display'],
    problems: [
      { id: 'p-pixel7-screen', title: 'Screen replacement', severity: 'high', aliases: ['screen', 'display', 'cracked screen'] },
      { id: 'p-pixel7-battery', title: 'Battery replacement', severity: 'medium', aliases: ['battery', 'battery life'] },
      { id: 'p-pixel7-port', title: 'Charging port issue', severity: 'medium', aliases: ['charging', 'wont charge', 'not charging', 'charger'] }
    ]
  },
  {
    id: 'apple-macbook-air-m1',
    name: 'MacBook Air M1',
    brand: 'Apple',
    model: 'MacBook Air (M1, 2020)',
    category: 'laptops',
    aliases: ['macbook air', 'macbook air m1', 'mba m1', 'mba', 'mac air'],
    tagline: 'Fanless 13-inch laptop with Apple silicon.',
    keywords: ['apple', 'macbook', 'air', 'm1', 'macos', 'ssd', 'keyboard'],
    problems: [
      { id: 'p-mba-m1-battery', title: 'Battery replacement', severity: 'medium', aliases: ['battery', 'battery life'] },
      { id: 'p-mba-m1-keyboard', title: 'Keyboard replacement', severity: 'medium', aliases: ['keyboard', 'keys'] },
      { id: 'p-mba-m1-display', title: 'Display issue', severity: 'high', aliases: ['display', 'screen', 'flicker'] },
      { id: 'p-mba-m1-fan', title: 'Cooling / thermal check', severity: 'low', aliases: ['fan', 'cooling', 'noise'] },
      { id: 'p-mba-m1-ssd', title: 'SSD service', severity: 'low', aliases: ['ssd', 'storage', 'drive'] }
    ]
  },
  {
    id: 'dell-xps-13',
    name: 'Dell XPS 13',
    brand: 'Dell',
    model: 'XPS 13 (9310)',
    category: 'laptops',
    aliases: ['xps', 'xps 13', 'xps13', 'dell xps 13'],
    tagline: '13-inch Windows ultrabook.',
    keywords: ['dell', 'xps', 'windows', 'intel', 'ssd', 'keyboard', 'fan'],
    problems: [
      { id: 'p-xps13-battery', title: 'Battery replacement', severity: 'medium', aliases: ['battery', 'battery life'] },
      { id: 'p-xps13-keyboard', title: 'Keyboard replacement', severity: 'medium', aliases: ['keyboard', 'keys'] },
      { id: 'p-xps13-display', title: 'Display issue', severity: 'high', aliases: ['display', 'screen', 'flicker'] },
      { id: 'p-xps13-fan', title: 'Fan cleaning', severity: 'low', aliases: ['fan', 'cooling', 'noise'] },
      { id: 'p-xps13-ssd', title: 'SSD upgrade', severity: 'low', aliases: ['ssd', 'storage', 'drive'] }
    ]
  },
  {
    id: 'lenovo-thinkpad-t14',
    name: 'ThinkPad T14',
    brand: 'Lenovo',
    model: 'ThinkPad T14 Gen 3',
    category: 'laptops',
    aliases: ['thinkpad', 'thinkpad t14', 't14', 'lenovo t14'],
    tagline: 'Business 14-inch workhorse.',
    keywords: ['lenovo', 'thinkpad', 't14', 'windows', 'ssd', 'keyboard', 'ram'],
    problems: [
      { id: 'p-t14-battery', title: 'Battery replacement', severity: 'medium', aliases: ['battery', 'battery life'] },
      { id: 'p-t14-keyboard', title: 'Keyboard replacement', severity: 'medium', aliases: ['keyboard', 'keys'] },
      { id: 'p-t14-display', title: 'Display issue', severity: 'high', aliases: ['display', 'screen', 'flicker'] },
      { id: 'p-t14-fan', title: 'Fan cleaning', severity: 'low', aliases: ['fan', 'cooling', 'noise'] },
      { id: 'p-t14-ssd', title: 'SSD upgrade', severity: 'low', aliases: ['ssd', 'storage', 'drive'] }
    ]
  },
  {
    id: 'apple-airpods-pro-2',
    name: 'AirPods Pro (2nd gen)',
    brand: 'Apple',
    model: 'AirPods Pro 2',
    category: 'headphones',
    aliases: ['airpods pro', 'airpods pro 2', 'airpods pro 2nd gen', 'airpods 2'],
    tagline: 'ANC earbuds with charging case.',
    keywords: ['apple', 'airpods', 'earbuds', 'anc', 'case', 'bluetooth'],
    problems: [
      { id: 'p-airpods2-pads', title: 'Ear tip replacement', severity: 'low', aliases: ['ear pads', 'earpads', 'ear tips', 'cushion'] },
      { id: 'p-airpods2-battery', title: 'Battery service', severity: 'medium', aliases: ['battery', 'battery life'] },
      { id: 'p-airpods2-charge', title: 'Charging issue', severity: 'medium', aliases: ['charging', 'wont charge', 'not charging', 'case charging'] }
    ]
  },
  {
    id: 'sony-wh-1000xm5',
    name: 'Sony WH-1000XM5',
    brand: 'Sony',
    model: 'WH-1000XM5',
    category: 'headphones',
    aliases: ['xm5', 'wh-1000xm5', 'wh1000xm5', 'sony xm5'],
    tagline: 'Over-ear ANC headphones.',
    keywords: ['sony', 'wh-1000xm5', 'xm5', 'over-ear', 'anc', 'bluetooth'],
    problems: [
      { id: 'p-xm5-pads', title: 'Ear pad / cushion replacement', severity: 'low', aliases: ['ear pads', 'earpads', 'cushion'] },
      { id: 'p-xm5-battery', title: 'Battery service', severity: 'medium', aliases: ['battery', 'battery life'] },
      { id: 'p-xm5-charge', title: 'Charging issue', severity: 'medium', aliases: ['charging', 'wont charge', 'not charging'] }
    ]
  },
  {
    id: 'bose-qc-45',
    name: 'Bose QuietComfort 45',
    brand: 'Bose',
    model: 'QuietComfort 45',
    category: 'headphones',
    aliases: ['qc45', 'qc 45', 'quietcomfort', 'bose qc'],
    tagline: 'Over-ear ANC headphones.',
    keywords: ['bose', 'quietcomfort', 'qc45', 'over-ear', 'anc', 'bluetooth'],
    problems: [
      { id: 'p-qc45-pads', title: 'Ear pad / cushion replacement', severity: 'low', aliases: ['ear pads', 'earpads', 'cushion'] },
      { id: 'p-qc45-battery', title: 'Battery service', severity: 'medium', aliases: ['battery', 'battery life'] },
      { id: 'p-qc45-charge', title: 'Charging issue', severity: 'medium', aliases: ['charging', 'wont charge', 'not charging'] }
    ]
  }
];;
