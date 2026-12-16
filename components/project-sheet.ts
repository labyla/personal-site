import { PROJECT_STUDIES } from "./project-studies-data.ts";

export type Point = { x: number; y: number };
export type Slot = { col: number; row: number; index: number };
export const wrap = (n: number, period: number) => ((n % period) + period) % period;

export const phases = [0, .43, .12, .65, .2, .72, .34];
const phase = (col: number) => phases[wrap(col + 3, phases.length)];

export function sheetLayout(width: number, height: number) {
  const detail = Math.min(width * .6, height * .4125);
  const gap = detail * .04;
  return { width, height, detail, dx: detail + gap, dy: detail * 4 / 3 + gap };
}

type Layout = ReturnType<typeof sheetLayout>;

export function slotAt(col: number, row: number): Slot {
  return { col, row, index: wrap(row + 2 * col + Math.floor(col / 2), PROJECT_STUDIES.length) };
}

// Keep the focus path in grid steps so resizing never changes the chosen copy.
export function focusPoint({ col, row }: Slot) {
  return { x: col, y: row + phase(col) };
}

export function sameSlot(a: Slot, b: Slot) {
  return a.col === b.col && a.row === b.row;
}

export const waveDelayMs = 100;

export function edgeImpulse(ms: number) {
  if (ms <= 0 || ms >= 500) return 0;
  const phase = (start: number, end: number, from: number, to: number) => {
    const t = (ms - start) / (end - start);
    return from + (to - from) * t * t * (3 - 2 * t);
  };
  if (ms < waveDelayMs) return phase(0, waveDelayMs, 0, .058);
  if (ms < 225) return phase(waveDelayMs, 225, .058, -.021);
  if (ms < 350) return phase(225, 350, -.021, .005);
  return phase(350, 500, .005, 0);
}

export const dragLagMs = 72;
export const focusDurationMs = 1020;

// Time-based following keeps the same lag across different display refresh rates.
export function followDrag(position: Point, target: Point, elapsedMs: number) {
  const follow = 1 - Math.exp(-elapsedMs / dragLagMs);
  return {
    x: position.x + (target.x - position.x) * follow,
    y: position.y + (target.y - position.y) * follow,
  };
}

// Quintic easing starts and ends at zero acceleration. Keep velocity on retarget.
export function focusFrame(from: Point, velocity: Point, to: Point, t: number) {
  const blend = t ** 3 * (10 - 15 * t + 6 * t ** 2);
  const tangent = t * (1 - t) ** 5 * (1 + 5 * t);
  const x = to.x - from.x, y = to.y - from.y;
  const rate = 30 * t ** 2 * (1 - t) ** 2;
  const carry = (1 - t) ** 4 * (1 + 4 * t - 35 * t ** 2);
  return {
    position: { x: from.x + x * blend + velocity.x * tangent, y: from.y + y * blend + velocity.y * tangent },
    velocity: { x: x * rate + velocity.x * carry, y: y * rate + velocity.y * carry },
  };
}

export const lensStrength = .47;
export const lensRadiusSquared = 3.3;

// Match the shader in portrait units. Each edge midpoint stays fixed as
// the gently curved print flattens into the detail view.
export function sheetPoint(p: Point, { detail }: Layout) {
  const r2 = (p.x ** 2 + (p.y * .75) ** 2) / detail ** 2;
  const scale = 1 + lensStrength * (r2 - .25) / (r2 + lensRadiusSquared);
  return { x: p.x * scale, y: p.y * scale };
}

export function hit(p: Point, position: Point, layout: Layout) {
  const sample = sheetPoint(p, layout);
  const x = sample.x / layout.dx + position.x;
  const col = Math.floor(x + .5);
  const y = sample.y / layout.dy + position.y - phase(col);
  const row = Math.floor(y + .5);
  const radius = layout.detail * .055;
  const dx = Math.max(0, Math.abs(x - col) * layout.dx - layout.detail / 2 + radius);
  const dy = Math.max(0, Math.abs(y - row) * layout.dy - layout.detail * 2 / 3 + radius);
  return dx * dx + dy * dy <= radius * radius ? slotAt(col, row) : null;
}

export function nearest(index: number | null, position: Point, { dx, dy }: Layout) {
  const column = Math.round(position.x);
  let best = Infinity, result: Slot | undefined;
  for (let col = column - 3; col <= column + 3; col++) {
    const row = Math.round(position.y - phase(col));
    for (let j = row - 2; j <= row + 2; j++) {
      const slot = slotAt(col, j);
      if (index !== null && slot.index !== index) continue;
      const distance = ((col - position.x) * dx) ** 2 + ((j + phase(col) - position.y) * dy) ** 2;
      if (distance < best) { best = distance; result = slot; }
    }
  }
  return result!;
}

// The last viewport belongs to the new cover. No scroll delta crosses the handoff.
export function projectScroll(top: number, height: number, total: number) {
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const remaining = total - height - top;
  return {
    reading: clamp(top / height),
    arrival: clamp(1 - remaining / (height * 1.65)),
    complete: remaining <= 1 && top > height,
  };
}

// Scroll is measured in scene steps. Leave a rest on either side of each sweep.
export function sceneFrame(step: number, count: number, reduced: boolean) {
  const at = Math.max(0, Math.min(step, count - 1));
  const from = Math.floor(at);
  const phase = Math.max(0, Math.min(1, (at - from - .22) / .56));
  return { from, phase: reduced ? Number(phase >= .5) : phase };
}
