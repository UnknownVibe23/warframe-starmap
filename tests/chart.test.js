import { test } from "node:test";
import assert from "node:assert/strict";
import { autoCtrl, qPoint, edgePath, makeStars } from "../js/chart.js";
import { BY_CHART, BY_ID } from "../js/data.js";

test("qPoint at t=0 equals p0, at t=1 equals p1", () => {
  const p0 = { x: 1, y: 2 }, c = { x: 5, y: 9 }, p1 = { x: 10, y: 3 };
  assert.deepEqual(qPoint(p0, c, p1, 0), p0);
  assert.deepEqual(qPoint(p0, c, p1, 1), p1);
});

test("edgePath of a junction edge trims past the source radius and lands near the target", () => {
  const e = BY_CHART.origin.edges.find(x => x.type === "j");
  const a = BY_ID[e.from], b = BY_ID[e.to];
  const d = edgePath(e);
  const pts = d.split(" ").map(tok => {
    const [x, y] = tok.slice(1).split(",").map(Number);
    return { x, y };
  });
  const first = pts[0], last = pts[pts.length - 1];
  assert.ok(Math.hypot(first.x - a.x, first.y - a.y) > a.r, "first point beyond source radius");
  assert.ok(Math.hypot(last.x - b.x, last.y - b.y) <= b.r + 14, "last point within r+14 of target");
});

test("makeStars is deterministic with 130 stars inside the viewBox", () => {
  const s1 = makeStars();
  const s2 = makeStars();
  assert.deepEqual(s1, s2);
  assert.equal(s1.length, 130);
  for (const st of s1) {
    assert.ok(st.x >= 0 && st.x <= 940, `star x=${st.x}`);
    assert.ok(st.y >= 0 && st.y <= 800, `star y=${st.y}`);
  }
});

test("autoCtrl returns a point offset from the midpoint", () => {
  const a = { x: 0, y: 0 }, b = { x: 100, y: 0 };
  const c = autoCtrl(a, b);
  assert.ok(Math.abs(c.x - 50) < 1e-9);
  assert.ok(Math.abs(c.y) > 1e-9);
});
