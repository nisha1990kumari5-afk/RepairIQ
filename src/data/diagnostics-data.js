/** Diagnostic flow data. Compressed at build time by vite.config.js. */
import { GUIDES } from './guides.js';

const G = GUIDES['p-iphone13-port'];
const S = G.steps;

export const DIAGNOSTICS = {
  'p-iphone13-port': {
    id: 'diag-iphone13-charging',
    problemId: 'p-iphone13-port',
    deviceId: 'apple-iphone-13',
    status: 'PENDING_VERIFICATION',
    title: 'iPhone 13 charging checks',
    source: 'Apple Support 108805 (retrieved 2026-12-20) plus REPAIRIQ safety notes. Draft.',
    entry: 's',
    questions: [
      {
        id: 's',
        text: 'Any heat, swelling, smoke, sparks, burning smell, or liquid in the port?',
        help: 'If unsure it is safe, stop.',
        answers: [
          ['y', 'Yes, or not sure it is safe', 'o:stop'],
          ['n', 'No - none of these', 'q:d']
        ]
      },
      {
        id: 'd',
        text: 'Is the cable or adapter visibly damaged (fraying, cracks, bent tabs or prongs)?',
        stop: S[0].stopIf,
        answers: [
          ['y', 'Yes', 'o:damaged'],
          ['u', 'Not sure', 'o:limited'],
          ['n', 'No', 'q:w']
        ]
      },
      {
        id: 'w',
        text: 'What happens when you plug in the undamaged cable and adapter?',
        answers: [
          ['none', "Won't charge or turn on", 'q:o'],
          ['slow', 'Charges slowly / Not supported', 'q:o'],
          ['p80', 'Stops at 80%', 'o:p80'],
          ['ok', 'Charging normally now', 'o:ok'],
          ['u', 'Not sure / something else', 'o:limited']
        ]
      },
      {
        id: 'o',
        text: 'Have you seated all connections firmly and tried another outlet or USB port?',
        help: S[1].instruction,
        stop: S[1].stopIf,
        answers: [
          ['ok', 'Yes, it now charges normally or turns on', 'o:ok'],
          ['slow', 'Still charges slowly / not supported', 'o:limited'],
          ['still', 'Yes, still not charging or turning on', 'q:p'],
          ['notyet', 'Not yet / not sure', 'o:check']
        ]
      },
      {
        id: 'p',
        text: 'With the cable unplugged, is the port clear and does the cable seat fully?',
        help: S[3].instruction,
        stop: S[3].stopIf,
        answers: [
          ['y', 'Yes, clear and seats fully', 'q:f'],
          ['n', 'No, debris stuck / bent / wet', 'o:port'],
          ['u', 'Not sure', 'o:port']
        ]
      },
      {
        id: 'f',
        text: 'After a 30-minute charge, a force restart if needed, and another 30 minutes plugged in, does it now charge normally or turn on?',
        help: `${S[4].instruction} ${S[5].instruction} ${S[6].instruction}`,
        stop: S[4].stopIf,
        answers: [
          ['ok', 'Yes, it now charges normally or turns on', 'o:ok'],
          ['slow', 'Still charges slowly / not supported', 'o:limited'],
          ['still', 'No, still not charging or turning on', 'o:service'],
          ['dmg', 'Buttons damaged or stuck', 'o:service'],
          ['notyet', 'Not yet / not sure', 'o:check']
        ]
      }
    ],
    outcomes: {
      stop: {
        kind: 'stop',
        title: 'Stop - do not continue',
        body: 'Stop and unplug only if safe. Heat, swelling, smoke, sparks, burning smell, or liquid needs qualified service; stop if not sure.'
      },
      damaged: {
        kind: 'stop',
        title: 'Stop - damaged accessory',
        body: 'Stop. Do not use damaged accessories. Use a known-good cable/adapter or contact Apple Support or an authorised service provider.'
      },
      port: {
        kind: 'stop',
        title: 'Stop - port may need service',
        body: 'Stop. Use Apple service or an authorised repair provider if the port is bent, wet, stuck, or you are not sure. Never insert tools or liquid into a wet port.'
      },
      p80: {
        kind: 'info',
        title: 'Charging stops at 80%',
        body: G.notes[0].body
      },
      ok: {
        kind: 'resolved',
        title: 'Charging normally again',
        body: 'Charging appears normal now. Not a confirmed diagnosis; restart if it returns.'
      },
      limited: {
        kind: 'limited',
        title: 'Not enough information',
        body: 'No diagnosis is made here. Review the guide and its stop conditions, or contact Apple Support or an authorised service provider.',
        guide: true
      },
      check: {
        kind: 'check',
        title: 'Next safe checks',
        body: 'Follow the guide steps you have not tried yet, then restart these questions. Never insert tools or liquid into the port.',
        guide: true
      },
      service: {
        kind: 'service',
        title: 'Contact professional service',
        body: "Contact Apple Support or an authorised service provider. If it still will not charge or turn on, Apple's guidance is service.",
        guide: true
      }
    }
  },
  'p-galaxys23-port': {
    "id": "diag-galaxys23-charging",
    "problemId": "p-galaxys23-port",
    "deviceId": "samsung-galaxy-s23",
    "status": "PENDING_VERIFICATION",
    "title": "Galaxy S23 charging checks",
    "source": "Samsung UK Support not-charging article (retrieved 2026-12-25) plus REPAIRIQ safety notes. Draft.",
    "entry": "s",
    "questions": [
      {
        "id": "s",
        "text": "Any heat, swelling, smoke, sparks, burning smell, or liquid in the port?",
        "help": "If unsure it is safe, stop.",
        "answers": [
          [
            "y",
            "Yes, or not sure it is safe",
            "o:stop"
          ],
          [
            "n",
            "No - none of these",
            "q:c"
          ]
        ]
      },
      {
        "id": "c",
        "text": "Is the cable, adapter, or charging port damaged, corroded, or wet?",
        "stop": "A damaged, wet, or corroded cable, adapter, or port can cause heat. Stop and replace the accessory or use Samsung service.",
        "answers": [
          [
            "y",
            "Yes",
            "o:port"
          ],
          [
            "u",
            "Not sure",
            "o:port"
          ],
          [
            "n",
            "No - all look undamaged and dry",
            "q:w"
          ]
        ]
      },
      {
        "id": "w",
        "text": "With an approved charger, another outlet, and room temperature, what happens?",
        "stop": "If the phone becomes very hot, swollen, sparks, smokes, or smells of burning, disconnect if safe and stop.",
        "answers": [
          [
            "none",
            "Still not charging",
            "q:d"
          ],
          [
            "slow",
            "Still charges slowly",
            "q:d"
          ],
          [
            "ok",
            "Charging normally now",
            "o:ok"
          ],
          [
            "u",
            "Not sure / something else",
            "o:limited"
          ]
        ]
      },
      {
        "id": "d",
        "text": "Have you tried a dry soft brush on loose port debris, a restart, and Samsung Members diagnostics?",
        "help": "Samsung: clean loose port debris with a clean, dry, soft-bristled brush; restart with Power + Volume Down; run Members > Support > Phone diagnostics.",
        "stop": "Stop if debris is stuck deep, the port is bent, corroded, or wet, or the phone is hot or swollen. Never insert metal tools, cotton swabs, or liquid.",
        "answers": [
          [
            "ok",
            "Yes, and it charges normally now",
            "o:ok"
          ],
          [
            "still",
            "Yes, still slow or not charging",
            "o:service"
          ],
          [
            "port",
            "Debris stuck / port bent, wet, or corroded",
            "o:port"
          ],
          [
            "notyet",
            "Not yet / not sure",
            "o:check"
          ]
        ]
      }
    ],
    "outcomes": {
      "stop": {
        "kind": "stop",
        "title": "Stop - safety first",
        "body": "Stop and unplug only if safe. Heat, swelling, smoke, sparks, burning smell, or liquid needs Samsung service; stop if not sure."
      },
      "port": {
        "kind": "stop",
        "title": "Stop - damaged or blocked port",
        "body": "Stop. Replace a damaged cable or adapter. For a bent, corroded, wet, or debris-blocked port, book Samsung service. Never insert metal tools, cotton swabs, or liquid."
      },
      "limited": {
        "kind": "limited",
        "title": "Not enough information",
        "body": "No diagnosis is made here. Review the guide and its stop conditions, or contact Samsung support.",
        "guide": true
      },
      "ok": {
        "kind": "resolved",
        "title": "Charging normally again",
        "body": "Charging appears normal now. Not a confirmed diagnosis; repeat the checks if it returns with the same charger and outlet."
      },
      "check": {
        "kind": "check",
        "title": "Next safe checks",
        "body": "Follow the guide steps you have not tried yet, then restart these questions. Use only approved accessories and never insert tools or liquid into the port.",
        "guide": true
      },
      "service": {
        "kind": "service",
        "title": "Contact Samsung service",
        "body": "Contact Samsung support or an authorised repairer. Describe the checks and Samsung Members diagnostics you completed; do not open the phone.",
        "guide": true
      }
    }
  }
};

