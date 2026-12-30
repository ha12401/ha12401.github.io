/**
 * Point clouds for the particle figure, one per page section. Each shape is a list of points
 * in a box [-aspect, aspect] x [-1, 1] and a tone per point: 0 = accent, 1 = signal, 2 = faint.
 */
export type Tone = 0 | 1 | 2;
export interface Shape {
  pos: Float32Array;
  tone: Uint8Array;
  aspect: number;
}

/** Small seeded random generator, so every visit draws the same figures. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Builder {
  pos: Float32Array;
  tone: Uint8Array;
  i = 0;
  n: number;
  rand: () => number;
  constructor(n: number, seed: number) {
    this.n = n;
    this.pos = new Float32Array(n * 2);
    this.tone = new Uint8Array(n);
    this.rand = rng(seed);
  }
  gauss() {
    const u = 1 - this.rand();
    const v = this.rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  put(x: number, y: number, tone: Tone) {
    if (this.i >= this.n) return;
    this.pos[this.i * 2] = x;
    this.pos[this.i * 2 + 1] = y;
    this.tone[this.i] = tone;
    this.i++;
  }
  line(x0: number, y0: number, x1: number, y1: number, count: number, tone: Tone, jitter = 0.006) {
    for (let k = 0; k < count; k++) {
      const t = this.rand();
      this.put(x0 + (x1 - x0) * t + this.gauss() * jitter, y0 + (y1 - y0) * t + this.gauss() * jitter, tone);
    }
  }
  dashed(x0: number, y0: number, x1: number, y1: number, count: number, tone: Tone, dashes = 9) {
    for (let k = 0; k < count; k++) {
      let t = this.rand();
      t = (Math.floor(t * dashes) + (t * dashes - Math.floor(t * dashes)) * 0.55) / dashes;
      this.put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, tone);
    }
  }
  curve(p: number[], count: number, tone: Tone, jitter = 0.005) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = p;
    for (let k = 0; k < count; k++) {
      const t = this.rand();
      const m = 1 - t;
      const x = m * m * m * x0 + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * x3;
      const y = m * m * m * y0 + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t * y3;
      this.put(x + this.gauss() * jitter, y + this.gauss() * jitter, tone);
    }
  }
  cluster(x: number, y: number, sigma: number, count: number, tone: Tone) {
    for (let k = 0; k < count; k++) this.put(x + this.gauss() * sigma, y + this.gauss() * sigma, tone);
  }
  fill(x: number, y: number, w: number, h: number, count: number, tone: Tone) {
    for (let k = 0; k < count; k++) this.put(x + this.rand() * w, y + this.rand() * h, tone);
  }
  frame(x: number, y: number, w: number, h: number, count: number, tone: Tone, jitter = 0.005) {
    const per = 2 * (w + h);
    for (let k = 0; k < count; k++) {
      let d = this.rand() * per;
      let px: number;
      let py: number;
      if (d < w) [px, py] = [x + d, y];
      else if ((d -= w) < h) [px, py] = [x + w, y + d];
      else if ((d -= h) < w) [px, py] = [x + w - d, y + h];
      else [px, py] = [x, y + h - (d - w)];
      this.put(px + this.gauss() * jitter, py + this.gauss() * jitter, tone);
    }
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, rot: number, count: number, tone: Tone, jitter = 0.006) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    for (let k = 0; k < count; k++) {
      const a = this.rand() * Math.PI * 2;
      const ex = Math.cos(a) * rx;
      const ey = Math.sin(a) * ry;
      this.put(cx + ex * c - ey * s + this.gauss() * jitter, cy + ex * s + ey * c + this.gauss() * jitter, tone);
    }
  }
  /** Fill any points left over (rounding) with faint dust inside the box. */
  done(aspect: number): Shape {
    while (this.i < this.n) this.put((this.rand() * 2 - 1) * aspect, this.rand() * 2 - 1, 2);
    return { pos: this.pos, tone: this.tone, aspect };
  }
}

const share = (n: number, f: number) => Math.round(n * f);

/** Letters drawn from a font, e.g. the monogram. Falls back to dust if canvas text is unavailable. */
export function text(n: number, label: string, font: string): Shape {
  const b = new Builder(n, 11);
  const w = 900;
  const h = 520;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return b.done(1);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = font;
  ctx.fillText(label, w / 2, h / 2 + h * 0.04);
  const data = ctx.getImageData(0, 0, w, h).data;
  const xs: number[] = [];
  const ys: number[] = [];
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (data[(y * w + x) * 4 + 3] > 140) {
        xs.push(x);
        ys.push(y);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (!xs.length) return b.done(1);
  const half = (maxY - minY) / 2 || 1;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const aspect = (maxX - minX) / 2 / half;
  for (let k = 0; k < n; k++) {
    const j = Math.floor(b.rand() * xs.length);
    const x = (xs[j] - cx + (b.rand() - 0.5) * 2) / half;
    const y = (ys[j] - cy + (b.rand() - 0.5) * 2) / half;
    b.put(x, y, b.rand() < 0.11 ? 1 : 0);
  }
  return b.done(aspect);
}

/** Lit paths through the network (one node per layer), used when a skill is hovered. */
export const networkPaths = [
  [0, 0, 1, 0],
  [1, 2, 2, 0],
  [2, 1, 3, 1],
  [1, 3, 4, 1],
  [2, 4, 2, 1],
];

/** A small neural network: four layers, every link faint, one path lit. */
export function network(n: number, path: number[] = [1, 3, 1, 0]): Shape {
  const b = new Builder(n, 31);
  const layers = [3, 5, 5, 2];
  const xs = [-1.05, -0.35, 0.35, 1.05];
  const nodes = layers.map((count, l) =>
    Array.from({ length: count }, (_, k) => [xs[l], count === 1 ? 0 : -0.82 + (1.64 * k) / (count - 1)]),
  );
  const lit = path;
  let edges = 0;
  for (let l = 0; l < layers.length - 1; l++) edges += layers[l] * layers[l + 1];
  const perEdge = Math.floor(share(n, 0.34) / edges);
  for (let l = 0; l < layers.length - 1; l++)
    for (const [x0, y0] of nodes[l]) for (const [x1, y1] of nodes[l + 1]) b.line(x0, y0, x1, y1, perEdge, 2, 0.004);
  for (let l = 0; l < layers.length - 1; l++) {
    const [x0, y0] = nodes[l][lit[l]];
    const [x1, y1] = nodes[l + 1][lit[l + 1]];
    b.line(x0, y0, x1, y1, share(n, 0.06), 1, 0.006);
  }
  const total = layers.reduce((a, c) => a + c, 0);
  const perNode = Math.floor(share(n, 0.46) / total);
  nodes.forEach((layer, l) =>
    layer.forEach(([x, y], k) => b.cluster(x, y, 0.045, perNode, lit[l] === k ? 1 : 0)),
  );
  return b.done(1.15);
}

/** A workflow graph: a trigger fans out to three steps that meet at one output. `lit` picks a step. */
export function workflow(n: number, lit = -1): Shape {
  const b = new Builder(n, 41);
  const boxW = 0.78;
  const boxH = 0.36;
  const ys = [-0.66, 0, 0.66];
  const on = (k: number): Tone => (lit === k ? 1 : 0);
  const wire = (k: number): Tone => (lit === -1 || lit === k ? 1 : 2);
  ys.forEach((y, k) => {
    b.frame(-boxW / 2, y - boxH / 2, boxW, boxH, share(n, 0.13), on(k));
    b.fill(-boxW / 2 + 0.07, y - 0.05, boxW * 0.55, 0.035, share(n, 0.02), on(k));
    b.fill(-boxW / 2 + 0.07, y + 0.04, boxW * 0.35, 0.03, share(n, 0.012), lit === k ? 1 : 2);
  });
  b.frame(-1.32, -0.13, 0.26, 0.26, share(n, 0.05), 1);
  b.frame(1.06, -0.13, 0.26, 0.26, share(n, 0.05), 1);
  ys.forEach((y, k) => {
    b.curve([-1.06, 0, -0.75, 0, -0.75, y, -boxW / 2, y], share(n, 0.035), wire(k));
    b.curve([boxW / 2, y, 0.75, y, 0.75, 0, 1.06, 0], share(n, 0.035), wire(k));
    b.cluster(-boxW / 2, y, 0.018, share(n, 0.008), wire(k));
    b.cluster(boxW / 2, y, 0.018, share(n, 0.008), wire(k));
  });
  return b.done(1.35);
}

/** A rising timeline: milestones joined by a line, each with a stem to the axis. */
export function timeline(n: number): Shape {
  const b = new Builder(n, 51);
  const points = [
    [-1.1, 0.55],
    [-0.55, 0.3],
    [0, 0.12],
    [0.55, -0.22],
    [1.1, -0.6],
  ];
  b.line(-1.3, 0.85, 1.3, 0.85, share(n, 0.1), 2, 0.004);
  for (let k = -6; k <= 6; k++) b.line(k * 0.2, 0.83, k * 0.2, 0.9, share(n, 0.003), 2, 0.002);
  for (let k = 0; k < points.length - 1; k++) {
    const [x0, y0] = points[k];
    const [x1, y1] = points[k + 1];
    b.line(x0, y0, x1, y1, share(n, 0.07), 1, 0.006);
  }
  points.forEach(([x, y], k) => {
    b.dashed(x, y + 0.1, x, 0.85, share(n, 0.025), 2, 7);
    b.ellipse(x, y, 0.09, 0.09, 0, share(n, k === points.length - 1 ? 0.07 : 0.05), k === points.length - 1 ? 1 : 0);
    b.cluster(x, y, 0.02, share(n, 0.02), 0);
  });
  return b.done(1.3);
}

/** Gradient descent: contour lines of a valley and the zig-zag path down to its minimum. */
export function descent(n: number): Shape {
  const b = new Builder(n, 91);
  const cx = 0.25;
  const cy = 0.1;
  const levels = [0.16, 0.32, 0.5, 0.68, 0.86, 1.04];
  levels.forEach((s, k) => b.ellipse(cx, cy, 1.05 * s, 0.55 * s, -0.45, share(n, 0.07 + k * 0.012), k > 3 ? 2 : 0, 0.005));
  const path = [
    [-1.05, -0.62],
    [-0.62, 0.42],
    [-0.36, -0.36],
    [-0.08, 0.3],
    [0.06, -0.12],
    [0.18, 0.16],
    [0.22, 0.04],
    [cx, cy],
  ];
  for (let k = 0; k < path.length - 1; k++) {
    const [x0, y0] = path[k];
    const [x1, y1] = path[k + 1];
    b.line(x0, y0, x1, y1, share(n, 0.035), 1, 0.005);
    b.cluster(x0, y0, 0.018, share(n, 0.008), 1);
  }
  b.cluster(cx, cy, 0.035, share(n, 0.04), 1);
  return b.done(1.3);
}

/** A benchmark chart: six bars on an axis, the best one lit, with error whiskers. */
export function bars(n: number): Shape {
  const b = new Builder(n, 61);
  const heights = [0.62, 0.95, 0.74, 1.12, 0.84, 1.48];
  const width = 0.26;
  const gap = 0.14;
  const left = -(heights.length * width + (heights.length - 1) * gap) / 2;
  const base = 0.85;
  const area = heights.reduce((a, h) => a + h, 0);
  b.line(left - 0.12, base + 0.02, -left + 0.12, base + 0.02, share(n, 0.05), 2, 0.003);
  for (let k = 0; k <= 4; k++) b.dashed(left - 0.12, base - k * 0.4, -left + 0.12, base - k * 0.4, share(n, 0.012), 2, 24);
  heights.forEach((h, k) => {
    const x = left + k * (width + gap);
    const best = k === heights.length - 1;
    b.fill(x, base - h, width, h, Math.floor((share(n, 0.68) * h) / area), best ? 1 : 0);
    b.frame(x, base - h, width, h, share(n, 0.02), best ? 1 : 0, 0.003);
    b.line(x + width / 2, base - h - 0.12, x + width / 2, base - h + 0.06, share(n, 0.006), 2, 0.002);
    b.line(x + width * 0.3, base - h - 0.12, x + width * 0.7, base - h - 0.12, share(n, 0.004), 2, 0.002);
  });
  return b.done(1.2);
}

/** An envelope, open flap lit. */
export function envelope(n: number): Shape {
  const b = new Builder(n, 71);
  const w = 2.3;
  const h = 1.5;
  const x = -w / 2;
  const y = -h / 2 + 0.1;
  b.frame(x, y, w, h, share(n, 0.4), 0, 0.006);
  b.line(x, y, 0, y + h * 0.56, share(n, 0.14), 1);
  b.line(-x, y, 0, y + h * 0.56, share(n, 0.14), 1);
  b.line(x, y + h, -0.32, y + h * 0.5, share(n, 0.07), 2);
  b.line(-x, y + h, 0.32, y + h * 0.5, share(n, 0.07), 2);
  b.fill(x + 0.05, y + 0.05, w - 0.1, h - 0.1, share(n, 0.12), 2);
  b.cluster(0, y + h * 0.56, 0.03, share(n, 0.04), 1);
  return b.done(1.25);
}

/** A dotted globe (front half bright, back half faint) inside a lit orbit. */
export function sphere(n: number): Shape {
  const b = new Builder(n, 81);
  const m = share(n, 0.8);
  const tilt = 0.42;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let k = 0; k < m; k++) {
    const py = 1 - (2 * (k + 0.5)) / m;
    const r = Math.sqrt(1 - py * py);
    const th = golden * k;
    const px = Math.cos(th) * r;
    const pz = Math.sin(th) * r;
    const y2 = py * Math.cos(tilt) - pz * Math.sin(tilt);
    const z2 = py * Math.sin(tilt) + pz * Math.cos(tilt);
    b.put(px * 0.82 + b.gauss() * 0.004, y2 * 0.82 + b.gauss() * 0.004, z2 > 0 ? 0 : 2);
  }
  b.ellipse(0, 0, 1.22, 0.3, -0.26, share(n, 0.16), 1, 0.008);
  return b.done(1.25);
}
