import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMatch } from "../js/search.js";

test('computeMatch("orokin cell") matches exactly Ceres, Saturn, Deimos', () => {
  const m = computeMatch("orokin cell");
  assert.deepEqual([...m.matched].sort(), ["ceres", "deimos", "saturn"]);
  assert.ok(m.resMatches.includes("Orokin Cell"));
});

test('computeMatch("MARS") matches the Mars node', () => {
  const m = computeMatch("MARS");
  assert.ok(m.matched.has("mars"));
  assert.equal(m.matched.size, 1);
});

test('computeMatch("") matches nothing', () => {
  const m = computeMatch("");
  assert.equal(m.q, "");
  assert.equal(m.matched.size, 0);
  assert.deepEqual(m.resMatches, []);
});

test("matching is case-insensitive", () => {
  const lower = computeMatch("tellurium");
  const upper = computeMatch("TELLURIUM");
  assert.deepEqual([...lower.matched].sort(), [...upper.matched].sort());
  assert.deepEqual(lower.resMatches, upper.resMatches);
  assert.ok(lower.matched.has("uranus"));
});
