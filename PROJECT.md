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
  prototype, tests green. Status: in progress.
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
