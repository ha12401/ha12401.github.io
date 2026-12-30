/**
 * Halftone covers for the project cards, drawn at build time as SVG circles.
 * Each motif returns a brightness (0–1) for a point (u, v) in the unit square; bright points get
 * big dots, dark points small ones, and a few dots are picked out in the second colour.
 */
import { rng } from "./shapes";

export type Motif = "bars" | "peaks" | "nodes";
export interface Dot {
  x: number;
  y: number;
  r: number;
  o: number;
  lit: boolean;
}

const gauss = (d: number, w: number) => Math.exp(-(d * d) / (w * w));

function segment(u: number, v: number, a: number[], b: number[]) {
  const [x1, y1] = a;
  const [x2, y2] = b;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((u - x1) * dx + (v - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(u - (x1 + t * dx), v - (y1 + t * dy));
}

const motifs: Record<Motif, (u: number, v: number) => { value: number; hot: boolean }> = {
  // A benchmark chart: six bars, the last one tallest.
  bars: (u, v) => {
    const heights = [0.38, 0.6, 0.48, 0.72, 0.56, 0.86];
    const k = Math.floor(u * heights.length);
    const inBar = (u * heights.length) % 1;
    const top = 0.94 - heights[Math.min(k, heights.length - 1)];
    const inside = inBar > 0.18 && inBar < 0.82 && v > top && v < 0.94;
    return { value: inside ? 0.62 + 0.38 * ((v - top) / (0.94 - top)) : 0.1, hot: inside && k === heights.length - 1 };
  },
  // A range of peaks, brightest at the summit.
  peaks: (u, v) => {
    const ridge = 0.82 - (0.55 * gauss(u - 0.52, 0.16) + 0.34 * gauss(u - 0.2, 0.13) + 0.38 * gauss(u - 0.84, 0.12));
    if (v < ridge) return { value: 0.08 + 0.1 * gauss(v - ridge, 0.05), hot: false };
    return { value: 0.55 + 0.45 * Math.min(1, (v - ridge) * 3), hot: Math.abs(u - 0.52) < 0.05 && v - ridge < 0.12 };
  },
  // A small workflow: four nodes joined by links.
  nodes: (u, v) => {
    const nodes = [
      [0.14, 0.5],
      [0.45, 0.24],
      [0.45, 0.76],
      [0.84, 0.5],
    ];
    const links = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ];
    let near = 0;
    let hot = false;
    nodes.forEach(([x, y], i) => {
      const d = Math.hypot(u - x, (v - y) * 0.6);
      near = Math.max(near, gauss(d, 0.09));
      if (d < 0.05 && (i === 0 || i === 3)) hot = true;
    });
    for (const [a, b] of links) near = Math.max(near, 0.75 * gauss(segment(u, v, nodes[a], nodes[b]), 0.028));
    return { value: 0.08 + 0.92 * near, hot };
  },
};

export function halftone(motif: Motif, seed: number, cols = 30, rows = 16): Dot[] {
  const rand = rng(seed);
  const dots: Dot[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const u = (i + 0.5) / cols;
      const v = (j + 0.5) / rows;
      const { value, hot } = motifs[motif](u, v);
      const jitter = (rand() - 0.5) * 0.16;
      const level = Math.max(0, Math.min(1, value + jitter));
      const lit = (hot && rand() < 0.45) || rand() < 0.025;
      dots.push({ x: i * 10 + 5, y: j * 10 + 5, r: 0.6 + 3.6 * level, o: 0.3 + 0.7 * level, lit });
    }
  }
  return dots;
}
