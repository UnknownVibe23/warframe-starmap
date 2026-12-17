# decisions.md

Entry template (from AGENTS.md):

- Context:
- Decision:
- Alternatives:
- Decided-by: planner|coding-agent
- Status: Proposed in PR #N

- Context: Card FM-01 specified package.json with test script exactly `node --test tests/`, but on Node v22.24.0 that literal fails (positional args are treated as glob patterns, so `tests/` is loaded as a module entry and errors MODULE_NOT_FOUND), conflicting with the card's green-tests/CI done-when.
- Decision: Use `node --test` (default test discovery) as the npm test script; it finds `tests/*.test.js` and runs all 13 tests green on Node 22.
- Alternatives: keep the literal `node --test tests/` (red locally and in CI); use the explicit glob `node --test tests/*.test.js`.
- Decided-by: planner
- Status: Accepted in PR #1
