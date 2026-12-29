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
  // The four gaps open independently. Each lifted part rides on the stack below it.
  const amount = () => Number(spread.value) / 100;
  const angle = () => 0.48 + yaw + 0.78 * Math.sin((amount() * Math.PI) / 2);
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
    toggle.textContent = Number(spread.value) === 0 ? 'Explode' : 'Assemble';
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
  // A single section-local scene. Render on input, resize or scroll only.
  function init(T) {
    const hint = $('#hint');
    if (!window.WebGLRenderingContext) throw Error('WebGL unavailable');

    const r = new T.WebGLRenderer({ alpha: true, antialias: true }),
      s = new T.Scene(),
      cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100),
      phone = new T.Group();
    s.add(phone);
    cam.position.z = 22;
    root.append(r.domElement);
    const tag = document.createElement('span');
    tag.className = 'callout';
    tag.setAttribute('aria-hidden', 'true');
    root.append(tag);

    hint.textContent = flat.matches ? 'Drag to rotate or adjust spacing' : 'Scroll to separate parts · Drag to rotate';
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
    r.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    const layers = [...data, null].map(() => {
      let g = new T.Group();
      phone.add(g);
      return g;
    });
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
          bevelSegments: 2,
          curveSegments: 6,
        }),
        new T.MeshStandardMaterial({ color, metalness: 0.36, roughness: 0.34 }),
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
    block(base, 0, 0, 0.26, 3.25, 6.6, 0.04, black, 0.4);
    block(base, 0, -3.405, 0.13, 0.68, 0.04, 0.12, black);
    for (let i of [-1, 1])
      for (let j = 0; j < 5; j++) block(base, i * (0.6 + j * 0.16), -3.41, 0.13, 0.06, 0.03, 0.06, black);
    // Separate the satin wrap, rolled rim and dark face with a thin highlight.
    block(bat, -0.32, -0.9, 0, 2.22, 4.1, 0.15, 0x3e424b, 0.22);
    block(bat, -0.32, -0.9, 0.15, 2.17, 4.05, 0.03, 0x838b98, 0.2);
    block(bat, -0.32, -0.88, 0.18, 2.05, 3.94, 0.01, black, 0.13);
    // Small surface markings stay on two textures instead of hundreds of meshes.
    function print(g, x, y, z, w, h, draw) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 1024;
      draw(canvas.getContext('2d'));
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
      const film = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true }));
      film.position.set(x, y, z);
      g.add(film);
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
      c.fillStyle = palette.getPropertyValue('--cell-ink').trim();
      c.font = 'bold 53px sans-serif';
      c.fillText('Li-ion', 54, 224);
      c.font = '24px monospace';
      c.fillText('RECHARGEABLE CELL', 56, 275);
      c.fillText('−                +', 56, 78);
      c.font = 'bold 136px sans-serif';
      c.fillText('♻︎', 178, 528);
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
    for (let i = 0; i < 10; i++) {
      block(board, 1.21, 2.78 - i * 0.53, 0.12, 0.44, 0.35, 0.07, i % 3 ? black : silver);
      for (let j = 0; j < 6; j++)
        block(board, 1.01 + j * 0.08, 2.55 - i * 0.53, 0.12, 0.027, 0.051, 0.03, gold);
    }
    for (let x of [-0.96, -0.08])
      for (let [z, w, c] of [
        [0.13, 0.4, silver],
        [0.19, 0.35, black],
        [0.25, 0.22, 0x13235e],
        [0.31, 0.12, 0x070924],
        [0.37, 0.04, 0x829cff],
      ])
        block(cameras, x, 2.48, z, 2 * w, 2 * w, 0.05, c, w);
    block(board, -0.28, 1.67, 0.13, 1.85, 0.37, 0.05, silver);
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
    for (const x of [-0.96, -0.08]) {
      block(cameras, x - 0.077, 2.54, 0.412, 0.056, 0.056, 0.015, 0xdceeff, 0.028);
      block(cameras, x + 0.085, 2.42, 0.408, 0.048, 0.048, 0.01, 0x458ecf, 0.024);
    }
    block(board, 0.56, 2.4, 0.13, 0.64, 0.93, 0.105, 0x8f99a3, 0.07);
    block(board, 0.56, 2.4, 0.238, 0.53, 0.78, 0.016, 0x34363b);
    block(glass, 0, 0, 0.109, 3.26, 6.6, 0.014, black, 0.41);
    print(glass, 0, 0, 0.143, 3.26, 6.6, (c) => {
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
      const shine = c.createLinearGradient(0, 0, 512, 290);
      shine.addColorStop(0, '#ffffff42');
      shine.addColorStop(0.62, '#ffffff09');
      shine.addColorStop(0.625, '#ffffff00');
      c.fillStyle = shine;
      c.fillRect(0, 0, 512, 1024);
    });
    block(glass, 0, 2.99, 0.145, 0.84, 0.196, 0.012, 0x03040a, 0.097);
    block(glass, 0.303, 2.99, 0.16, 0.11, 0.11, 0.011, 0x18224b, 0.055);
    block(glass, 0, 3.327, 0.12, 0.58, 0.022, 0.02, 0x666b77);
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
      r.setSize(w, h);
      let unit = Math.min(w / 8.55, h / 9.7);
      cam.right = w / 2 / unit;
      cam.left = -cam.right;
      cam.top = h / 2 / unit;
      cam.bottom = -cam.top;
      cam.updateProjectionMatrix();
      render();
    }
    const paint = () => {
      if (home.hidden || reduce.matches) return;

      macro.style.opacity = 0.065;
      tag.textContent = names[idx];
      const open = amount();
      const tilt = 0.56 + 0.78 * Math.sin((open * Math.PI) / 2);
      phone.rotation.set(-tilt, -0.16 * (1 - open), angle(), 'YXZ');
      const depths = layout(open);
      layers.forEach((g, i) => {
        g.position.z = depths.z[i];
        g.scale.z = depths.scale;
      });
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
      if (!started && zone.getBoundingClientRect().top < innerHeight * 0.55) load();
    });
  }
  const observer = new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    if (active) zone.classList.add('in-range');
    schedule();
  });
  observer.observe(zone);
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
    render();
    schedule();
  });
}
