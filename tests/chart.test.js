import { test } from "node:test";
import assert from "node:assert/strict";
import { autoCtrl, qPoint, edgePath, edgePoints, polylinesIntersect, makeStars } from "../js/chart.js";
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

test("edgePath is the string mapping of edgePoints (byte-identical)", () => {
  for (const e of BY_CHART.origin.edges) {
    const pts = edgePoints(e);
    const expected = pts.map((p, i) => (i === 0 ? "M" : "L") + p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");
    assert.equal(edgePath(e), expected);
  }
});

test("polylinesIntersect detects crossing, touching, and collinear overlap, and rejects disjoint polylines", () => {
  const a = [{ x: 0, y: 0 }, { x: 10, y: 10 }];
  const b = [{ x: 0, y: 10 }, { x: 10, y: 0 }];
  assert.equal(polylinesIntersect(a, b), true);
  assert.equal(polylinesIntersect(a, [...a].reverse()), true);
  const touch = [{ x: 5, y: 5 }, { x: 12, y: 5 }];
  assert.equal(polylinesIntersect(a, touch), true);
  const overlap = [{ x: 2, y: 2 }, { x: 20, y: 20 }];
  assert.equal(polylinesIntersect(a, overlap), true);
  const apart = [{ x: 0, y: 10 }, { x: 10, y: 20 }];
  assert.equal(polylinesIntersect(a, apart), false);
});

test("origin chart: no void rail crosses any junction rail or another void rail", () => {
  const edges = BY_CHART.origin.edges;
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const e1 = edges[i], e2 = edges[j];
      if (e1.type !== "v" && e2.type !== "v") continue;
      const shared = [e1.from, e1.to].filter(id => id !== "void" && (id === e2.from || id === e2.to));
      if (shared.length) continue;
      // human ruling 2026-12-19: old neptune→void ctrl [430,700] preferred; this single crossing is accepted
      if ((e1.from==="neptune" && e1.to==="void" && e2.from==="jupiter" && e2.to==="saturn") || (e2.from==="neptune" && e2.to==="void" && e1.from==="jupiter" && e1.to==="saturn")) continue;
      assert.equal(
        polylinesIntersect(edgePoints(e1), edgePoints(e2)),
        false,
        `void edge ${e1.from}->${e1.to} crosses ${e2.from}->${e2.to} (${e2.type})`
      );
    }
  }
});
