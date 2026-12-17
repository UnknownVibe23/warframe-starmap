# AGENTS.md — hard rules for AI agents on warframe-starmap

## Git model
- One branch per task card: `task/<card-id>`, one PR per card.
- NEVER commit to or push `main`. Only the human merges PRs and only
  the human pushes to `main`. Zero exceptions.
- Small, conventional commits prefixed with the card id
  (e.g. `FM-01: add data module`).

## Scope discipline
- Implement exactly the assigned card. No drive-by refactors or
  drive-by fixes. No new dependencies unless the card explicitly
  specifies them (this project has zero npm dependencies; Node
  built-ins only).
- Anything ambiguous in the card is a STOP-and-ask: put it in the PR's
  open questions, never guess silently.

## Test policy
- Every change ships tests. Tests run offline with `node --test tests/`
  (Node 22 built-in runner). No network, no real APIs, no secrets in
  logs. Keep DOM code thin in `js/app.js`; put testable logic in pure
  modules (`js/data.js`, `js/chart.js`, `js/search.js`).
- Use temp dirs only for any fixtures.

## Docs duties
- Update `PROJECT.md` Status at the end of every task.
- Append to `decisions.md` for every choice the card did not specify.
  Entry template: Context / Decision / Alternatives /
  Decided-by: planner|coding-agent / Status: Proposed in PR #N.
  Never edit old entries; the NEXT card's first housekeeping commit
  flips "Proposed in PR #N" to "Accepted in PR #N".

## Name-free rule (public repo)
- No real names, nicknames, or person-related motivations in code,
  comments, docs, commit messages, PR bodies, or file contents. Refer to
  the human as "the human" / "the user". No PII, no credentials, ever.

## Product rule
- The site shows the COMPLETE star chart as of the current game update.
  It must never reflect any individual player's progress or state.
