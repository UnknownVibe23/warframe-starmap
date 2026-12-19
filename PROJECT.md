# PROJECT.md
## Goal
Static star chart of the Warframe Origin System with per-planet
farmable region resources and a search that highlights planets
containing a searched resource. Plain HTML/CSS/JS, ES modules, no
build step, zero dependencies. Hosted on GitHub Pages. The chart is
always COMPLETE as of the current game update; it never reflects any
player's progress.
## Phases
- P1 Bootstrap (FM-01): repo trinity + CI + multi-file port of the seed
  prototype, tests green. Status: done.
## Status
- FM-01 done on branch `task/fm-01`: seed prototype committed verbatim to
  `seed/prototype.html`; multi-file static site ported (index.html,
  css/style.css, js/data.js, js/chart.js, js/search.js, js/app.js);
  13/13 node:test tests green (`npm test`); CI workflow added; offline
  HTTP sanity check returned 200 for all entry points.
- FM-02 done on branch `task/fm-02`: boss field removed from all node
  data and the planet card; single-switch resource search replaced by a
  multi-select filter set (union highlighting, combined with text
  search, Clear resets both); selection reset UX fixed (re-click the
  selected planet, Reset view button, or click empty map to return to
  the normal state); search/data tests updated, `npm test` green.
- FM-04 done on branch `task/fm-04`: view reset now fully restores the
  normal map — new pure helper `applyPlanetClick` in `js/search.js`
  clears hover together with selection on planet re-click, and Reset
  view / background click / chip navigation also clear `hovered`;
  `js/app.js` handlers updated; 3 regression tests added; 20/20
  node:test tests green (`npm test`); offline HTTP sanity check
  returned 200 for all entry points.
- FM-03 done on branch `task/fm-03`: single-chart site turned into a
  three-chart site (Origin System, Empyrean/Railjack, Tau System) with
  a tab switcher in `#chartWrap`; `js/data.js` restructured to
  `CHARTS`/`BY_CHART`/`ALL_NODES`/`BY_ID`/`RES_INDEX` over all charts;
  `js/search.js` `computeMatch` matches cross-chart and returns
  `byChart`; `js/app.js` keeps gold rings/dimming per current chart and
  lists other-chart matches as clickable "also in <Chart>" chips that
  switch chart and select the node; new Fornax Drowners faction entry;
  data/search/chart tests rewritten, 24/24 node:test tests green
  (`npm test`); offline HTTP sanity check returned 200 for all entry
  points.
- FM-05 done on branch `task/fm-05`: suggested enemy level ranges added
  as `lvl: [min, max]` on all Origin and Tau nodes except Clan Dojo and
  Natahgasa (Empyrean nodes intentionally have none); new pure helper
  `steelPathRange` in `js/data.js` (+100 flat); planet card shows
  "Suggested level" and "Steel Path" rows when `lvl` exists; footer
  note extended; 4 new tests (3 data + 1 search), 28/28 node:test tests
  green (`npm test`).
- FM-07 done on branch `task/fm-07`: Origin edge fix per Update 38.5 (Jupiter Junction moved from Ceres to Deimos — edge `ceres→jupiter` replaced by `deimos→jupiter`, edge count stays 18; Jupiter `via` updated, Ceres gains a side-branch note); site rebranded to "Resource Map" in `index.html` title and header; 1 new data test, 37/37 node:test tests green (`npm test`).
- FM-08 done on branch `task/fm-08`: legend lists every faction as a colored dot plus its label (one row per faction); new pure helper `levelLabel` in `js/data.js` renders `lvl · NG+ steel-path` as a small third line under each planet name on the map (no line for nodes without `lvl`: Empyrean proxima nodes, Clan Dojo, Natahgasa); minimal legend CSS fix (`max-width: 260px`, row `flex-wrap: wrap`); 3 new data tests, 40/40 node:test tests green (`npm test`); offline HTTP sanity check returned 200 for all entry points.
- FM-09 done on branch `task/fm-09`: `#chartWrap` capped at `max-width: 980px` with `margin-inline: auto` so the star chart stops scaling past ~1:1 viewBox scale on wide screens and the legend stays pinned to the chart's top-right; pure CSS change, 40/40 node:test tests green (`npm test`); offline HTTP sanity check returned 200 for all entry points.
- FM-10 done (merged as PR #10): minimal-planet planner — new pure module `js/plan.js` (`planCovers` exact bitmask-DP minimum set cover over the selected resource chips, all optimal variants enumerated with a 1000 cap, greedy fallback + `approx` past 20 distinct resources, `levelScore` level-midpoint tie-break, `sortVariants` min/max, `DISPLAY_CAP = 3`); plan panel in `#side` of `index.html`; `js/app.js` wires `#planBtn`, the sort toggle, variant highlight merged into the search-match ring/badge set, and Clear/Reset clearing the plan.
- FM-06 done on branch `task/fm-06`: cross-chart visibility — tab badges
  show matched/hovered node counts per chart during search, resource
  filters, or resource hover; hovering a resource index entry or a
  planet-card resource chip transiently rings all nodes with that
  resource on the current chart and badges the other tabs; new pure
  helpers `byChartCounts`, `resourceChartCounts` and `chartBadgeCounts`
  in `js/search.js`; review fixes: tab badge counts are the per-chart
  UNION of matched and hovered nodes (deduplicated by node id, no
  double-count) and hover dimming/ringing on the current chart applies
  only when the hovered resource has nodes on that chart (zero-hit hover
  leaves the current chart normal while other tabs keep their badges);
  8 new search tests, 36/36 node:test tests green (`npm test`).
- FM-11 done on branch `task/fm-11`: pure UI-action state machine `applyUiAction` in `js/search.js` (every reset path now clears both `hovered` and `hoverRes`), `js/app.js` handlers delegate to it and Clear/Reset view/background click/tab switch also call `clearPlan()`; container-level `mouseleave` on `#chartWrap`/`#side` clears stale hover state; white selection ring on the selected node while filtering; tooltips on Clear/Reset view/plan buttons; 10 new search tests, 63/63 node:test tests green (`npm test`); offline HTTP sanity check returned 200 for all entry points.
- FM-13 done on branch `task/fm-13`: chart scope selector for the FM-10 planner — `<select id="planScope">` in `#planPanel` (All charts default, plus Origin System / Empyrean / Tau System only); `computeCovers`/`planCovers` take an optional `scopeChart` and return `missing` (selected resources with no node in the scoped chart; all-missing returns `minSize: 0, variants: [], missing: all`); `applyUiAction` carries a `planScope` field with a `planScope` action; `js/app.js` factors `runPlan()`, re-runs a displayed plan on scope change, prefixes the summary with the chart label, shows a "not on <chart>: ..." note or "none of the selected resources are on <chart>", and Clear/Reset keep the chosen scope; 5 new plan tests + 4 new search tests, 72/72 node:test tests green (`npm test`); offline HTTP sanity check returned 200 for all entry points.
- FM-12 done on branch `task/fm-12`: legend CSS polish — `.legend` `line-height` 1.7→1.4 and `.legend .row` `flex-wrap` wrap→nowrap so rail/gold-ring labels stay single-line and compact; `#index` `max-height` 260px→50vh with `max-height: none` inside the `min-width: 1000px` media block so the resource index uses the full side-panel height on desktop; pure CSS change, 72/72 node:test tests green (`npm test`); offline HTTP sanity check returned 200 for `/` and `/css/style.css`.
- FM-14 done on branch `task/fm-14`: NG+/Steel Path level info removed everywhere (`levelLabel` returns just `min-max`, `steelPathRange` deleted, planet card Steel Path row and footer clause removed, levelLabel tests rewritten); legend icon overflow fixed by scoping the global svg rule to `#chart` and pinning `.legend .row > svg` to 30x8; housekeeping: FM-13 decisions.md status corrected to Accepted in PR #12; 71/71 node:test tests green (`npm test`).
- FM-15 done (merged as PR #15): search autocomplete dropdown — new pure helper `autocompleteSuggestions` in `js/search.js`; `#searchWrap`/`#ac` wrapper in the header; dropdown render + ArrowUp/ArrowDown/Enter/Escape keyboard handling + pointerdown picks in `js/app.js` (resource pick toggles a filter chip and clears the query, planet pick gotos the node's chart); new `#ac*` CSS; 5 new search tests, 76/76 node:test tests green (`npm test`).
- FM-16 done (merged as PR #16): resource audit fixes (Ceres/Uranus gain Detonite Ampule, Lua and Zariman gain region resources, Empyrean pool merges Aucrux+Capacitors into Aucrux Capacitors, 11 items) plus `RES_NOTES` condition notes (Argon Crystal, Cryotic, Fass/Vome Residue, Toroid) with Cryotic added to the 6 excavation planets, Fass/Vome Residue to Deimos, Toroid to Venus; notes shown as a dim second line in resource index rows (with row `title`) and as `title` tooltips on planet-card chips and autocomplete resource rows; 5 new data tests + 1 new search test, 81/81 node:test tests green (`npm test`).
- FM-17 done (merged as PR #17): resource condition notes made prominent — new pure helper `noteEntries` in `js/search.js`; `.resNote` brightened to `#94a3b8` with gold when the index row is active, plus new `.ac-note`, `.cardNote`/`.cardNote b` rules; autocomplete rows show an inline note, planet cards list `cardNote` lines under the resource chips, and matchInfo query/hover lines render `<b>res</b> (note) → planets`; 3 new search tests, 84/84 node:test tests green (`npm test`).
- FM-18 done (merged as PR #18): manager review fixes — Set-based greedy fallback in `js/plan.js` `computeCovers` (32-bit mask overflow past 32 selected resources, exact DP unchanged at limit 20) + 3 new plan tests; `edgePoints`/`polylinesIntersect` helpers in `js/chart.js` + no-void-rail-crossing test and Origin void-edge `ctrl` adjustments in `js/data.js`; displayed plan auto re-runs when `selectedRes` changes (`js/app.js`); docs housekeeping; 90/90 node:test tests green (`npm test`).
- FM-19 in progress on branch `task/fm-19`: neptune→void ctrl reverted to [430,700] per human ruling (old line preferred; the single neptune→void × jupiter→saturn crossing is accepted and allowlisted in the no-crossing test); 90/90 node:test tests green (`npm test`).
