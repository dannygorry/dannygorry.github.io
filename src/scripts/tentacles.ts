import { ART, curlAt, mesh, swing } from '../lib/mesh';
import type { Point, PoseChange } from './pose';

/** How far the canvas spills past the stage on each side, so a raised arm is never cut off. */
const SPILL = 0.03;

const VERTEX = `#version 300 es
in vec2 point;
in vec2 where; // which arm, how far along it
uniform vec2 pivots[9];
uniform float grip[9];
uniform float time, life, size, press;
uniform vec4 place;
out vec2 source;
out float held;

void main() {
  int i = int(where.x + .5);
  float s = where.y, bend = s * sqrt(s), n = where.x;
  float sway = .65 * sin(time * .9 + n * 1.9 - s * 2.6) + .35 * sin(time * .53 + n * 3.1 - s * 1.3);
  float side = pivots[i].x < 626. ? 1. : -1.;
  float angle = bend * (life * sway * .075 + side * grip[i] * .15);
  vec2 d = point - pivots[i];
  vec2 p = pivots[i] + vec2(d.x * cos(angle) - d.y * sin(angle), d.x * sin(angle) + d.y * cos(angle));
  // The head breathes.
  float head = i == 0 ? 1. - smoothstep(60., 480., point.y) : 0.;
  float breath = head * (life * sin(time * .8) - press * 7.);
  p += vec2((point.x - 626.) * .007, -4.) * breath;
  source = point;
  held = min(grip[i], 1.) * smoothstep(0., .3, s);
  vec2 at = place.xy + p / size * place.zw;
  gl_Position = vec4(at.x * 2. - 1., 1. - at.y * 2., 0., 1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 source;
in float held;
uniform sampler2D art;
uniform float size, blink, width;
uniform vec2 gaze;
out vec4 colour;

// One level of detail everywhere: letting the GPU choose smears the picture where the mesh stretches.
vec4 look(vec2 p) { return textureLod(art, p / size, max(0., log2(float(textureSize(art, 0).x) / width))); }

// How far inside a box centred on zero a point is: 1 inside, 0 outside, soft over the last pixel or so.
float inside(vec2 p, vec2 half_size, float soft) {
  vec2 d = smoothstep(half_size + soft, half_size - soft, abs(p));
  return d.x * d.y;
}

// Redraws one eye with its pupil moved and its lid lowered.
// turn is 1 for the left eye and -1 for the right, which mirrors it.
vec4 eye(vec2 p, vec2 pupil, float middle, float turn) {
  float x = p.x - middle, across = abs(x) / 60.;
  if (across > 1. || p.y < 336. || p.y > 446.) return look(p);
  float lid = 375.5 + 17.5 * pow(clamp((x * turn + 54.) / 109., 0., 1.), 1.8);
  float under = 390. + 42. * sqrt(max(0., 1. - x * x / 3136.));
  float edge = mix(lid, max(lid, under + 7.), blink * (1. - smoothstep(.9, 1., across)));
  vec4 white = mix(look(p), look(vec2(p.x, 407. + (p.y - pupil.y) * .2)), inside(p - pupil, vec2(34., 13.), 3.5) * smoothstep(lid, lid + 2., p.y));
  vec2 at = p - pupil - gaze;
  vec4 open = mix(white, look(pupil + at), inside(at, vec2(27.5, 7.5), .8) * smoothstep(lid + 1., lid + 3., p.y));
  vec4 shut = look(vec2(p.x, 336. + (p.y - 336.) * (lid - 336.) / (edge - 336.)));
  return mix(shut, open, smoothstep(edge - 1., edge, p.y));
}

void main() {
  colour = source.x < 626. ? eye(source, vec2(512., 393.7), 511., 1.) : eye(source, vec2(746.6, 395.2), 748., -1.);
  colour.rgb = min(colour.rgb * (1. + .35 * held) + vec3(.07, .05, .16) * held * colour.a, colour.a);
}`;

function build(gl: WebGL2RenderingContext, picture: HTMLImageElement) {
  const program = gl.createProgram()!;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const { size, step, count, arm, along } = mesh;
  const points = new Float32Array(count * count * 4);
  const corners: number[] = [];
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      const i = row * count + col;
      points.set([Math.min(col * step, size), Math.min(row * step, size), arm[i], along[i] / 255], i * 4);
      if (row && col) corners.push(i - count - 1, i - count, i - 1, i - 1, i - count, i);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(corners), gl.STATIC_DRAW);
  for (const [name, offset] of [
    ['point', 0],
    ['where', 8],
  ] as const) {
    const slot = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 16, offset);
  }

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const spread = 1 + SPILL * 2;
  gl.uniform1f(uniform('size'), size);
  gl.uniform2fv(uniform('pivots'), mesh.pivots.flat());
  gl.uniform4f(uniform('place'), (ART.left + SPILL) / spread, (ART.top + SPILL) / spread, ART.width / spread, ART.height / spread);
  const at = { time: uniform('time'), life: uniform('life'), press: uniform('press'), grip: uniform('grip'), gaze: uniform('gaze'), blink: uniform('blink'), width: uniform('width') };

  return (pose: { time: number; life: number; press: number; grip: Float32Array; gaze: number[]; blink: number }) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(at.time, pose.time);
    gl.uniform1f(at.life, pose.life);
    gl.uniform1f(at.press, pose.press);
    gl.uniform1fv(at.grip, pose.grip);
    gl.uniform2f(at.gaze, pose.gaze[0], pose.gaze[1]);
    gl.uniform1f(at.blink, pose.blink);
    gl.uniform1f(at.width, (gl.drawingBufferWidth * ART.width) / spread);
    gl.drawElements(gl.TRIANGLES, corners.length, gl.UNSIGNED_SHORT, 0);
  };
}

/** A slow blink now and then. 0 is as drawn, 1 is shut. */
function blinkAt(time: number): number {
  const since = (time + 2.2) % 5.7;
  return since < 0.42 ? Math.sin((since / 0.42) * Math.PI) ** 0.7 : 0;
}

/** Brings the still picture to life. If the browser can't, the picture simply stays. */
export async function startTentacles(stage: HTMLElement, picture: HTMLImageElement, canvas: HTMLCanvasElement): Promise<void> {
  try {
    await picture.decode();
  } catch {
    return;
  }
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  let paint = gl && build(gl, picture);
  if (!gl || !paint) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const grip = new Float32Array(9);
  const gaze = [0, 0];
  let aim = [0, 0];
  let lifted = new Set((stage.dataset.lifted ?? '').split(' ').filter(Boolean).map(Number));
  let watching = false;
  let asleep = false;
  let quick = false;
  const lid = { now: 0, aim: 0 };
  let press = 0;
  let onScreen = true;
  let time = 0;
  let last = 0;
  let frame = 0;

  const carried = stage.querySelector<HTMLElement>('[data-carried]');
  const lift = (arm: number) => (lifted.has(arm) ? (quick ? 1.5 : 1) : 0);

  const draw = () => {
    if (!paint) return;
    const still = calm.matches;
    const life = still ? 0 : 1;
    paint({ time, life, press, grip, gaze: still ? [0, 0] : gaze, blink: Math.max(lid.now, still ? 0 : blinkAt(time)) });
    if (carried) {
      const arm = Number(carried.dataset.carried);
      const at = curlAt(arm, swing(arm, 0.9, time, life, grip[arm]));
      carried.style.left = `${at.x * 100}%`;
      carried.style.top = `${at.y * 100}%`;
    }
  };

  const tick = (now: number) => {
    // Checked here too: reading calm.matches while drawing can swallow its change event.
    if (!paint || calm.matches) return update();
    const step = Math.min(0.05, (now - last) / 1000);
    last = now;
    // Everything slows down in its sleep.
    time += step * (asleep ? 0.5 : 1);
    const ease = 1 - Math.exp(-step * 7);
    const armEase = 1 - Math.exp(-step * (quick ? 20 : 7));
    for (let arm = 1; arm < grip.length; arm++) grip[arm] += (lift(arm) - grip[arm]) * armEase;
    gaze[0] += (aim[0] - gaze[0]) * ease;
    gaze[1] += (aim[1] - gaze[1]) * ease;
    lid.now += (lid.aim - lid.now) * (1 - Math.exp(-step * (asleep ? 1.4 : 9)));
    press *= Math.exp(-step * 8);
    draw();
    frame = requestAnimationFrame(tick);
  };

  /** Runs only while someone can see it and hasn't asked for less motion. */
  const update = () => {
    cancelAnimationFrame(frame);
    if (!paint) return;
    if (calm.matches) {
      for (let arm = 1; arm < grip.length; arm++) grip[arm] = lift(arm);
      lid.now = lid.aim;
      press = 0;
      draw();
    } else if (onScreen && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const lookAt = ({ x, y }: Point) => {
    const box = stage.getBoundingClientRect();
    const dx = (x - box.left) / box.width - 0.5;
    const dy = (y - box.top) / box.height - 0.3;
    const far = Math.max(0.3, Math.hypot(dx, dy));
    aim = [(dx / far) * 9, dy > 0 ? (dy / far) * 9 : (dy / far) * 1.5];
  };

  const fit = () => {
    const sharp = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * sharp);
    canvas.height = Math.round(canvas.clientHeight * sharp);
    draw();
  };

  addEventListener('pointermove', (event) => event.pointerType === 'mouse' && !watching && lookAt({ x: event.clientX, y: event.clientY }), { passive: true });
  stage.addEventListener('octopus:pose', (event) => {
    const change = (event as PoseChange).detail;
    if (change.lifted) lifted = new Set(change.lifted);
    if (change.lid !== undefined) lid.aim = change.lid;
    if (change.asleep !== undefined) asleep = change.asleep;
    if (change.quick !== undefined) quick = change.quick;
    if (change.poke) press = 1;
    if (change.look !== undefined) {
      watching = change.look !== null;
      if (change.look) lookAt(change.look);
      else aim = [0, 0];
    }
    update();
  });
  calm.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(stage);
  new ResizeObserver(fit).observe(canvas);
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    paint = null;
    stage.removeAttribute('data-live');
  });

  fit();
  stage.setAttribute('data-live', '');
  update();
}
