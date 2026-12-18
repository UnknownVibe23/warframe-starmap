import { test } from "node:test";
import assert from "node:assert/strict";
import { CHARTS, BY_CHART, ALL_NODES, BY_ID, RES_INDEX, RES_NAMES, RES_NOTES, levelLabel } from "../js/data.js";

const EMPYREAN_POOL = ["Titanium","Ticor Plate","Carbides","Cubic Diodes","Asterite","Gallos Rods","Isos","Aucrux Capacitors","Komms","Nullstones","Tellurium"];

test("exactly 3 charts with the expected ids and labels", () => {
  assert.deepEqual(CHARTS.map(c => c.id), ["origin", "empyrean", "tau"]);
  assert.deepEqual(CHARTS.map(c => c.label), ["Origin System", "Empyrean (Railjack)", "Tau System"]);
  assert.deepEqual(Object.keys(BY_CHART), ["origin", "empyrean", "tau"]);
});

test("origin chart has 21 nodes and 18 edges", () => {
  assert.equal(BY_CHART.origin.nodes.length, 21);
  assert.equal(BY_CHART.origin.edges.length, 18);
});

test("origin edges: no edge from ceres; exactly one edge to jupiter, from deimos; total 18", () => {
  const edges = BY_CHART.origin.edges;
  assert.ok(!edges.some(e => e.from === "ceres"), "origin must have no edge with from === ceres");
  const toJupiter = edges.filter(e => e.to === "jupiter");
  assert.equal(toJupiter.length, 1, "exactly one edge into jupiter");
  assert.equal(toJupiter[0].from, "deimos");
  assert.equal(edges.length, 18);
});

test("empyrean chart has 7 proxima nodes all sharing the 11-item resource pool", () => {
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

test("every origin and tau node except dojo and natahgasa has an own lvl property: 2-element int array with lvl[0] <= lvl[1]", () => {
  const noLvl = new Set(["dojo", "natahgasa"]);
  for (const n of ALL_NODES) {
    if (n.chart === "empyrean") continue;
    if (noLvl.has(n.id)) {
      assert.ok(!Object.prototype.hasOwnProperty.call(n, "lvl"), `${n.id} must NOT have an own lvl property`);
      continue;
    }
    assert.ok(Object.prototype.hasOwnProperty.call(n, "lvl"), `${n.id} missing own lvl property`);
    assert.ok(Array.isArray(n.lvl) && n.lvl.length === 2, `${n.id} lvl not a 2-element array`);
    assert.ok(Number.isInteger(n.lvl[0]) && Number.isInteger(n.lvl[1]), `${n.id} lvl not integers`);
    assert.ok(n.lvl[0] <= n.lvl[1], `${n.id} lvl[0] > lvl[1]`);
  }
});

test("lvl spot-checks: earth [1,25], sedna [30,85], hollvania [65,70], fornax [70,75], perita [70,75]", () => {
  assert.deepEqual(BY_ID.earth.lvl, [1, 25]);
  assert.deepEqual(BY_ID.sedna.lvl, [30, 85]);
  assert.deepEqual(BY_ID.hollvania.lvl, [65, 70]);
  assert.deepEqual(BY_ID.fornax.lvl, [70, 75]);
  assert.deepEqual(BY_ID.perita.lvl, [70, 75]);
});

test("every empyrean node has NO own lvl property", () => {
  for (const n of BY_CHART.empyrean.nodes) {
    assert.ok(!Object.prototype.hasOwnProperty.call(n, "lvl"), `${n.id} must NOT have an own lvl property`);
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
  assert.equal(RES_NAMES.length, Object.keys(RES_INDEX).length);
});

test("FM-16 audit fixes: ceres, uranus, lua, zariman res arrays match the wiki region resources", () => {
  assert.deepEqual(BY_ID.ceres.res, ["Alloy Plate","Circuits","Orokin Cell","Detonite Ampule","Carbides"]);
  assert.deepEqual(BY_ID.uranus.res, ["Polymer Bundle","Plastids","Gallium","Detonite Ampule","Tellurium"]);
  assert.deepEqual(BY_ID.lua.res, ["Ferrite","Rubedo","Neurodes","Detonite Ampule"]);
  assert.deepEqual(BY_ID.zariman.res, ["Ferrite","Alloy Plate","Voidgel Orb","Entrati Lanthorn"]);
});

test("RES_NOTES has exactly the 5 locked entries with exact strings", () => {
  assert.deepEqual(RES_NOTES, {
    "Argon Crystal": "Void only; decays outside the Void",
    "Cryotic": "Excavation missions only",
    "Fass Residue": "Cambion Drift (Deimos open world) only",
    "Vome Residue": "Cambion Drift (Deimos open world) only",
    "Toroid": "Orb Vallis (Venus open world): caves & Raknoids; Fortuna bounties"
  });
});

test("RES_INDEX special resources: Cryotic on 6 excavation planets, Fass/Vome on deimos, Toroid on venus", () => {
  assert.deepEqual(RES_INDEX["Cryotic"].map(n => n.id).sort(), ["earth","europa","mars","neptune","pluto","venus"]);
  assert.deepEqual(RES_INDEX["Fass Residue"].map(n => n.id), ["deimos"]);
  assert.deepEqual(RES_INDEX["Vome Residue"].map(n => n.id), ["deimos"]);
  assert.deepEqual(RES_INDEX["Toroid"].map(n => n.id), ["venus"]);
});

test("RES_INDEX Detonite Ampule has exactly 7 nodes (earth, mercury, saturn, ceres, sedna, uranus, lua); Tellurium stays 8", () => {
  assert.deepEqual(RES_INDEX["Detonite Ampule"].map(n => n.id).sort(),
    ["ceres","earth","lua","mercury","saturn","sedna","uranus"]);
  assert.equal(RES_INDEX["Tellurium"].length, 8);
});

test("levelLabel: jupiter (lvl [15,40]) returns exactly \"15-40\"", () => {
  assert.equal(levelLabel(BY_ID.jupiter), "15-40");
});

test("levelLabel: nodes without lvl (dojo, natahgasa, every empyrean proxima) return null", () => {
  assert.equal(levelLabel(BY_ID.dojo), null);
  assert.equal(levelLabel(BY_ID.natahgasa), null);
  for (const n of BY_CHART.empyrean.nodes) {
    assert.equal(levelLabel(n), null, `${n.id} must have no level label`);
  }
});

test("levelLabel: every node with lvl returns exactly `${n.lvl[0]}-${n.lvl[1]}`", () => {
  for (const n of ALL_NODES) {
    if (!n.lvl) continue;
    assert.equal(levelLabel(n), `${n.lvl[0]}-${n.lvl[1]}`, `${n.id} label mismatch`);
  }
});
