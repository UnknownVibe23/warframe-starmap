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
- Status: Accepted in PR #4

- Context: Card FM-03 required cross-chart search hints ("also in <Chart>: ...") with clickable chips and cross-chart `#results` chips, but did not specify their exact markup or the matchInfo layout when matches exist on both the current and other charts.
- Decision: Other-chart matches render in matchInfo as `also in <ChartLabel>: <chip>...` parts appended after the current-chart parts (joined with " · "), and every cross-chart chip (matchInfo and #results) carries both `data-chart` and `data-goto`; clicking switches chart (clearing selection/hover, same as a tab click) and then selects the node. The matchInfo query/filter lines list current-chart matches only; other-chart hits appear solely in the "also in" parts. Uranus Proxima's `via` reads "Jade Shadows: Constellations quest (no junction)" since it has no junction edge.
- Alternatives: list all-chart names inline in each matchInfo line; make chips plain text.
- Decided-by: coding-agent
- Status: Accepted in PR #4

- Context: Card FM-06 specified the tab badge count as "matched nodes on that chart plus hoverRes nodes on it" and the hover matchInfo line only loosely ("hover: <res> -> <planets per chart>" in the "also in <ChartLabel>" chip format). It did not say whether a node that is both matched and hovered counts twice, nor the exact hover line layout.
- Decision: The badge count is the literal sum of the byChart matched count and the resourceChartCounts hover count (a node in both is counted twice); the hover line shows the current chart inline as `hover: <b>res</b> → planets` and every other chart with hover hits as `also in <ChartLabel>: <chip>...`, reusing the existing cross-chart chip markup and click-to-goto wiring.
- Alternatives: count the union of matched and hovered nodes per chart; render all charts (including the current one) as chips.
- Decided-by: coding-agent
- Status: Accepted in PR #6

- Context: Review of PR #6 required two fixes to the FM-06 behavior above: the tab badge count must be the union (not the sum) of matched and hovered nodes per chart, and hovering a resource with zero nodes on the current chart must not dim the current chart, while other-chart tab badges still show.
- Decision: New pure helper `chartBadgeCounts(byChart, hoverRes)` in `js/search.js` returns the per-chart union of `byChart` matched ids and `RES_INDEX[hoverRes]` nodes, deduplicated by node id; `js/app.js` renders badges from it whenever a text query, a resource filter, or a resource hover is active. `filtering` is now `hasFilter || (hoverRes != null && (RES_INDEX[hoverRes] || []).some(n => n.chart === chart))`, so a zero-hit hover on the current chart renders it normal (no dimming, rings, or focus suppression); text search and selectedRes filtering are unchanged.
- Alternatives: keep the literal sum and special-case only the double-counted node; dim the current chart on any hover and only suppress badges.
- Decided-by: planner
- Status: Accepted in PR #6

- Context: Card FM-10 locked several planner decisions the card text did not derive: input is the current `selectedRes` filter set with no separate input UI; exact minimum set cover via bitmask DP over distinct selected resources up to 20 (greedy fallback with `approx: true` beyond); enumerate ALL minimum-size covers with a 1000-variant enumeration cap (`capped: true`); display only the top 3 sorted variants (`DISPLAY_CAP = 3`) with a "top 3 of N" summary; level score = sum of level midpoints with lvl-less nodes contributing 0 and tie-breaks on fewer lvl-less nodes then lexicographic ids; min/max sort toggle re-sorts without changing the variant set; highlight reuses the FM-06 search-match ring/dimming/badge machinery.
- Decision: Implemented exactly as locked: `js/plan.js` `planCovers` runs the bitmask DP over `RES_INDEX` bits with backtracking enumeration (cap 1000) and the greedy fallback past 20 distinct resources; variants carry `score` and are sorted ascending by (score, lvl-less count, ids); the UI renders `sortVariants(variants, dir).slice(0, DISPLAY_CAP)` and clicking a variant merges its node ids into the matched set used by `render()`.
- Alternatives: ILP/OR-tools solver; showing every variant; per-resource independent minimization without sharing.
- Decided-by: planner
- Status: Accepted in PR #10

- Context: Card FM-11 assumed PR #10 was already merged into `main`, but PR #10 was still a draft when this work started; the card also did not specify behavior for an unknown action name or for a `goto` payload without a chart.
- Decision: Branch `task/fm-11` was created from the `task/fm-10` head (not `main`) so `planHighlight`/`clearPlan()` exist; `applyUiAction` throws on an unknown action name; a `goto` payload with `chart === undefined` leaves the current chart unchanged; `dispatch()` in `js/app.js` assigns each returned field back to the module-level lets.
- Alternatives: wait for PR #10 to merge before branching; silently ignore unknown actions.
- Decided-by: coding-agent
- Status: Accepted in PR #11

- Context: Card FM-13 locked the chart-scope semantics for the FM-10 planner (scope restricts planner nodes only, combines with the min/max sort, survives Clear/Reset) but left a few details open: whether unknown resources count as "missing" when scoped, and the exact summary wording.
- Decision: `computeCovers(selected, resIndex, nodes, byId, scopeChart)` filters nodes to `n.chart === scopeChart` and returns `missing` = selected resources with no node in the scoped chart; unscoped calls always return `missing: []` and silently skip unknown resources (unchanged behavior), while scoped calls count unknown resources as missing; if every selected resource is missing it returns `{ minSize: 0, variants: [], missing: all, capped: false, approx: false }`. The UI summary reads "N resources -> M planets minimum on <Chart label> (top 3 of K optimal variants)" with an extra "not on <Chart label>: ..." line for missing resources, or "none of the selected resources are on <Chart label>" when all are missing; the resource count N covers only in-scope resources.
- Alternatives: count unknown resources as missing unscoped too; reset the scope on Clear/Reset; show the scope as a prefix instead of after "planets minimum".
- Decided-by: planner
- Status: Accepted in PR #12

- Context: Card FM-16 locked the RES_NOTES content, the note display locations (index rows, card chips, autocomplete rows) and the row `title` format, but left the exact index-row markup and the `.resNote` CSS values as "e.g.".
- Decision: Index rows with a note wrap the resource name in `<div class="resName">` containing the name span plus `<span class="resNote">`; the new CSS rules are `.res .resNote { display: block; font-size: 10px; color: #94a3b8; }` and `.res.active .resNote { color: var(--gold); }` (the brightened color landed in PR #17); chip and autocomplete titles carry just the note string, index rows carry `<res>: <note>`.
- Alternatives: inline note after the count; a two-column grid on `.res`.
- Decided-by: coding-agent
- Status: Accepted in PR #16

- Context: Card FM-18 (manager review of main @ 39964ab): 32-bit bitmask overflow in the `computeCovers` greedy fallback (n=32 wraps `target` to 0, n=33+ collides bits), a displayed plan going stale when the filter set changes, and Origin void rails crossing junction rails.
- Decision: Set-based greedy fallback (exact DP unchanged, limit 20), plan auto re-runs when `selectedRes` changes while a plan is displayed, void-rail ctrl values as implemented (`europa→void` `[174,490]`, `neptune→void` `[430,700]` (reverted by FM-19)), `edgePoints`/`polylinesIntersect` helpers added to `js/chart.js`.
- Alternatives: keep 32-bit masks and cap the greedy path earlier; require a manual re-run of the plan; reroute junction edges instead of void-rail ctrl points.
- Decided-by: planner
- Status: Accepted in PR #18

- Context: human feedback 2026-12-19 after PR #18 merged: the old neptune→void rail shape (`ctrl:[430,700]`) is preferred over the no-crossing reroute.
- Decision: revert `neptune→void` to `ctrl:[430,700]`; the single crossing `neptune→void` × `jupiter→saturn` is accepted and allowlisted in the chart no-crossing test; all other void edges keep their FM-18 ctrl values.
- Alternatives: keep `[340,520]`; reroute junction edges (rejected, layout locked to in-game).
- Decided-by: human
- Status: Proposed in PR #19
