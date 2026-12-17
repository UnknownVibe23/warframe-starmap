import { test } from "node:test";
import assert from "node:assert/strict";
import { NODES, EDGES, BY_ID, RES_INDEX, RES_NAMES } from "../js/data.js";

test("no node has an own property boss", () => {
  for (const n of NODES) {
    assert.ok(!Object.prototype.hasOwnProperty.call(n, "boss"), `${n.id} still has a boss property`);
  }
});

test("node ids are unique", () => {
  const ids = NODES.map(n => n.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("every edge from/to references an existing node id", () => {
  for (const e of EDGES) {
    assert.ok(BY_ID[e.from], `edge from missing: ${e.from}`);
    assert.ok(BY_ID[e.to], `edge to missing: ${e.to}`);
  }
});

test("planet/void nodes have non-empty res; quest/dojo nodes have empty res", () => {
  const withRes = NODES.filter(n => n.res.length > 0);
  assert.equal(withRes.length, 16);
  for (const n of NODES) {
    if (n.quest || n.id === "dojo") assert.deepEqual(n.res, [], `${n.id} should have empty res`);
    else assert.ok(n.res.length > 0, `${n.id} should have resources`);
  }
});

test("node centers within viewBox and radius in range", () => {
  for (const n of NODES) {
    assert.ok(n.x >= 0 && n.x <= 940, `${n.id} x=${n.x}`);
    assert.ok(n.y >= 0 && n.y <= 800, `${n.id} y=${n.y}`);
    assert.ok(n.r >= 11 && n.r <= 17, `${n.id} r=${n.r}`);
  }
});

test("RES_INDEX keys equal union of res arrays; entries list exactly the nodes with that resource", () => {
  const union = new Set();
  for (const n of NODES) for (const r of n.res) union.add(r);
  assert.deepEqual(new Set(Object.keys(RES_INDEX)), union);
  for (const r of Object.keys(RES_INDEX)) {
    const expected = NODES.filter(n => n.res.includes(r)).map(n => n.id).sort();
    const actual = RES_INDEX[r].map(n => n.id).sort();
    assert.deepEqual(actual, expected, `RES_INDEX["${r}"]`);
  }
  assert.deepEqual([...RES_NAMES].sort((a, b) => a.localeCompare(b)), RES_NAMES);
});
