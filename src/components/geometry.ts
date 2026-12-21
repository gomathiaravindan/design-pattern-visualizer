export const CANVAS = { width: 800, height: 440 };
export const NODE = { width: 168, height: 58 };

export interface Point {
  x: number;
  y: number;
}

/** Where a line from the box centre towards `toward` leaves the box. */
export function boxExit(center: Point, toward: Point, pad = 6): Point {
  const dx = toward.x - center.x;
  const dy = toward.y - center.y;
  if (dx === 0 && dy === 0) return center;
  const hw = NODE.width / 2 + pad;
  const hh = NODE.height / 2 + pad;
  const scale = Math.min(dx === 0 ? Infinity : hw / Math.abs(dx), dy === 0 ? Infinity : hh / Math.abs(dy));
  return { x: center.x + dx * scale, y: center.y + dy * scale };
}

export interface EdgeGeometry {
  start: Point;
  control: Point;
  end: Point;
  /** SVG path string for a quadratic curve. */
  d: string;
  /** Middle of the curve, used for the label. */
  mid: Point;
}

/** Quadratic curve between two boxes. `curve` pushes the middle sideways. */
export function edgeGeometry(a: Point, b: Point, curve = 0): EdgeGeometry {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  // Unit normal to the line a -> b
  const nx = -(b.y - a.y) / len;
  const ny = (b.x - a.x) / len;
  const control = { x: mx + nx * curve, y: my + ny * curve };
  const start = boxExit(a, control);
  const end = boxExit(b, control);
  const mid = pointOnQuad(start, control, end, 0.5);
  return {
    start,
    control,
    end,
    mid,
    d: `M ${r(start.x)} ${r(start.y)} Q ${r(control.x)} ${r(control.y)} ${r(end.x)} ${r(end.y)}`,
  };
}

export function pointOnQuad(p0: Point, c: Point, p1: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x,
    y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y,
  };
}

function r(n: number) {
  return Math.round(n * 10) / 10;
}
