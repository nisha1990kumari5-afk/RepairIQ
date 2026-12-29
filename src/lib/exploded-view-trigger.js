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
    [
      'Battery',
      'A swollen battery is a stop sign, not a step. Do not open a device with a swollen battery.',
    ],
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
    flat = matchMedia('(prefers-reduced-motion:reduce),(max-height:650px),(max-width:355px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const spread = $('#spread'),
    toggle = $('#assemble'),
    diagram = $('#diagram');
  const planes = all('#diagram [data-layer]');
  let manual = false,
    drawGL = null,
    frame = 0;
  const angle = () => 1.19 + yaw + 0.29 * progress;
  const spacing = () => 0.42 + Number(spread.value) * 0.022;
  function drawDiagram() {
    const a = angle(),
      c = Math.cos(a),
      s = Math.sin(a);
    const pitch = 0.31 + 0.39 * (1 - spread.value / 100);
    for (const plane of planes) {
      const i = Number(plane.dataset.layer);
      const y = (i - 1.5) * spacing() * 47;
      plane.setAttribute('transform', `matrix(${c} ${-s * pitch} ${s} ${c * pitch} 0 ${y})`);
      plane.classList.toggle('selected', i === idx);
    }
  }
  render = () => {
    const useGL = drawGL && !reduce.matches;
    diagram.style.display = useGL ? 'none' : 'block';
    if (useGL) drawGL();
    else drawDiagram();
    toggle.textContent = Number(spread.value) < 1 ? 'Explode' : 'Assemble';
  };
  spread.oninput = () => {
    cancelAnimationFrame(frame);
    manual = true;
    render();
  };
  toggle.onclick = () => {
    cancelAnimationFrame(frame);
    manual = true;
    const from = Number(spread.value),
      to = from ? 0 : 100;
    const start = performance.now();
    function tick(now) {
      const t = reduce.matches ? 1 : Math.min(1, (now - start) / 480);
      spread.value = from + (to - from) * t * t * (3 - 2 * t);
      render();
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
  };
  function update(v) {
    if (!manual) spread.value = 85 + v * 15;
    progress = v;
    let i = Math.round(v * 3);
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
    if (Number(spread.value) < 50) {
      spread.value = 100;
      render();
    }
    load();
    yaw = 0;
    const v = index / 3,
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

    hint.textContent = 'Drag or use left and right keys to rotate · Illustrative model';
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
    const layers = data.map(() => {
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
    const [glass, board, bat, base] = layers,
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
    for (let j = 0; j < 7; j++)
      block(bat, -0.65, -1.72 - j * 0.09, 0.2, 1 - (j % 3) * 0.19, 0.012, 0.01, 0x727783);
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
        block(board, x, 2.48, z, 2 * w, 2 * w, 0.05, c, w);
    block(board, -0.28, 1.67, 0.13, 1.85, 0.37, 0.05, silver);
    block(glass, 0, 0, 0, 3.42, 6.79, 0.11, black, 0.48);
    for (let i = 0; i < 5; i++)
      block(board, -1.22 + i * 0.37, 1.67, 0.19, 0.22, 0.24, 0.05, i % 2 ? gold : black);
    for (let i = 0; i < 9; i++)
      block(base, -1.17 + 0.29 * i, -2.86, 0.32, 0.18, 0.34, 0.07, i % 3 ? 0x424c65 : gold);
    block(base, 0, 0, 0.31, 2.65, 2.65, 0.05, 0x9b5424, 1.325);
    block(base, 0, 0, 0.37, 2.4, 2.4, 0.04, black, 1.2);
    block(base, 1.71, 0.7, 0.14, 0.08, 1, 0.075, silver);
    block(bat, -0.31, -0.27, 0.2, 0.27, 0.81, 0.01, 0xeaecef);
    block(bat, -0.31, -0.27, 0.2, 0.8, 0.27, 0.01, 0xeaecef);
    let screen = block(glass, 0, 0, 0.11, 3.26, 6.6, 0.02, 0x164bff, 0.41);
    screen.material = new T.ShaderMaterial({
      vertexShader:
        'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 p;void main(){float v=length(p-vec2(2.,1.8));vec3 c=mix(vec3(.01,.03,.14),vec3(.05,.27,1.),smoothstep(1.,3.,v));c*=.19+.81*(1.-smoothstep(3.,4.8,v));c+=vec3(.36,.65,1.)*exp(-7.*abs(v-3.));gl_FragColor=vec4(c,1.);}',
    });
    block(glass, 0, 2.98, 0.15, 0.8, 0.18, 0.02, black, 0.09);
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
      let unit = Math.min(w / 9, h / 10.7);
      cam.right = w / 2 / unit;
      cam.left = -cam.right;
      cam.top = h / 2 / unit;
      cam.bottom = -cam.top;
      cam.updateProjectionMatrix();
      render();
    }
    const paint = () => {
      if (home.hidden || reduce.matches) return;
      let v = progress;
      macro.style.opacity = 0.19;
      tag.textContent = names[idx];
      // Space every part along the same local normal. No chapter discards a layer.
      const tilt = 0.8 + (0.51 * Number(spread.value)) / 100;
      phone.rotation.set(-tilt, 0.12 * Math.sin(v * Math.PI), angle(), 'YXZ');
      layers.forEach((g, i) => {
        g.position.z = (1.5 - i) * spacing();
      });
      r.render(s, cam);
      const point = layers[idx].position.clone().set(
        ...[
          [0, 2, 0.18],
          [-0.98, 2.48, 0.34],
          [-0.33, -0.25, 0.27],
          [0, -3.4, 0.1],
        ][idx],
      );
      layers[idx].localToWorld(point).project(cam);
      tag.style.left = (point.x + 1) * 50 + '%';
      tag.style.top = (1 - point.y) * 50 + '%';
      tag.classList.toggle('left', point.x > 0);
      tag.hidden =
        Math.abs(point.y) > 0.91 ||
        !layers[idx].visible ||
        Math.abs(point.x) > 0.96 ||
        Math.abs(yaw) > 0.5;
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
  flat.addEventListener('change', schedule);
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
