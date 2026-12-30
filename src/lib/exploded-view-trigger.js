// The illustration and all chapter controls work before the renderer loads.
export function initStory() {
  const $ = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const home = $('#home-view');
  const data = [
    [
      'Outer glass and display',
      'The outer glass sits above the display. This is a simplified orientation view, not a teardown guide.',
    ],
    [
      'Logic board and camera',
      'Processor, memory and camera assembly sit deeper in. Connector work needs patience and the right tool.',
    ],
    ['Battery', 'A swollen battery is a stop sign, not a step. Do not open a device with a swollen battery.'],
    [
      'Frame and charging port',
      'The frame surrounds the charging port. Check cables and connections before assuming a hardware fault.',
    ],
  ];
  let idx = -1,
    render = () => {},
    progress = 0,
    yaw = 0,
    root = $('#scene'),
    zone = $('#exploded'),
    macro = $('.macro'),
    flat = matchMedia('(prefers-reduced-motion:reduce),(max-height:650px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const spread = $('#spread'),
    toggle = $('#assemble'),
    diagram = $('#diagram');
  const planes = all('#diagram [data-layer]');
  let manual = null,
    manualPose = 0,
    drawGL = null,
    frame = 0;
  const model = $('#model'),
    hero = $('.hero'),
    slot = $('.hero-stage .device'),
    play = $('#demo-play');
  let inHero = false,
    inStory = false,
    flight = 0,
    cycle = 0,
    paused = false,
    loop = 0,
    lastTime = 0;
  const smooth = (x) => x * x * (3 - 2 * x);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const preview = () => {
    const phase = cycle % 12000;
    return phase < 6000 ? clamp((phase - 650) / 4200) : 1 - clamp((phase - 6000) / 4200);
  };
  const amount = () => flight * preview() + ((1 - flight) * Number(spread.value)) / 100;
  // The renderer stays attached to the story. Move its transparent surface
  // between the hero's reserved space and the final sticky scene.
  function positionModel() {
    const box = slot.parentElement.getBoundingClientRect();
    const slotHeight = slot.offsetHeight;
    const target = root.getBoundingClientRect();
    const shared = !flat.matches && box.width > 0 && target.height > 0;
    home.classList.toggle('shared-phone', shared);
    play.hidden = !shared;
    flight = 0;
    model.style.transform = '';
    model.style.removeProperty('--lift');
    if (!shared) return;
    const remaining = zone.getBoundingClientRect().top - head();
    const center = box.bottom - slotHeight / 2;
    const anchor = Math.min(innerHeight * 0.55, center + scrollY);
    // On phones, first scroll the hero artwork into view, then start the transfer.
    const distance = remaining + anchor - center;
    if (remaining <= 0.5) return;
    flight = smooth(clamp(remaining / Math.max(1, distance)));
    const end = target.top + target.height / 2 - remaining;
    const y = Math.max(anchor, center) * flight + end * (1 - flight);
    const dx = (box.left + box.width / 2 - target.left - target.width / 2) * flight;
    const dy = y - target.top - target.height / 2;
    const unit = Math.min(target.width / 8.55, target.height / 9.7);
    const heroUnit = Math.min(box.width / 8.1, slotHeight / 9.15);
    model.style.setProperty('--lift', flight);
    model.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${1 + flight * (heroUnit / unit - 1)})`;
  }
  function autoplay() {
    const run = flight > 0.999 && inHero && !paused && !document.hidden && !home.hidden && !flat.matches;
    if (!run) {
      cancelAnimationFrame(loop);
      loop = lastTime = 0;
      return;
    }
    if (!loop) loop = requestAnimationFrame(tick);
  }
  function tick(now) {
    loop = 0;
    if (lastTime && now - lastTime < 32) {
      autoplay();
      return;
    }
    if (lastTime) cycle += Math.min(200, now - lastTime);
    lastTime = now;
    render();
    autoplay();
  }
  play.onclick = () => {
    paused = !paused;
    play.classList.toggle('paused', paused);
    play.setAttribute('aria-label', paused ? 'Play phone animation' : 'Pause phone animation');
    autoplay();
  };

  const angle = () =>
    0.48 +
    yaw * (1 - flight) +
    flight * (0.11 * Math.sin((cycle * Math.PI) / 6000) - 0.12) +
    0.78 * Math.sin((amount() * Math.PI) / 2);
  // The four gaps open independently. Each lifted part rides on the stack below it.
  function layout(v) {
    const lift = (start, end) => {
      const t = Math.min(1, Math.max(0, (v - start) / (end - start)));
      return t * t * (3 - 2 * t);
    };
    const battery = 0.43 + 1.94 * lift(0.68, 0.96);
    const board = battery + 1.6 * lift(0.45, 0.68);
    const optics = board + 1.18 * lift(0.26, 0.45);
    const display = optics + 0.45 + 1.9 * lift(0, 0.26);
    const mid = (display + 0.16) / 2;
    const scale = 0.59 + 0.41 * lift(0, 0.28);
    return { z: [display, board, battery, 0, optics].map((z) => (z - mid) * scale), scale };
  }
  function drawDiagram() {
    const a = angle(),
      c = Math.cos(a),
      s = Math.sin(a);
    const pitch = Math.cos(0.56 + 0.78 * Math.sin((amount() * Math.PI) / 2));
    const depths = layout(amount());
    for (const plane of planes) {
      const i = Number(plane.dataset.layer);
      const y = -depths.z[i] * 47 * Math.sqrt(1 - pitch * pitch);
      plane.setAttribute('transform', `matrix(${c} ${-s * pitch} ${s} ${c * pitch} 0 ${y})`);
      plane.classList.toggle('selected', (i === 4 ? 1 : i) === idx);
    }
  }
  render = () => {
    const useGL = drawGL && !reduce.matches;
    diagram.style.display = useGL ? 'none' : 'block';
    if (useGL) drawGL();
    else drawDiagram();
    const label = Number(spread.value) === 0 ? 'Explode' : 'Assemble';
    if (toggle.textContent !== label) toggle.textContent = label;
  };
  spread.oninput = () => {
    cancelAnimationFrame(frame);
    manual = progress;
    manualPose = amount();
    render();
  };
  toggle.onclick = () => {
    cancelAnimationFrame(frame);
    manual = progress;
    const from = Number(spread.value),
      to = from ? 0 : 100;
    const start = performance.now();
    function tick(now) {
      const t = reduce.matches ? 1 : Math.min(1, (now - start) / 1300);
      spread.value = from + (to - from) * t * t * (3 - 2 * t);
      manualPose = amount();
      render();
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  };
  function update(v) {
    // Return from a manual pose to scroll control without a sudden jump.
    if (!flat.matches) {
      if (manual !== null && v !== progress) {
        cancelAnimationFrame(frame);
        const delta = v - manual;
        const span = Math.max(0.001, Math.min(0.22, delta > 0 ? 1 - manual : manual));
        const t = Math.min(1, Math.abs(delta) / span);
        spread.value = 100 * (manualPose + (v - manualPose) * t * t * (3 - 2 * t));
        if (t === 1) manual = null;
      } else if (manual === null) spread.value = v * 100;
    }
    progress = v;
    let i = v < 0.25 ? 0 : v < 0.6 ? 1 : v < 0.89 ? 2 : 3;
    if (i !== idx) {
      idx = i;
      all('.chapters button').forEach((b, k) => b.setAttribute('aria-pressed', i === k));
      if (!flat.matches)
        $('.story [aria-live]').animate(
          [
            { opacity: 0.25, transform: 'translateY(7px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 245, easing: 'ease-out' },
        );
      $('#part').textContent = data[i][0];
      $('#desc').textContent = data[i][1];
      $('#count').textContent = '0' + (i + 1) + ' / 04';
      $('#fill').style.transform = `scaleX(${(i + 1) / 4})`;
    }
    render();
  }
  const head = () => $('header').offsetHeight;
  function sync() {
    if (home.hidden) return;
    positionModel();
    autoplay();
    if (!flat.matches)
      update(
        Math.max(
          0,
          Math.min(
            1,
            (head() - zone.getBoundingClientRect().top) / (zone.offsetHeight - $('.stage').offsetHeight),
          ),
        ),
      );
  }
  const names = ['Display', 'Camera', 'Battery', 'Port'];
  function jump(index, fromHero = false) {
    cancelAnimationFrame(frame);
    manual = null;
    if (flat.matches && Number(spread.value) < 50) {
      spread.value = 100;
      render();
    }
    load();
    yaw = 0;
    const v = [0, 0.45, 0.82, 1][index],
      margin = head();
    if (flat.matches) {
      update(v);
      if (fromHero) zone.scrollIntoView();
    } else
      scrollTo({
        top:
          scrollY +
          zone.getBoundingClientRect().top -
          margin +
          v * (zone.offsetHeight - $('.stage').offsetHeight),
        behavior: fromHero ? 'instant' : 'smooth',
      });
    if (fromHero) {
      all('.chapters button')[index].focus({ preventScroll: true });
      update(v);
    }
  }
  names.forEach((name, i) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => jump(i);
    $('.chapters').append(b);
    all('.pins button')[i].onclick = () => jump(i, true);
  });
  all('.controls button').forEach((b, k) => (b.onclick = () => jump((idx + (k ? 1 : 3)) % 4)));
  root.onkeydown = (e) => {
    if (e.key === 'Home') {
      e.preventDefault();
      yaw = 0;
      render();
    }
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      yaw += e.key === 'ArrowRight' ? 0.2 : -0.2;
      render();
    }
  };
  let last;
  root.ondblclick = () => {
    yaw = 0;
    render();
  };
  root.onpointerdown = (e) => {
    last = e.clientX;
    root.setPointerCapture(e.pointerId);
  };
  root.onlostpointercapture = () => (last = null);
  root.onpointermove = (e) => {
    if (last != null) {
      yaw += (e.clientX - last) * 0.012;
      last = e.clientX;
      render();
    }
  };
  if (flat.matches) spread.value = 100;
  update(0);
  sync();
  let active = false,
    started = false;
  // One renderer for the hero loop and the scroll-controlled story.
  function init(T) {
    const hint = $('#hint');
    if (!window.WebGLRenderingContext) throw Error('WebGL unavailable');

    const r = new T.WebGLRenderer({ alpha: true, antialias: true }),
      s = new T.Scene(),
      cam = new T.PerspectiveCamera(20, 1, 0.1, 100),
      phone = new T.Group();
    s.add(phone);
    cam.position.z = 31;
    model.append(r.domElement);
    const tag = document.createElement('span');
    tag.className = 'callout';
    tag.setAttribute('aria-hidden', 'true');
    root.append(tag);

    hint.textContent = flat.matches
      ? 'Drag to rotate or adjust spacing'
      : 'Scroll to separate parts · Drag to rotate';
    r.domElement.addEventListener('webglcontextlost', () => {
      drawGL = null;
      r.domElement.hidden = tag.hidden = true;
      render();
      hint.textContent = 'Graphics paused · Use component arrows';
    });
    r.domElement.addEventListener('webglcontextrestored', () => {
      drawGL = paint;
      r.domElement.hidden = false;
      hint.textContent = 'Drag to rotate · Illustrative model';
      render();
    });

    const layers = [...data, null].map(() => {
      let g = new T.Group();
      phone.add(g);
      return g;
    });
    // Vertical studio lights reflected by the polished rails and lens rings.
    // Evaluate in view space so highlights slide across the metal as it turns.
    const metal = new T.MeshStandardMaterial({ color: 0xb6bfcd, metalness: 0.68, roughness: 0.22 });
    metal.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 softbox = reflect(vec3(0.,0.,-1.),normal);
        float stripe = softbox.x + .31*softbox.y + .08*vViewPosition.y;
        float hot = exp(-85.*pow(abs(stripe-.32),2.)) + .55*exp(-36.*pow(abs(stripe+.76),2.));
        outgoingLight += vec3(.78,.88,1.)*(.04+hot*.86);
        #include <opaque_fragment>
      `,
      );
    };
    function block(g, x, y, z, w, h, d, color, rad = 0.05) {
      let a = new T.Shape(),
        l = -w / 2,
        b = -h / 2,
        R = w / 2,
        u = h / 2,
        t = Math.min(rad, w / 2, h / 2);
      a.moveTo(l + t, b);
      a.lineTo(R - t, b);
      a.quadraticCurveTo(R, b, R, b + t);
      a.lineTo(R, u - t);
      a.quadraticCurveTo(R, u, R - t, u);
      a.lineTo(l + t, u);
      a.quadraticCurveTo(l, u, l, u - t);
      a.lineTo(l, b + t);
      a.quadraticCurveTo(l, b, l + t, b);
      let m = new T.Mesh(
        new T.ExtrudeGeometry(a, {
          depth: d,
          bevelThickness: 0.014,
          bevelSize: 0.012,
          bevelEnabled: Math.max(w, h) > 0.1,
          bevelSegments: t > 0.15 ? 2 : 1,
          curveSegments: t > 0.12 ? 6 : 2,
        }),
        color === silver ? metal : new T.MeshStandardMaterial({ color, metalness: 0.36, roughness: 0.34 }),
      );
      m.position.set(x, y, z);
      g.add(m);
      return m;
    }
    const palette = getComputedStyle(root);
    const [glass, board, bat, base, cameras] = layers,
      black = 0x11151f,
      silver = 0xaeb6c4,
      gold = 0xd49746;
    block(base, 0, 0, 0, 3.45, 6.8, 0.26, silver, 0.48);
    block(base, 0, 0, 0.25, 3.44, 6.79, 0.035, 0x444953, 0.48);
    block(base, 0, 0, 0.285, 3.42, 6.77, 0.024, silver, 0.47);
    block(base, 0, 0, 0.3, 3.25, 6.6, 0.04, black, 0.4);
    block(base, 0, -3.405, 0.13, 0.68, 0.04, 0.12, black);
    for (let i of [-1, 1])
      for (let j = 0; j < 5; j++) block(base, i * (0.6 + j * 0.16), -3.41, 0.13, 0.06, 0.03, 0.06, black);
    // Separate the satin wrap, rolled rim and dark face with a thin highlight.
    block(bat, -0.32, -0.9, 0, 2.22, 4.1, 0.15, 0x3e424b, 0.22);
    block(bat, -0.32, -0.9, 0.15, 2.17, 4.05, 0.03, 0x838b98, 0.2);
    block(bat, -0.32, -0.88, 0.18, 2.05, 3.94, 0.01, black, 0.13);
    // Surface markings are painted once per component.
    function print(g, x, y, z, w, h, draw, width = 512, height = 1024) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      draw(canvas.getContext('2d'));
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
      const film = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true }));
      film.material.alphaTest = 0.01;
      film.position.set(x, y, z);
      g.add(film);
      return film;
    }
    print(bat, -0.32, -0.88, 0.21, 2.05, 3.94, (c) => {
      c.beginPath();
      c.roundRect(0, 0, 512, 1024, 35);
      c.clip();
      const wrap = c.createLinearGradient(0, 0, 512, 0);
      for (const [x, col] of [
        [0, '#626875'],
        [0.04, '#252935'],
        [0.58, '#393d46'],
        [0.96, '#252832'],
        [1, '#7c8087'],
      ])
        wrap.addColorStop(x, col);
      c.fillStyle = wrap;
      c.fillRect(0, 0, 512, 1024);
      for (let i = 0; i < 512; i++) {
        c.globalAlpha = 0.018 * (1 + Math.sin(i * 11) * Math.cos(i * 0.6));
        c.fillStyle = 'white';
        c.fillRect(i, 0, 1, 1024);
      }
      c.globalAlpha = 1;
      c.fillStyle = palette.getPropertyValue('--cell-ink').trim();
      c.font = 'bold 53px sans-serif';
      c.fillText('Li-ion', 54, 224);
      c.font = '24px monospace';
      c.fillText('RECHARGEABLE CELL', 56, 275);
      c.fillText('−                +', 56, 78);
      // Draw a monochrome recycling mark independently of emoji support.
      c.save();
      c.translate(255, 455);
      for (let i = 0; i < 3; i++) {
        c.rotate((2 * Math.PI) / 3);
        c.fill(new Path2D('M-75 24L-26 -61Q-17 -77 -6 -59L11 -30L-30 40L-12 49L-64 55L-91 13Z'));
      }
      c.restore();
      c.font = '23px sans-serif';
      c.fillText('Do not puncture or crush', 56, 703);
      for (let i = 0; i < 102; i++) c.fillRect(53 + i * 4, 790, 1 + (i % 3), 78);
      c.font = '20px monospace';
      c.fillText('R I Q    /    CELL  01', 56, 908);
    });
    block(bat, 0.45, 1.16, 0.09, 0.38, 0.32, 0.035, 0xb56e2d);
    block(bat, 0.45, 1.31, 0.14, 0.45, 0.11, 0.04, black);
    block(board, 0, 2.22, 0, 3.02, 1.8, 0.11, 0x124543, 0.2);
    block(board, 1.21, -0.71, 0, 0.64, 4.21, 0.11, 0x124543);
    // Populate the side rail with shield cans, paired ICs and soldered connectors.
    for (const [y, h, finish] of [
      [2.6, 0.77, silver],
      [1.95, 0.36, black],
      [1.19, 0.86, 0x3c4851],
      [0.27, 0.68, silver],
      [-0.51, 0.49, black],
      [-1.08, 0.38, 0x333539],
      [-1.84, 0.74, silver],
      [-2.48, 0.28, black],
    ]) {
      block(board, 1.21, y, 0.128, 0.49, h, 0.065, finish, 0.035);
      block(board, 1.21, y, 0.195, 0.42, h * 0.8, 0.01, finish === silver ? 0x91969a : 0x242931, 0.025);
      for (let j = 0; j < 7; j++)
        block(
          board,
          1.01 + j * 0.067,
          y - h / 2 - 0.065,
          0.13,
          0.032,
          0.062,
          0.024,
          j % 3 ? gold : silver,
          0.006,
        );
    }
    for (const x of [-0.96, -0.08]) {
      for (const [z, radius, c] of [
        [0.13, 0.414, silver],
        [0.175, 0.386, black],
        [0.22, 0.339, 0x494c56],
        [0.265, 0.3, 0x04060b],
      ]) {
        block(cameras, x, 2.48, z, 2 * radius, 2 * radius, 0.044, c, radius);
      }
      print(
        cameras,
        x,
        2.48,
        0.336,
        0.56,
        0.56,
        (c) => {
          c.beginPath();
          c.arc(128, 128, 127, 0, 2 * Math.PI);
          c.clip();
          const lens = c.createRadialGradient(114, 115, 6, 128, 128, 130);
          const stops = [
            '#000207',
            '#040815',
            '#274479',
            '#081126',
            '#0c121c',
            '#466d98',
            '#101829',
            '#081025',
            '#121926',
          ];
          stops.forEach((v, i) => lens.addColorStop([0, 0.26, 0.31, 0.36, 0.55, 0.6, 0.68, 0.88, 1][i], v));
          c.fillStyle = lens;
          c.fillRect(0, 0, 256, 256);
          c.lineWidth = 8;
          c.strokeStyle = palette.getPropertyValue('--optic-ring').trim();
          c.beginPath();
          c.arc(128, 128, 98, 3.6, 4.9);
          c.stroke();
          c.fillStyle = palette.getPropertyValue('--optic-reflection').trim();
          c.beginPath();
          c.ellipse(91, 79, 23, 12, -0.56, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = palette.getPropertyValue('--optic-glint').trim();
          c.beginPath();
          c.arc(161, 167, 11, 0, Math.PI * 2);
          c.fill();
        },
        256,
        256,
      );
    }
    block(board, -0.28, 1.67, 0.13, 1.85, 0.37, 0.05, silver);
    block(glass, 0, 0, -0.015, 3.44, 6.8, 0.045, silver, 0.48);
    block(glass, 0, 0, 0, 3.42, 6.79, 0.11, black, 0.48);
    for (let i = 0; i < 5; i++)
      block(board, -1.22 + i * 0.37, 1.67, 0.19, 0.22, 0.24, 0.05, i % 2 ? gold : black);
    for (let i = 0; i < 9; i++)
      block(base, -1.17 + 0.29 * i, -2.86, 0.32, 0.18, 0.34, 0.07, i % 3 ? 0x424c65 : gold);
    block(base, 0, 0, 0.31, 2.65, 2.65, 0.05, 0x9b5424, 1.325);
    block(base, 0, 0, 0.37, 2.4, 2.4, 0.04, black, 1.2);
    block(base, 1.71, 0.7, 0.14, 0.08, 1, 0.075, silver);
    // Concentric copper windings, screw heads, antenna breaks and machined edge.
    for (let i = 0; i < 8; i++) {
      const turn = new T.Mesh(
        new T.TorusGeometry(0.96 + i * 0.042, 0.017, 6, 72),
        new T.MeshStandardMaterial({ color: 0xe18a47, metalness: 0.54, roughness: 0.27 }),
      );
      turn.position.z = 0.425;
      base.add(turn);
    }
    for (const side of [-1, 1]) {
      for (const y of [-2.55, 2.55]) block(base, side * 1.727, y, 0.01, 0.012, 0.058, 0.26, 0x343844);
      for (const y of [-2.89, 2.88, -1.62, 1.46]) {
        block(base, side * 1.52, y, 0.32, 0.135, 0.135, 0.044, silver, 0.067);
        block(base, side * 1.52, y, 0.37, 0.068, 0.014, 0.008, black);
      }
    }
    for (const y of [0.54, 1.36]) block(base, -1.738, y, 0.1, 0.07, 0.55, 0.1, silver);
    block(base, 0, -3.435, 0.186, 0.47, 0.015, 0.024, silver);
    block(cameras, -0.52, 2.48, 0.112, 1.81, 0.94, 0.04, 0x252938, 0.18);
    // Dark flex cables sit on the backplate with exposed copper at the connectors.
    print(base, 0, 0, 0.357, 3.18, 6.49, (c) => {
      for (const x of [46, 423]) {
        c.fillStyle = palette.getPropertyValue('--stage-shadow').trim();
        c.fillRect(x, 184, 44, 682);
        for (let j = 0; j < 6; j++) {
          c.fillStyle = palette.getPropertyValue('--flex-copper').trim();
          c.fillRect(x + 5 + j * 6, 194, 2, 671);
        }
        c.fillStyle = palette.getPropertyValue('--cell-ink').trim();
        c.fillRect(x, 846, 44, 12);
      }
      for (let j = 0; j < 2; j++) {
        c.fillStyle = palette.getPropertyValue('--frame-socket').trim();
        c.beginPath();
        c.arc(102 + j * 144, 125, 65, 0, 2 * Math.PI);
        c.fill();
        c.strokeStyle = palette.getPropertyValue('--frame-trim').trim();
        c.lineWidth = 4;
        c.stroke();
      }
    });
    for (const y of [-2.12, 1.72, 2.77]) {
      block(base, 1.2, y, 0.37, 0.36, 0.18, 0.035, 0x4e3926);
      for (let i = 0; i < 6; i++) block(base, 1.08 + i * 0.044, y, 0.41, 0.018, 0.104, 0.01, gold, 0.008);
    }
    // Copper traces, pads and a socket under the camera assembly.
    print(board, -0.11, 2.33, 0.128, 2.64, 1.46, (c) => {
      c.strokeStyle = palette.getPropertyValue('--cell-ink').trim();
      c.globalAlpha = 0.52;
      c.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        c.beginPath();
        c.moveTo(12, 38 + i * 26);
        c.lineTo(94 + i * 5, 38 + i * 26);
        c.lineTo(155 + i * 5, 202 + i * 26);
        c.lineTo(488, 202 + i * 26);
        c.stroke();
        c.fillRect(177 + i * 10, 610, 6, 64);
      }
    });
    for (const x of [-0.96, -0.08]) {
      block(board, x, 2.48, 0.135, 0.65, 0.65, 0.022, 0x252831, 0.115);
      block(board, x, 2.48, 0.16, 0.49, 0.49, 0.014, 0x525864, 0.21);
      block(board, x, 2.48, 0.175, 0.39, 0.39, 0.012, black, 0.19);
    }
    block(board, 0.56, 2.4, 0.13, 0.64, 0.93, 0.105, 0x8f99a3, 0.07);
    block(board, 0.56, 2.4, 0.238, 0.53, 0.78, 0.016, 0x34363b);
    block(glass, 0, 0, 0.109, 3.26, 6.6, 0.014, black, 0.41);
    const face = print(glass, 0, 0, 0.143, 3.26, 6.6, (c) => {
      c.beginPath();
      c.roundRect(0, 0, 512, 1024, 63);
      c.clip();
      c.fillStyle = palette.getPropertyValue('--oled-black').trim();
      c.fillRect(0, 0, 512, 1024);
      for (const [x, y, r, colors] of [
        [15, 38, 645, ['#101638', '#1844ab', '#72dbff', '#2260e8', '#080e3600']],
        [545, 985, 630, ['#030720', '#18298b', '#6b87ff', '#324dbe', '#040d2900']],
        [-32, 1035, 520, ['#030517', '#090e3b', '#468fff', '#113bc3', '#06113d00']],
      ]) {
        const grad = c.createRadialGradient(x, y, 0, x, y, r);
        colors.forEach((color, i) => grad.addColorStop([0, 0.69, 0.784, 0.82, 1][i], color));
        c.fillStyle = grad;
        c.fillRect(0, 0, 512, 1024);
      }
      c.fillStyle = palette.getPropertyValue('--oled-white').trim();
      c.textAlign = 'center';
      c.font = '600 119px sans-serif';
      c.fillText('9:41', 256, 255);
      c.beginPath();
      c.roundRect(172, 994, 168, 7, 4);
      c.fill();
      for (let i = 0; i < 4; i++) c.fillRect(387 + i * 7, 52 - i * 4, 5, 5 + i * 4);
      c.strokeStyle = 'white';
      c.lineWidth = 2;
      c.strokeRect(425, 41, 30, 15);
      c.fillRect(428, 44, 20, 9);
    });
    const lightSweep = { value: 0 };
    face.material.onBeforeCompile = (shader) => {
      shader.uniforms.sweep = lightSweep;
      shader.fragmentShader =
        'uniform float sweep;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        float d = vMapUv.x + .56*(1.-vMapUv.y) - sweep;
        float edge = 1.-smoothstep(-.005,.005,d);
        outgoingLight += vec3(.82,.91,1.)*(.075*edge*exp(-5.*abs(d)) + .018*exp(-4.*abs(d-.18)));
        #include <opaque_fragment>
      `,
        );
    };
    block(glass, 0, 2.99, 0.145, 0.84, 0.196, 0.012, 0x03040a, 0.097);
    block(glass, 0.303, 2.99, 0.16, 0.11, 0.11, 0.011, 0x18224b, 0.055);
    block(glass, 0, 3.327, 0.12, 0.58, 0.022, 0.02, 0x666b77);
    // Contacts, chips and screw heads never move within their own layer.
    // Batch equal finishes there, keeping the five moving groups independent.
    for (const group of layers) {
      const batches = new Map();
      for (const mesh of group.children) {
        if (mesh.material.map) continue;
        const key = mesh.material.color.getHex();
        if (!batches.has(key)) batches.set(key, []);
        batches.get(key).push(mesh);
      }
      for (const batch of batches.values()) {
        if (batch.length < 2) continue;
        const merged = T.mergeGeometries(
          batch.map((mesh) => {
            mesh.updateMatrix();
            return mesh.geometry.applyMatrix4(mesh.matrix);
          }),
        );
        group.remove(...batch);
        group.add(new T.Mesh(merged, batch[0].material));
      }
    }
    const occlusion = [base, bat, board, cameras].map((group, i) => {
      const [x, y, z, w, h] = [
        [0, 0, 0.46, 3.32, 6.65],
        [-0.32, -0.9, 0.23, 2.21, 4.08],
        [0, 2.22, 0.273, 3.02, 1.8],
        [-0.52, 2.48, 0.36, 1.8, 0.94],
      ][i];
      const shade = print(
        group,
        x,
        y,
        z,
        w,
        h,
        (c) => {
          const g = c.createLinearGradient(0, 0, 110, 256);
          g.addColorStop(0, 'rgba(0,0,0,.88)');
          g.addColorStop(0.7, 'rgba(0,0,0,.56)');
          g.addColorStop(1, 'rgba(0,0,0,.08)');
          c.fillStyle = g;
          c.beginPath();
          c.roundRect(0, 0, 128, 256, 17);
          c.fill();
        },
        128,
        256,
      );
      shade.material.depthWrite = false;
      shade.renderOrder = 2;
      return shade;
    });
    s.add(new T.HemisphereLight(0xffffff, 0x999bbf, 1.8));
    for (let x of [-5, 5]) {
      let light = new T.DirectionalLight(x < 0 ? 0xffa55a : 0xf0faff, 3);
      light.position.set(x, 3, 5);
      s.add(light);
    }
    function resize() {
      let w = root.clientWidth,
        h = root.clientHeight;
      if (!h || !w) return;
      r.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(620000 / (w * h))));
      r.setSize(w, h, false);
      let unit = Math.min(w / 8.55, h / 9.7);
      // Match the framing of the SVG while preserving parallax between layers.
      cam.aspect = w / h;
      cam.fov = (360 / Math.PI) * Math.atan(h / (2 * unit * cam.position.z));
      cam.updateProjectionMatrix();
      render();
    }
    const paint = () => {
      if (home.hidden || reduce.matches) return;

      macro.style.opacity = 0.065;
      tag.textContent = names[idx];
      const open = amount();
      const tilt = 0.56 + 0.78 * Math.sin((open * Math.PI) / 2) - flight * 0.2 * (1 - open);
      phone.rotation.set(-tilt, (-0.16 - 0.24 * flight) * (1 - open), angle(), 'YXZ');
      const depths = layout(open);
      layers.forEach((g, i) => {
        g.position.z = depths.z[i];
        g.scale.z = depths.scale;
      });
      const [screenZ, boardZ, cellZ, frameZ, lensZ] = depths.z;
      const gaps = [cellZ - frameZ, screenZ - cellZ, lensZ - boardZ, screenZ - lensZ];
      occlusion.forEach((shade, i) => {
        shade.material.opacity = 0.74 * Math.exp(-1.28 * gaps[i]);
      });
      lightSweep.value =
        0.38 +
        open * 0.92 +
        0.26 * Math.sin(angle() * 2.5) +
        flight * 0.17 * Math.sin((cycle * Math.PI) / 6000);
      r.render(s, cam);
      const focus = layers[idx === 1 ? 4 : idx];
      const point = focus.position.clone().set(
        ...[
          [0, 2, 0.18],
          [-0.98, 2.48, 0.34],
          [-0.33, -0.25, 0.27],
          [0, -3.4, 0.1],
        ][idx],
      );
      focus.localToWorld(point).project(cam);
      tag.style.left = (point.x + 1) * 50 + '%';
      tag.style.top = (1 - point.y) * 50 + '%';
      tag.classList.toggle('left', point.x > 0);
      tag.hidden =
        Math.abs(point.y) > 0.91 ||
        !layers[idx].visible ||
        Math.abs(point.x) > 0.96 ||
        Math.abs(yaw) > 0.5 ||
        flight > 0 ||
        open < 0.12;
    };
    drawGL = paint;
    new ResizeObserver(resize).observe(root);
    resize();
  }

  async function load() {
    if (reduce.matches) {
      $('#hint').textContent = 'Drag to rotate or adjust spacing · Interactive diagram';
      return;
    }
    if (started || home.hidden) return;
    started = true;
    try {
      const three = await import('./phone-graphics.js');
      if (home.hidden || reduce.matches) {
        started = false;
        return;
      }
      init(three);
    } catch {
      root.querySelector('canvas')?.remove();
      root.querySelector('.callout')?.remove();
      drawGL = null;
      render();
      $('#hint').textContent = 'WebGL 3D unavailable · Drag the diagram or adjust spacing';
    }
  }
  let pending = false;
  function schedule() {
    if (!active || pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (!active || home.hidden) return;
      sync();
      if (!started && (inHero || inStory) && !reduce.matches) load();
    });
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === hero) inHero = entry.isIntersecting;
      else inStory = entry.isIntersecting;
    }
    active = inHero || inStory;
    if (inStory) zone.classList.add('in-range');
    if (!active) {
      autoplay();
      return;
    }
    schedule();
  });
  observer.observe(hero);
  observer.observe(zone);
  document.addEventListener('visibilitychange', autoplay);
  const geometry = new ResizeObserver(schedule);
  geometry.observe(slot);
  geometry.observe(root);
  for (const event of ['scroll', 'resize', 'hashchange']) {
    window.addEventListener(event, schedule, { passive: true });
  }
  flat.addEventListener('change', () => {
    manual = null;
    if (flat.matches) {
      spread.value = 100;
      render();
    }
    schedule();
  });
  reduce.addEventListener('change', () => {
    const canvas = root.querySelector('canvas');
    if (canvas) canvas.hidden = reduce.matches;
    const tag = root.querySelector('.callout');
    if (tag) tag.hidden = true;
    $('#hint').textContent = 'Drag to rotate or adjust layer spacing';
    positionModel();
    render();
    schedule();
  });
}
