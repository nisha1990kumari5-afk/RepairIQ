/**
 * Reusable step illustrations (Milestone 3).
 * Original inline-SVG technical diagrams, built with createElementNS
 * (no innerHTML). Each guide step may carry:
 *   illustration: { kind, caption, alt }
 * Unknown/missing kinds render a text fallback — never a broken image.
 * Diagrams are original schematics for the supported devices (phones, laptop,
 * earbuds). Each depicts only actions traced to that device's manufacturer
 * source: no device opening, battery work, or tool insertion. The iPhone port
 * step shows NO insertion (crossed-out tool, port-down shake).
 * Layout contract: viewBox 0 0 320 200, labels <= 37 chars at 0.86rem
 * mono, all text inside the viewBox (checked by cdp-journey-test.py).
 */
const NS = 'http://www.w3.org/2000/svg';
let currentDeviceId = null;

function svgEl(tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  return n;
}
const line = (x1, y1, x2, y2, cls = 'illus-line') => svgEl('line', { x1, y1, x2, y2, class: cls });
const rect = (x, y, w, h, cls = 'illus-shape', rx = 4) => svgEl('rect', { x, y, width: w, height: h, rx, class: cls });
const txt = (x, y, s, cls = 'illus-text') => svgEl('text', { x, y, class: cls }, s);
const mid = (x, y, s) => svgEl('text', { x, y, class: 'illus-text illus-text-mid' }, s);
const circ = (cx, cy, r, cls = 'illus-shape') => svgEl('circle', { cx, cy, r, class: cls });
const path = (d, cls = 'illus-line') => svgEl('path', { d, class: cls, fill: 'none' });

function marker(svg, x, y, n) {
  svg.append(circ(x, y, 10, 'illus-marker'), txt(x, y + 4, String(n), 'illus-marker-text'));
}
function arrow(svg, x1, y1, x2, y2) {
  svg.append(path(`M${x1},${y1} L${x2},${y2} M${x2},${y2} l-7,-3 l2,7 Z`, 'illus-arrow'));
}
function phone(svg, x = 132, y = 26, w = 56, h = 118) {
  const isLightning = currentDeviceId === 'apple-iphone-13';
  svg.append(rect(x, y, w, h, 'illus-shape', 10), rect(x + 7, y + 12, w - 14, h - 30, 'illus-screen', 4));
  svg.append(rect(x + w / 2 - 9, y + 6, 18, 3, 'illus-fill', 2)); // speaker
  if (isLightning) {
    svg.append(rect(x + w / 2 - 6, y + h - 9, 12, 4, 'illus-port', 2));
    svg.append(line(x + w / 2 - 3, y + h - 7, x + w / 2 + 3, y + h - 7, 'illus-fill'));
  } else {
    svg.append(rect(x + w / 2 - 7, y + h - 8, 14, 5, 'illus-port', 2));
  }
}
const cable = (svg, d) => svg.append(path(d, 'illus-cable'));

// Generic dry brush (handle + bristles pointing right toward cx).
function brush(svg, x, y, cx) {
  svg.append(rect(x, y, 28, 8, 'illus-shape', 3), line(x + 28, y + 4, cx, y + 4, 'illus-line'));
  for (let i = 0; i < 5; i += 1) svg.append(line(cx - i * 2, y + 2 + i * 2, cx + 6, y + 2 + i * 2, 'illus-line'));
}
// USB-C wall power adapter (body + two USB-C ports).
function usbcAdapter(svg, x, y, w = 52, h = 62) {
  svg.append(rect(x, y, w, h, 'illus-shape', 6));
  svg.append(rect(x + w / 2 - 14, y + 16, 28, 8, 'illus-port', 3));
  svg.append(rect(x + w / 2 - 7, y + 40, 14, 4, 'illus-fill', 2));
}
// AirPods-style charging case (body, lid seam, status light, pairing button).
function caseShape(svg, x, y, w = 84, h = 66) {
  const isLightning = currentDeviceId === 'apple-airpods-pro-2';
  svg.append(rect(x, y, w, h, 'illus-shape', 12), line(x, y + h * 0.42, x + w, y + h * 0.42, 'illus-line'));
  svg.append(circ(x + w / 2, y + h + 6, 3.5, 'illus-fill'));
  svg.append(rect(x + 8, y + h * 0.6, 4, 16, 'illus-fill', 2));
  if (isLightning) {
    svg.append(rect(x + w / 2 - 6, y + h - 5, 12, 3, 'illus-port', 2));
    svg.append(line(x + w / 2 - 3, y + h - 4, x + w / 2 + 3, y + h - 4, 'illus-fill'));
  } else {
    svg.append(rect(x + w / 2 - 7, y + h - 6, 14, 4, 'illus-port', 2));
  }
}
// Open laptop: screen (lid) + base with trackpad.
function laptop(svg, x, y, w = 112, h = 60) {
  svg.append(rect(x, y, w, h, 'illus-shape', 6)); // lid
  svg.append(rect(x + 6, y + 6, w - 12, h - 16, 'illus-screen', 3)); // display
  svg.append(rect(x - 6, y + h, w + 12, 10, 'illus-shape', 3)); // base
  svg.append(rect(x + w / 2 - 14, y + h + 2, 28, 5, 'illus-fill', 2)); // trackpad hint
  if (currentDeviceId === 'lenovo-thinkpad-t14') {
    svg.append(circ(x + w / 2, y + h + 5, 2, 'illus-fill'));
    svg.append(circ(x + w / 2 - 6, y + h + 8, 1.5, 'illus-fill'));
    svg.append(circ(x + w / 2 + 6, y + h + 8, 1.5, 'illus-fill'));
  }
}

const DRAW = {
  // Step 1: inspect cable + adapter for damage.
  'inspect-cable'(s) {
    s.append(txt(12, 20, '1 Cable — check for fraying'), txt(12, 38, '2 Adapter — check bent prongs'));
    s.append(rect(22, 82, 36, 38, 'illus-shape', 3)); // adapter body
    s.append(line(32, 82, 32, 66, 'illus-line'), line(48, 82, 48, 66, 'illus-line')); // prongs
    cable(s, 'M58,100 C100,74 140,124 186,100 S252,82 282,112');
    s.append(rect(278, 104, 24, 14, 'illus-shape', 3)); // connector
    marker(s, 142, 76, 1); marker(s, 38, 56, 2);
    s.append(txt(12, 186, 'Damaged? Do not plug it in.'));
  },
  // Step 2: seat every connection firmly; try another outlet.
  'seat-outlet'(s) {
    s.append(txt(12, 20, '1 Seat every connection firmly'), txt(12, 38, '2 No charge? Try another outlet'));
    phone(s, 20, 58, 46, 98);
    cable(s, 'M43,158 C80,168 112,160 136,140');
    s.append(rect(128, 88, 60, 66, 'illus-shape', 4)); // wall outlet A
    s.append(rect(138, 114, 36, 28, 'illus-shape', 4)); // adapter plugged into A
    arrow(s, 194, 122, 234, 122); // swap to second outlet
    s.append(rect(240, 88, 54, 62, 'illus-shape', 4)); // wall outlet B
    s.append(circ(267, 108, 4, 'illus-fill'), circ(267, 130, 4, 'illus-fill'));
    marker(s, 94, 84, 1); marker(s, 212, 84, 2);
    s.append(txt(12, 186, 'Check for a charge indicator.'));
  },
  // Step 3: port DOWN, shake loose debris out. Tool crossed out — never insert.
  'clear-port'(s) {
    s.append(txt(12, 20, '1 Unplug. Tip phone port-down.'), txt(12, 38, '2 Gently shake out loose debris.'));
    // Phone tipped port-down on the left; debris falls to the soft surface.
    const g = svgEl('g', { transform: 'rotate(24 82 106)' });
    phone(g, 59, 58, 46, 94); s.append(g);
    s.append(circ(118, 140, 2.5, 'illus-fill'), circ(130, 152, 2.5, 'illus-fill'), circ(106, 150, 2.5, 'illus-fill'));
    s.append(line(22, 164, 186, 164, 'illus-line')); // soft surface
    s.append(txt(196, 168, 'soft surface'));
    marker(s, 140, 102, 1);
    // Crossed-out insertion tool on the right (deterrent only: what NOT to do).
    s.append(rect(262, 74, 30, 10, 'illus-shape', 3), line(262, 79, 244, 79, 'illus-line'));
    s.append(line(240, 58, 298, 100, 'illus-danger'), line(298, 58, 240, 100, 'illus-danger'));
    s.append(txt(150, 128, 'Never insert a tool'), txt(150, 146, 'or object in port.'));
    s.append(txt(12, 188, '3 Then plug in firmly.'));
  },
  // Step 4: leave charging undisturbed for 30 minutes.
  'wait-charge'(s) {
    s.append(txt(12, 20, 'Leave plugged in, undisturbed.'));
    phone(s, 48, 54, 48, 104);
    cable(s, 'M72,158 C104,170 140,164 166,148');
    s.append(circ(236, 92, 34, 'illus-shape')); // clock
    s.append(line(236, 92, 236, 70, 'illus-line'), line(236, 92, 252, 100, 'illus-line'));
    s.append(mid(236, 148, '30 minutes'));
    s.append(txt(12, 186, 'Then check for a charge indicator.'));
  },
  // Step 5: force-restart button sequence (labels left, enlarged phone right).
  'force-restart'(s) {
    s.append(txt(12, 20, 'Press 1 and 2 quickly, then hold 3.'));
    phone(s, 160, 48, 56, 130);
    s.append(rect(148, 76, 12, 22, 'illus-fill', 3), rect(148, 104, 12, 22, 'illus-fill', 3), rect(216, 90, 12, 30, 'illus-fill', 3));
    s.append(txt(16, 84, '1 Volume Up'), txt(16, 116, '2 Volume Down'), txt(234, 110, '3 Side'));
    arrow(s, 112, 80, 144, 80); arrow(s, 112, 112, 144, 112); arrow(s, 230, 105, 222, 105);
    s.append(txt(16, 188, 'Hold Side until Apple logo appears.'));
  },
  // Step 6: second 30-min charge, then decide (done vs service).
  'charge-decide'(s) {
    s.append(txt(12, 20, 'Charge 30 minutes again, then check.'));
    phone(s, 20, 58, 48, 100);
    cable(s, 'M44,158 C76,170 110,164 136,148');
    arrow(s, 126, 92, 164, 72); arrow(s, 126, 124, 156, 134);
    s.append(circ(184, 70, 15, 'illus-ok'), mid(184, 76, '✓'));
    s.append(rect(160, 120, 62, 28, 'illus-shape', 4), mid(191, 139, 'Service'));
    s.append(txt(204, 68, 'Charging / on'), txt(12, 186, 'No charge or power-on? Use service.'));
  },
  // Generic settings / diagnostics checklist. `d.device` picks the drawn
  // device (phone by default, laptop for the MacBook guide); `d.labels` are
  // the exact checklist lines drawn, so caption and alt can match them.
  'settings-check'(s, d) {
    s.append(txt(12, 20, 'Settings checklist'));
    if (d && d.device === 'laptop') laptop(s, 22, 42, 108, 62);
    else phone(s, 22, 42, 48, 112);
    const labels = d && Array.isArray(d.labels) && d.labels.length
      ? d.labels
      : ['Open settings', 'Review status', 'Follow result'];
    labels.forEach((label, i) => {
      const y = 72 + i * 36;
      s.append(circ(96, y - 4, 8, 'illus-ok'), mid(96, y, String(i + 1)), txt(112, y, label));
    });
  },
  // Port debris brush + crossed-out metal tool and liquid (Samsung soft-brush guidance).
  'brush-port'(s) {
    s.append(txt(12, 20, 'Dry soft brush only.'));
    phone(s, 96, 36, 52, 112);
    s.append(rect(120, 144, 28, 8, 'illus-port', 4));
    brush(s, 178, 136, 158);
    s.append(rect(252, 81, 24, 6, 'illus-shape', 3)); // metal tool (crossed out)
    s.append(line(236, 64, 292, 108, 'illus-danger'), line(292, 64, 236, 108, 'illus-danger'));
    s.append(txt(204, 130, 'No metal'), txt(204, 148, 'No liquid'));
  },
  // AirPods charging case + cable + adapter + 15-minute clock.
  'case-charge'(s) {
    s.append(txt(12, 20, 'Closed case + cable'));
    caseShape(s, 30, 64, 88, 66);
    cable(s, 'M118,120 C158,140 194,132 220,116');
    usbcAdapter(s, 218, 88, 44, 54);
    s.append(circ(276, 42, 16, 'illus-shape')); // clock
    s.append(line(276, 42, 276, 28, 'illus-line'), line(276, 42, 286, 47, 'illus-line'));
    s.append(mid(276, 74, '15 min'));
  },
  // Check where the charge status is shown: case status light + phone battery.
  'status-check'(s) {
    s.append(txt(12, 20, 'Check charge status'));
    caseShape(s, 28, 70, 80, 62);
    s.append(circ(68, 138, 5, 'illus-ok')); // status light highlighted
    s.append(txt(24, 160, 'Case light'));
    phone(s, 160, 40, 56, 118);
    s.append(rect(170, 70, 36, 12, 'illus-shape', 3), rect(172, 72, 20, 8, 'illus-ok', 2)); // battery bar
    s.append(txt(140, 180, 'Battery status'));
  },
  // AirPods step 2: cable alternative + wireless pad with the status light up.
  'case-wireless'(s) {
    s.append(txt(12, 20, 'Cable firm, or wireless: light up'));
    s.append(rect(24, 92, 108, 16, 'illus-shape', 8)); // charging pad
    caseShape(s, 34, 34, 88, 60);
    s.append(circ(78, 100, 5, 'illus-ok')); // status light facing up
    s.append(txt(30, 128, 'Qi pad'));
    cable(s, 'M148,118 C174,138 198,130 216,114');
    usbcAdapter(s, 214, 86, 42, 52);
    s.append(txt(150, 50, 'or cable +'), txt(150, 66, 'adapter'));
  },
  // Clean AirPods case ports: dry cloth wipe + dry soft brush, no liquid in ports.
  'clean-case'(s) {
    s.append(txt(12, 20, 'Wipe dry. Brush ports gently.'));
    caseShape(s, 26, 60, 92, 70);
    s.append(rect(132, 68, 52, 40, 'illus-fill', 8)); // cloth
    brush(s, 200, 78, 254);
    s.append(txt(200, 134, 'No liquid'), txt(200, 152, 'in ports'));
  },
  // Reset AirPods Pro: setup button held ~15 s, status light amber then white.
  'reset-case'(s) {
    s.append(txt(12, 20, 'Hold setup button 15 seconds'));
    s.append(rect(66, 56, 108, 92, 'illus-shape', 16), line(66, 90, 174, 90, 'illus-line'));
    s.append(circ(140, 74, 6, 'illus-ok')); // status light
    s.append(txt(150, 62, 'Light'));
    s.append(rect(74, 108, 5, 22, 'illus-fill', 2)); // setup button on the back
    s.append(txt(16, 104, 'Setup'), txt(16, 120, 'button'));
    s.append(arrow(s, 176, 120, 202, 120));
    s.append(txt(208, 116, 'Amber'), txt(208, 136, 'then white'));
  },
  // Generic final decision: resolved or refer to service. Device-accurate glyph.
  'service-referral'(s, d) {
    s.append(txt(12, 20, 'Resolved? Stop here.'));
    s.append(txt(12, 38, 'Still faulty? Use service.'));
    if (d && d.device === 'earbuds') {
      caseShape(s, 36, 78, 64, 56);
    } else if (d && d.device === 'laptop') {
      laptop(s, 40, 62, 64, 36);
    } else {
      s.append(rect(40, 74, 62, 82, 'illus-shape', 10), rect(48, 86, 46, 48, 'illus-screen', 4));
    }
    s.append(arrow(s, 112, 100, 158, 100));
    s.append(circ(182, 100, 16, 'illus-ok'), mid(182, 106, '✓'));
    s.append(txt(218, 106, 'Working'));
    s.append(arrow(s, 112, 138, 190, 154));
    s.append(rect(204, 134, 84, 40, 'illus-shape', 6), mid(246, 160, 'Service'));
  },
  // Pixel: hold Power 5-7 s, plug into a working charger, look for a battery icon.
  'power-charge'(s) {
    s.append(txt(12, 20, '1 Hold Power 5-7 seconds'));
    s.append(txt(12, 38, '2 Plug in. Wait 1 minute.'));
    phone(s, 24, 58, 46, 98);
    s.append(rect(70, 92, 6, 22, 'illus-fill', 2)); // Power button
    marker(s, 90, 84, 1);
    cable(s, 'M47,156 C80,168 112,160 136,140');
    s.append(rect(128, 88, 52, 58, 'illus-shape', 4)); // charger
    s.append(rect(190, 100, 44, 22, 'illus-shape', 4), rect(234, 107, 4, 8, 'illus-fill', 1)); // battery icon
    s.append(rect(196, 104, 22, 14, 'illus-fill', 2));
    s.append(txt(190, 146, 'Battery icon?'));
    s.append(txt(12, 186, 'No icon? Reboot 35s (step 3).'));
  },
  // iPhone normal restart (Apple 118259): Volume + Side slider, wait 30 s, Side to on.
  'normal-restart'(s) {
    s.append(txt(12, 20, '1 Hold Volume + Side for slider'));
    s.append(txt(12, 38, '2 Drag slider. Wait 30 seconds.'));
    phone(s, 132, 48, 56, 128);
    s.append(rect(120, 76, 12, 22, 'illus-fill', 3), rect(188, 90, 12, 30, 'illus-fill', 3));
    marker(s, 102, 86, 1); marker(s, 214, 104, 2);
    s.append(rect(146, 86, 28, 36, 'illus-screen', 4)); // power-off slider area
    s.append(txt(12, 188, '3 Hold Side until Apple logo.'));
  },
  // AirPods ear tip: pull off the old one, click a new one on (XS, S, M or L).
  'eartip-swap'(s, d) {
    s.append(txt(12, 20, 'Pull off the old ear tip.'), txt(12, 38, 'Click a new one on — XS, S, M or L.'));
    s.append(rect(60, 70, 30, 60, 'illus-shape', 8), rect(55, 116, 40, 10, 'illus-shape', 3));
    s.append(txt(104, 84, 'Pull'), txt(104, 104, 'to remove'));
    s.append(rect(180, 70, 30, 60, 'illus-shape', 8), rect(175, 116, 40, 10, 'illus-shape', 3));
    s.append(txt(224, 84, 'Click'), txt(224, 104, 'to install'));
    arrow(s, 90, 100, 56, 121);
    arrow(s, 214, 100, 181, 121);
    s.append(txt(12, 186, 'Use only Apple ear tips: XS, S, M, L.'));
  },
  // Headphones charging: USB-C cable plugged in, status light shows state.
  'headphone-charge'(s, d) {
    s.append(txt(12, 20, 'Plug in USB-C.'), txt(12, 38, 'Check the status light.'));
    s.append(rect(96, 50, 32, 12, 'illus-shape', 4));
    s.append(circ(82, 66, 22, 'illus-shape', 10));
    s.append(circ(216, 66, 22, 'illus-shape', 10));
    s.append(circ(216, 66, 5, 'illus-ok'));
    cable(s, 'M112,78 C150,94 190,94 228,78');
    s.append(rect(236, 62, 44, 24, 'illus-shape', 4));
    s.append(txt(12, 170, 'Charge fully.'), txt(12, 188, 'Light shows status.'));
  },
};

/** Build <figure class="guide-illustration"> for a step, or a fallback. */
export function buildIllustration(step, deviceId) {
  currentDeviceId = deviceId;
  const fig = document.createElement('figure');
  fig.className = 'guide-illustration';
  fig.dataset.reveal = '';
  const illus = step && step.illustration;
  if (!illus || !DRAW[illus.kind]) {
    const box = document.createElement('div');
    box.className = 'illus-fallback';
    box.textContent = 'Diagram unavailable for this step — follow the written instruction above.';
    fig.append(box);
    if (illus && illus.caption) {
      const cap = document.createElement('figcaption');
      cap.textContent = illus.caption;
      fig.append(cap);
    }
    return fig;
  }
  const svg = svgEl('svg', { viewBox: '0 0 320 200', role: 'img', 'aria-label': illus.alt || illus.caption || '', class: 'illus-svg', focusable: 'false' });
  svg.append(svgEl('title', {}, illus.alt || illus.caption || 'Repair step diagram'));
  const drawing = svgEl('g', { 'aria-hidden': 'true' });
  DRAW[illus.kind](drawing, illus);
  svg.append(drawing);
  fig.append(svg);
  const cap = document.createElement('figcaption');
  cap.textContent = illus.caption || '';
  fig.append(cap);
  return fig;
}
