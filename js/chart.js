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

export function edgePoints(e) {
  const a = BY_ID[e.from], b = BY_ID[e.to];
  const c = e.ctrl ? { x: e.ctrl[0], y: e.ctrl[1] } : autoCtrl(a, b);
  const N = 80, pts = [];
  for (let i = 0; i <= N; i++) pts.push(qPoint(a, c, b, i / N));
  const tA = a.r + 9, tB = b.r + (e.type === "j" ? 13 : 9);
  let s = 0; while (s < N && dist(pts[s], a) < tA) s++;
  let t = N; while (t > 0 && dist(pts[t], b) < tB) t--;
  if (t <= s) t = Math.min(N, s + 1);
  return pts.slice(s, t + 1);
}

export function edgePath(e) {
  return edgePoints(e).map((p, i) => (i === 0 ? "M" : "L") + p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");
}

const EPS = 1e-9;

function cross(o, a, b) {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

function onSegment(a, b, p) {
  return Math.abs(cross(a, b, p)) <= EPS
    && Math.min(a.x, b.x) - EPS <= p.x && p.x <= Math.max(a.x, b.x) + EPS
    && Math.min(a.y, b.y) - EPS <= p.y && p.y <= Math.max(a.y, b.y) + EPS;
}

function segmentsIntersect(p1, p2, p3, p4) {
  const d1 = cross(p3, p4, p1), d2 = cross(p3, p4, p2);
  const d3 = cross(p1, p2, p3), d4 = cross(p1, p2, p4);
  if (((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS))
    && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS))) return true;
  if (Math.abs(d1) <= EPS && onSegment(p3, p4, p1)) return true;
  if (Math.abs(d2) <= EPS && onSegment(p3, p4, p2)) return true;
  if (Math.abs(d3) <= EPS && onSegment(p1, p2, p3)) return true;
  if (Math.abs(d4) <= EPS && onSegment(p1, p2, p4)) return true;
  return false;
}

export function polylinesIntersect(a, b) {
  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < b.length - 1; j++) {
      if (segmentsIntersect(a[i], a[i + 1], b[j], b[j + 1])) return true;
    }
  }
  return false;
}

export function makeStars() {
  let seed = 1337;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const s = [];
  for (let i = 0; i < 130; i++) s.push({ x: rnd()*940, y: rnd()*800, r: .4 + rnd()*1.1, o: .25 + rnd()*.65 });
  return s;
}
