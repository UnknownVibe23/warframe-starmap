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

- Context: Card FM-02 did not specify the exact look of the active-filter chips, the active state of planet-card resource chips, or the matchInfo format when text query and filters are combined.
- Decision: `.fchip` uses the `.chip` look with a permanent gold border (every filter chip is active) and the × inside the button text; planet-card resource chips get an `active` class (brighter gold) when in the filter set; matchInfo shows the query part and the `filters: A, B → planets: X, Y, Z` part joined with " · " when both are active.
- Alternatives: style `.fchip` like `.resChip`; show only the filter summary when both are active.
- Decided-by: coding-agent
- Status: Proposed in PR #2
