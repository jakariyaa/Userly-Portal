import { useMemo } from "react";

/**
 * Decorative low-poly panel generated in SVG (no image assets).
 * Deterministic pseudo-random so it renders identically on every load.
 */
export function PolyPanel({ className }: { className?: string }) {
  const triangles = useMemo(() => buildTriangles(9, 13, 42), []);
  return (
    <svg className={className} viewBox="0 0 900 1300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {triangles.map((t, i) => (
        <polygon key={i} points={t.points} fill={t.fill} />
      ))}
    </svg>
  );
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTriangles(cols: number, rows: number, seed: number) {
  const rnd = mulberry32(seed);
  const w = 900, h = 1300, cw = w / (cols - 1), ch = h / (rows - 1);
  const pts: { x: number; y: number }[][] = [];
  for (let r = 0; r < rows; r++) {
    pts.push([]);
    for (let c = 0; c < cols; c++) {
      const jx = c === 0 || c === cols - 1 ? 0 : (rnd() - 0.5) * cw * 0.9;
      const jy = r === 0 || r === rows - 1 ? 0 : (rnd() - 0.5) * ch * 0.9;
      pts[r].push({ x: c * cw + jx, y: r * ch + jy });
    }
  }
  const out: { points: string; fill: string }[] = [];
  const color = (x: number, y: number) => {
    const base = 0.32 + 0.45 * (1 - y / h) * (0.6 + 0.4 * (x / w));
    const l = Math.min(0.92, Math.max(0.25, base + (rnd() - 0.5) * 0.22));
    const c = 0.08 + 0.12 * (1 - l);
    return `oklch(${l.toFixed(3)} ${c.toFixed(3)} 268)`;
  };
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = pts[r][c], b = pts[r][c + 1], d = pts[r + 1][c], e = pts[r + 1][c + 1];
      const flip = rnd() > 0.5;
      const t1 = flip ? [a, b, d] : [a, b, e];
      const t2 = flip ? [b, e, d] : [a, e, d];
      for (const t of [t1, t2]) {
        const cx = (t[0].x + t[1].x + t[2].x) / 3, cy = (t[0].y + t[1].y + t[2].y) / 3;
        out.push({ points: t.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "), fill: color(cx, cy) });
      }
    }
  }
  return out;
}
