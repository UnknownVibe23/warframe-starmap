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
- Status: Accepted in PR #2

- Context: Card FM-03 required a new FACTION entry for the Tau enemy faction named on wiki.warframe.com/w/Fornax ("Fornax Drowners", a Sentient sub-faction listed as its own faction in the Codex) but did not specify the key, label, or color.
- Decision: Add `FornaxDrowners: { color: "#e879f9", label: "Fornax Drowners" }` (magenta, distinct from all existing faction colors) and use it as `fac` for all three Tau nodes (fornax, perita, natahgasa).
- Alternatives: reuse an existing Sentient-adjacent entry; use the Corrupted gold.
- Decided-by: coding-agent
- Status: Proposed in PR #4

- Context: Card FM-03 required cross-chart search hints ("also in <Chart>: ...") with clickable chips and cross-chart `#results` chips, but did not specify their exact markup or the matchInfo layout when matches exist on both the current and other charts.
- Decision: Other-chart matches render in matchInfo as `also in <ChartLabel>: <chip>...` parts appended after the current-chart parts (joined with " · "), and every cross-chart chip (matchInfo and #results) carries both `data-chart` and `data-goto`; clicking switches chart (clearing selection/hover, same as a tab click) and then selects the node. The matchInfo query/filter lines list current-chart matches only; other-chart hits appear solely in the "also in" parts. Uranus Proxima's `via` reads "Jade Shadows: Constellations quest (no junction)" since it has no junction edge.
- Alternatives: list all-chart names inline in each matchInfo line; make chips plain text.
- Decided-by: coding-agent
- Status: Proposed in PR #4
