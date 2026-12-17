"use strict";

import { BY_ID } from "./data.js";

export function autoCtrl(a, b) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, k = len * 0.08;
  return { x: mx - (dy / len) * k, y: my + (dx / len) * k };
}

export function qPoint(p0, c, p1, t) {
  const u = 1 - t;
  return { x: u*u*p0.x + 2*u*t*c.x + t*t*p1.x, y: u*u*p0.y + 2*u*t*c.y + t*t*p1.y };
}

function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

export function edgePath(e) {
  const a = BY_ID[e.from], b = BY_ID[e.to];
  const c = e.ctrl ? { x: e.ctrl[0], y: e.ctrl[1] } : autoCtrl(a, b);
  const N = 80, pts = [];
  for (let i = 0; i <= N; i++) pts.push(qPoint(a, c, b, i / N));
  const tA = a.r + 9, tB = b.r + (e.type === "j" ? 13 : 9);
  let s = 0; while (s < N && dist(pts[s], a) < tA) s++;
  let t = N; while (t > 0 && dist(pts[t], b) < tB) t--;
  if (t <= s) t = Math.min(N, s + 1);
  return pts.slice(s, t + 1).map((p, i) => (i === 0 ? "M" : "L") + p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");
}

export function makeStars() {
  let seed = 1337;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const s = [];
  for (let i = 0; i < 130; i++) s.push({ x: rnd()*940, y: rnd()*800, r: .4 + rnd()*1.1, o: .25 + rnd()*.65 });
  return s;
}
