// Runs canvas and WebGL scenes safely, plus two tactile controls. No dependencies.

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// stage(canvas, draw): draw(seconds, width, height, ratio) is called with sizes in real pixels.
// Draws one frame at once, stops off screen, when the tab is hidden or when paused, and shows a single
// frame at `rest` seconds under reduced motion. Returns { pause, play, paused, redraw, destroy }.
export function stage(canvas, draw, { rest = 4, maxRatio = 2 } = {}) {
  let raf = 0,
    time = 0,
    last = 0,
    seen = true,
    paused = false,
    dead = false;
  const ratio = () => Math.min(devicePixelRatio || 1, maxRatio);
  const paint = () => {
    if (canvas.width && canvas.height) draw(still() ? rest : time, canvas.width, canvas.height, ratio());
  };
  const size = () => {
    const w = Math.round(canvas.clientWidth * ratio()),
      h = Math.round(canvas.clientHeight * ratio());
    if (w && h && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w;
      canvas.height = h;
    }
    paint();
  };
  const tick = now => {
    time += Math.max(0, Math.min(0.05, (now - last) / 1000)); // capped, so a pause never causes a jump and time never runs back
    last = now;
    paint();
    raf = requestAnimationFrame(tick);
  };
  const update = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!dead && seen && !paused && !document.hidden && !still()) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!dead) paint();
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    update();
  });
  io.observe(canvas);
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('visibilitychange', update);
  mq.addEventListener('change', update);
  size();
  update();
  return {
    pause() {
      paused = true;
      update();
    },
    play() {
      paused = false;
      update();
    },
    get paused() {
      return paused;
    },
    redraw: paint,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
      mq.removeEventListener('change', update);
    },
  };
}

// shader(canvas, fragment, uniforms): full-canvas fragment shader (WebGL 1). `uniforms()` returns
// { name: number | [2 to 4 numbers] }. uTime and uSize are provided. Returns null without WebGL and hides the
// canvas, so whatever CSS ground is behind it shows. Give that element a good-looking background.
export function shader(canvas, fragment, uniforms = () => ({}), options) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  const fail = why => {
    if (why) console.warn('shader:', why);
    canvas.style.visibility = 'hidden';
    return null;
  };
  if (!gl) return fail();
  const program = gl.createProgram(),
    where = {};
  const build = () => {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],
      [gl.FRAGMENT_SHADER, 'precision highp float;uniform float uTime;uniform vec2 uSize;\n' + fragment],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return gl.getShaderInfoLog(s) || 'compile failed';
      gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return gl.getProgramInfoLog(program) || 'link failed';
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  };
  const error = build();
  if (error) return fail(error);
  const scene = stage(
    canvas,
    (t, w, h) => {
      gl.viewport(0, 0, w, h);
      for (const [k, v] of Object.entries({ uTime: t, uSize: [w, h], ...uniforms() })) {
        const at = (where[k] ??= gl.getUniformLocation(program, k)),
          list = [].concat(v);
        gl[`uniform${list.length}fv`](at, list);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    options,
  );
  canvas.addEventListener('webglcontextlost', () => {
    scene.destroy();
    fail();
  });
  return scene;
}

// hold(button, done): press and hold with pointer, Space or Enter. A screen reader's click cannot be held,
// so it asks `question` instead. Call button.classList.remove('is-done') to reset.
export function hold(button, done, { ms = 900, question = 'Are you sure?' } = {}) {
  button.dataset.text ??= button.textContent.trim();
  button.style.setProperty('--hold-ms', ms + 'ms');
  let timer = 0,
    busy = false;
  const stop = () => {
    clearTimeout(timer);
    timer = 0;
    button.classList.remove('is-holding');
  };
  const finish = () => {
    stop();
    button.classList.add('is-done');
    done();
  };
  const start = () => {
    if (timer || button.disabled || button.classList.contains('is-done')) return;
    busy = true;
    button.classList.add('is-holding');
    timer = setTimeout(finish, ms);
  };
  button.addEventListener('pointerdown', e => {
    if (e.button === 0) start();
  });
  for (const type of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) button.addEventListener(type, stop);
  button.addEventListener('contextmenu', e => {
    if (timer) e.preventDefault();
  });
  button.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) start();
    }
  });
  button.addEventListener('keyup', e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      stop();
      busy = false;
    }
  });
  button.addEventListener('click', e => {
    if (e.detail === 0 && !busy && !button.classList.contains('is-done') && confirm(question)) finish();
    busy = false;
  });
}

// litEdges(group): updates the pointer position for every .s-edge in the group, once per frame.
export function litEdges(group) {
  const cards = [...group.querySelectorAll('.s-edge')];
  let raf = 0;
  group.classList.add('s-lit');
  group.addEventListener('pointermove', e => {
    if (raf || e.pointerType === 'touch') return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const boxes = cards.map(c => c.getBoundingClientRect());
      cards.forEach((c, i) => {
        c.style.setProperty('--px', e.clientX - boxes[i].left + 'px');
        c.style.setProperty('--py', e.clientY - boxes[i].top + 'px');
      });
    });
  });
}
