import { test } from "node:test";
import assert from "node:assert/strict";
import { CHARTS, BY_CHART, ALL_NODES, BY_ID, RES_INDEX, RES_NAMES } from "../js/data.js";

const EMPYREAN_POOL = ["Titanium","Ticor Plate","Carbides","Cubic Diodes","Asterite","Gallos Rods","Isos","Aucrux","Capacitors","Komms","Nullstones","Tellurium"];

test("exactly 3 charts with the expected ids and labels", () => {
  assert.deepEqual(CHARTS.map(c => c.id), ["origin", "empyrean", "tau"]);
  assert.deepEqual(CHARTS.map(c => c.label), ["Origin System", "Empyrean (Railjack)", "Tau System"]);
  assert.deepEqual(Object.keys(BY_CHART), ["origin", "empyrean", "tau"]);
});

test("origin chart has 21 nodes and 18 edges", () => {
  assert.equal(BY_CHART.origin.nodes.length, 21);
  assert.equal(BY_CHART.origin.edges.length, 18);
});

test("empyrean chart has 7 proxima nodes all sharing the 12-item resource pool", () => {
  const emp = BY_CHART.empyrean;
  assert.equal(emp.nodes.length, 7);
  assert.deepEqual(emp.nodes.map(n => n.id).sort(), ["earthp","neptunep","plutop","saturnp","uranusp","veilp","venusp"]);
  for (const n of emp.nodes) {
    assert.deepEqual([...n.res].sort(), [...EMPYREAN_POOL].sort(), `${n.id} res pool`);
    assert.equal(n.fac, "Corpus");
  }
  assert.equal(emp.edges.length, 5);
});

test("tau chart has exactly fornax (6 res incl. Lastbloom Signet), perita ([Distilled Lashali]), natahgasa ([])", () => {
  const tau = BY_CHART.tau;
  assert.equal(tau.nodes.length, 3);
  const byId = Object.fromEntries(tau.nodes.map(n => [n.id, n]));
  assert.equal(byId.fornax.res.length, 6);
  assert.ok(byId.fornax.res.includes("Lastbloom Signet"));
  assert.deepEqual(byId.perita.res, ["Distilled Lashali"]);
  assert.deepEqual(byId.natahgasa.res, []);
  assert.equal(tau.edges.length, 2);
});

test("no node has an own property boss", () => {
  for (const n of ALL_NODES) {
    assert.ok(!Object.prototype.hasOwnProperty.call(n, "boss"), `${n.id} still has a boss property`);
  }
});

test("node ids are globally unique across all charts", () => {
  const ids = ALL_NODES.map(n => n.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ALL_NODES.length, Object.keys(BY_ID).length);
});

test("every edge from/to references a node within the SAME chart", () => {
  for (const c of CHARTS) {
    const ids = new Set(c.nodes.map(n => n.id));
    for (const e of c.edges) {
      assert.ok(ids.has(e.from), `${c.id} edge from missing: ${e.from}`);
      assert.ok(ids.has(e.to), `${c.id} edge to missing: ${e.to}`);
    }
  }
});

test("node centers within viewBox and radius in range", () => {
  for (const n of ALL_NODES) {
    assert.ok(n.x >= 0 && n.x <= 940, `${n.id} x=${n.x}`);
    assert.ok(n.y >= 0 && n.y <= 800, `${n.id} y=${n.y}`);
    assert.ok(n.r >= 11 && n.r <= 17, `${n.id} r=${n.r}`);
  }
});

test("RES_INDEX is built over ALL_NODES; Tellurium has 8 entries (uranus + 7 proxima)", () => {
  const union = new Set();
  for (const n of ALL_NODES) for (const r of n.res) union.add(r);
  assert.deepEqual(new Set(Object.keys(RES_INDEX)), union);
  for (const r of Object.keys(RES_INDEX)) {
    const expected = ALL_NODES.filter(n => n.res.includes(r)).map(n => n.id).sort();
    const actual = RES_INDEX[r].map(n => n.id).sort();
    assert.deepEqual(actual, expected, `RES_INDEX["${r}"]`);
  }
  assert.equal(RES_INDEX["Tellurium"].length, 8);
  assert.deepEqual([...RES_NAMES].sort((a, b) => a.localeCompare(b)), RES_NAMES);
});
