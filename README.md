# warframe-starmap

A static star chart of the Warframe Origin System. Each planet shows its
farmable region resources, and a search box highlights every planet that
contains a searched resource (or matches a planet name). Plain
HTML/CSS/JS with ES modules, no build step, zero dependencies.

## Run tests

```
npm test
```

Uses the Node 22 built-in test runner (`node --test tests/`); no install
needed.

## Preview locally

```
python3 -m http.server
```

then open `http://localhost:8000/` (ES modules require HTTP, not `file://`).

## Hosting

Designed to be hosted on GitHub Pages (serve the repository root; no
build step required).
