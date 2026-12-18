import { test } from "node:test";
import assert from "node:assert/strict";
import { planCovers, computeCovers, levelScore, sortVariants, DISPLAY_CAP } from "../js/plan.js";
import { BY_ID, RES_INDEX, RES_NAMES } from "../js/data.js";

function fixture(resNodes) {
  const resIndex = {};
  const nodes = [];
  const byId = {};
  for (const [id, spec] of Object.entries(resNodes)) {
    const n = { id, name: id, res: spec.res, lvl: spec.lvl };
    nodes.push(n);
    byId[id] = n;
    for (const r of spec.res) (resIndex[r] = resIndex[r] || []).push(n);
  }
  return { resIndex, nodes, byId };
}

test("DISPLAY_CAP is 3", () => {
  assert.equal(DISPLAY_CAP, 3);
});

test("levelScore sums level midpoints and treats lvl-less nodes as 0", () => {
  assert.equal(levelScore(["jupiter"], BY_ID), (15 + 40) / 2);
  assert.equal(levelScore(["earthp"], BY_ID), 0);
  assert.equal(levelScore(["mercury", "earthp"], BY_ID), (6 + 11) / 2);
  assert.equal(levelScore([], BY_ID), 0);
});

test("synthetic fixture: exact DP finds the true minimum and enumerates every optimal variant", () => {
  const { resIndex, nodes, byId } = fixture({
    n1: { res: ["A", "B"], lvl: [10, 20] },
    n2: { res: ["B", "C"], lvl: [30, 40] },
    n3: { res: ["A", "C"], lvl: [50, 60] },
    n4: { res: ["A"], lvl: [1, 2] },
    n5: { res: ["B"], lvl: [1, 2] },
    n6: { res: ["C"], lvl: [1, 2] }
  });
  const r = computeCovers(["A", "B", "C"], resIndex, nodes, byId);
  assert.equal(r.minSize, 2);
  assert.equal(r.capped, false);
  assert.equal(r.approx, false);
  const combos = r.variants.map(v => [...v.ids].sort().join("+")).sort();
  assert.deepEqual(combos, ["n1+n2", "n1+n3", "n1+n6", "n2+n3", "n2+n4", "n3+n5"]);
  assert.ok(r.variants.every(v => v.score === levelScore(v.ids, byId)));
});

test("synthetic fixture: shared planet counts once (minSize smaller than naive per-resource count)", () => {
  const { resIndex, nodes, byId } = fixture({
    shared: { res: ["A", "B"] },
    onlyA: { res: ["A"] },
    onlyB: { res: ["B"] }
  });
  const r = computeCovers(["A", "B"], resIndex, nodes, byId);
  assert.equal(r.minSize, 1);
  assert.deepEqual(r.variants.map(v => v.ids), [["shared"]]);
});

test("synthetic fixture: enumeration stops at the 1000-variant cap and sets capped", () => {
  const resNodes = {};
  for (let i = 0; i < 40; i++) resNodes[`a${i}`] = { res: ["A"] };
  for (let i = 0; i < 40; i++) resNodes[`b${i}`] = { res: ["B"] };
  const { resIndex, nodes, byId } = fixture(resNodes);
  const r = computeCovers(["A", "B"], resIndex, nodes, byId);
  assert.equal(r.minSize, 2);
  assert.equal(r.variants.length, 1000);
  assert.equal(r.capped, true);
});

test("synthetic fixture: more than 20 distinct resources uses the greedy fallback with approx=true", () => {
  const resNodes = {};
  const resList = [];
  for (let i = 0; i < 21; i++) resList.push(`R${i}`);
  resNodes.big = { res: resList.slice(0, 11) };
  resNodes.rest = { res: resList.slice(11) };
  const { resIndex, nodes, byId } = fixture(resNodes);
  const r = computeCovers(resList, resIndex, nodes, byId);
  assert.equal(r.approx, true);
  assert.equal(r.capped, false);
  assert.equal(r.minSize, 2);
  assert.deepEqual([...r.variants[0].ids].sort(), ["big", "rest"]);
});

test("synthetic fixture: 33 resources one-per-node -> approx, minSize 33, single variant covering all (32-bit masks used to wrap)", () => {
  const resNodes = {};
  const resList = [];
  for (let i = 0; i < 33; i++) {
    resList.push(`R${i}`);
    resNodes[`n${i}`] = { res: [`R${i}`] };
  }
  const { resIndex, nodes, byId } = fixture(resNodes);
  const r = computeCovers(resList, resIndex, nodes, byId);
  assert.equal(r.approx, true);
  assert.equal(r.capped, false);
  assert.equal(r.minSize, 33);
  assert.equal(r.variants.length, 1);
  assert.equal(r.variants[0].ids.length, 33);
  const covered = new Set();
  r.variants[0].ids.forEach(id => byId[id].res.forEach(x => covered.add(x)));
  for (const name of resList) assert.ok(covered.has(name), `${name} covered`);
});

test("synthetic fixture: 32 resources one-per-node -> approx, minSize 32 (32-bit target used to wrap to 0)", () => {
  const resNodes = {};
  const resList = [];
  for (let i = 0; i < 32; i++) {
    resList.push(`R${i}`);
    resNodes[`n${i}`] = { res: [`R${i}`] };
  }
  const { resIndex, nodes, byId } = fixture(resNodes);
  const r = computeCovers(resList, resIndex, nodes, byId);
  assert.equal(r.approx, true);
  assert.equal(r.minSize, 32);
  assert.equal(r.variants.length, 1);
  assert.equal(r.variants[0].ids.length, 32);
});

test("real data: planCovers(RES_NAMES) over all resources -> approx, minSize >= 1, variant covers every resource", () => {
  const r = planCovers(RES_NAMES);
  assert.equal(r.approx, true);
  assert.ok(r.minSize >= 1);
  assert.equal(r.variants.length, 1);
  const covered = new Set();
  r.variants[0].ids.forEach(id => BY_ID[id].res.forEach(x => covered.add(x)));
  for (const name of RES_NAMES) assert.ok(covered.has(name), `${name} covered`);
});

test("planCovers([]) and unknown resources return the empty plan with missing: []", () => {
  assert.deepEqual(planCovers([]), { minSize: 0, variants: [], capped: false, approx: false, missing: [] });
  assert.deepEqual(planCovers(["Not A Resource"]), { minSize: 0, variants: [], capped: false, approx: false, missing: [] });
});

test("planCovers([\"Hexenon\",\"Neural Sensors\"]) -> minSize 1, the single variant is exactly jupiter", () => {
  const r = planCovers(["Hexenon", "Neural Sensors"]);
  assert.equal(r.minSize, 1);
  assert.equal(r.variants.length, 1);
  assert.deepEqual(r.variants[0].ids, ["jupiter"]);
  assert.equal(r.capped, false);
  assert.equal(r.approx, false);
});

test("planCovers([\"Tellurium\"]) -> minSize 1 with 8 variants (Uranus + 7 proxima), not capped", () => {
  const r = planCovers(["Tellurium"]);
  assert.equal(r.minSize, 1);
  assert.equal(r.variants.length, 8);
  assert.equal(r.capped, false);
  assert.deepEqual([...r.variants.map(v => v.ids[0])].sort(),
    ["earthp", "neptunep", "plutop", "saturnp", "uranus", "uranusp", "veilp", "venusp"]);
});

test("planCovers sharing: Orokin Cell + Neural Sensors share no planet -> minSize 2", () => {
  const r = planCovers(["Orokin Cell", "Neural Sensors"]);
  assert.equal(r.minSize, 2);
  assert.ok(r.variants.length > 1);
  for (const v of r.variants) {
    assert.equal(v.ids.length, 2);
    const covered = new Set();
    v.ids.forEach(id => BY_ID[id].res.forEach(x => covered.add(x)));
    assert.ok(covered.has("Orokin Cell") && covered.has("Neural Sensors"));
  }
});

test("planCovers variants are sorted ascending by (score, lvl-less count, ids)", () => {
  const r = planCovers(["Tellurium"]);
  const scores = r.variants.map(v => v.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => a - b));
  assert.deepEqual(r.variants[r.variants.length - 1].ids, ["uranus"]);
});

test("sortVariants min ascending / max descending, returns a new array", () => {
  const r = planCovers(["Tellurium"]);
  const asc = sortVariants(r.variants, "min");
  const desc = sortVariants(r.variants, "max");
  assert.notEqual(asc, r.variants);
  assert.deepEqual(asc.map(v => v.score), [...asc.map(v => v.score)].sort((a, b) => a - b));
  assert.deepEqual(desc.map(v => v.score), [...asc.map(v => v.score)].sort((a, b) => b - a));
  assert.equal(asc.length, r.variants.length);
});

test("real data: every enumerated variant of a multi-resource selection covers all selected resources", () => {
  const sel = ["Gallium", "Morphics", "Control Module"];
  const r = planCovers(sel);
  assert.ok(r.minSize >= 1);
  for (const v of r.variants) {
    assert.equal(v.ids.length, r.minSize);
    const covered = new Set();
    v.ids.forEach(id => BY_ID[id].res.forEach(x => covered.add(x)));
    for (const s of sel) assert.ok(covered.has(s), `${s} covered by ${v.ids}`);
  }
});

test("scope origin: Tellurium -> minSize 1, exactly 1 variant (uranus), missing []", () => {
  const r = planCovers(["Tellurium"], "origin");
  assert.equal(r.minSize, 1);
  assert.equal(r.variants.length, 1);
  assert.deepEqual(r.variants[0].ids, ["uranus"]);
  assert.equal(r.capped, false);
  assert.equal(r.approx, false);
  assert.deepEqual(r.missing, []);
});

test("scope empyrean: Tellurium -> minSize 1, 7 variants (all proxima), missing []", () => {
  const r = planCovers(["Tellurium"], "empyrean");
  assert.equal(r.minSize, 1);
  assert.equal(r.variants.length, 7);
  assert.deepEqual([...r.variants.map(v => v.ids[0])].sort(),
    ["earthp", "neptunep", "plutop", "saturnp", "uranusp", "veilp", "venusp"]);
  assert.deepEqual(r.missing, []);
  for (const v of r.variants) assert.equal(BY_ID[v.ids[0]].chart, "empyrean");
});

test("scope tau: Hexenon + Neural Sensors -> minSize 0, variants [], missing both resources", () => {
  const r = planCovers(["Hexenon", "Neural Sensors"], "tau");
  assert.deepEqual(r, { minSize: 0, variants: [], capped: false, approx: false, missing: ["Hexenon", "Neural Sensors"] });
});

test("scope with a mix: Hexenon + Distilled Lashali on origin -> cover uses jupiter only, Lashali missing", () => {
  const r = planCovers(["Hexenon", "Distilled Lashali"], "origin");
  assert.equal(r.minSize, 1);
  assert.equal(r.variants.length, 1);
  assert.deepEqual(r.variants[0].ids, ["jupiter"]);
  assert.deepEqual(r.missing, ["Distilled Lashali"]);
});

test("unscoped calls still return missing: [] and previous results unchanged", () => {
  const r = planCovers(["Tellurium"]);
  assert.deepEqual(r.missing, []);
  assert.equal(r.minSize, 1);
  assert.equal(r.variants.length, 8);
  const r2 = planCovers(["Hexenon", "Neural Sensors"]);
  assert.deepEqual(r2.missing, []);
  assert.equal(r2.minSize, 1);
  assert.deepEqual(r2.variants[0].ids, ["jupiter"]);
});
