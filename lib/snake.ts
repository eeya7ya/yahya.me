// The shape of the roadmap's snake: a band that swings through a list of points
// and gets wider from its first point to its last (components/SnakeRoadmap.tsx).

/** A point the snake passes, moving along ("h") or down ("v") the page there. */
export type Point = { x: number; y: number; heading: "h" | "v" };

export type Snake = {
  /** Outline of the band, to fill. */
  body: string;
  /** Its middle line, used to draw it from start to end. */
  spine: string;
  /** For each point, how far along the snake it is, from 0 to 1. */
  progress: number[];
};

const STEPS = 32;

export function snake(points: Point[], startWidth: number, endWidth: number): Snake {
  const line: { x: number; y: number; dx: number; dy: number; length: number }[] = [];
  const passed: number[] = [0];
  let spine = `M${at(points[0])}`;
  let length = 0;

  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const [c, d] = controls(a, b);
    spine += `C${at(c)} ${at(d)} ${at(b)}`;
    for (let s = i === 1 ? 0 : 1; s <= STEPS; s++) {
      const t = s / STEPS;
      const u = 1 - t;
      const place = (k: "x" | "y") =>
        u ** 3 * a[k] + 3 * u * u * t * c[k] + 3 * u * t * t * d[k] + t ** 3 * b[k];
      const slope = (k: "x" | "y") =>
        u * u * (c[k] - a[k]) + 2 * u * t * (d[k] - c[k]) + t * t * (b[k] - d[k]);
      const [x, y, dx, dy] = [place("x"), place("y"), slope("x"), slope("y")];
      const last = line[line.length - 1];
      if (last) length += Math.hypot(x - last.x, y - last.y);
      line.push({ x, y, dx, dy, length });
    }
    passed.push(length);
  }

  const left: string[] = [];
  const right: string[] = [];
  for (const p of line) {
    const half = (startWidth + (endWidth - startWidth) * (p.length / length)) / 2;
    const speed = Math.hypot(p.dx, p.dy) || 1;
    const [nx, ny] = [(-p.dy / speed) * half, (p.dx / speed) * half];
    left.push(at({ x: p.x + nx, y: p.y + ny }));
    right.push(at({ x: p.x - nx, y: p.y - ny }));
  }
  return {
    body: `M${left.join("L")}L${right.reverse().join("L")}Z`,
    spine,
    progress: passed.map((p) => p / length),
  };
}

function controls(a: Point, b: Point) {
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  if (a.heading === b.heading) {
    return a.heading === "h"
      ? [{ x: mid.x, y: a.y }, { x: mid.x, y: b.y }]
      : [{ x: a.x, y: mid.y }, { x: b.x, y: mid.y }];
  }
  return a.heading === "h"
    ? [{ x: a.x + (b.x - a.x) * 0.6, y: a.y }, { x: b.x, y: b.y - (b.y - a.y) * 0.6 }]
    : [{ x: a.x, y: a.y + (b.y - a.y) * 0.6 }, { x: b.x - (b.x - a.x) * 0.6, y: b.y }];
}

function at(p: { x: number; y: number }): string {
  return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}
