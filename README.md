# MANDATE — Republic of Nambara

A mobile-first political and national-management simulator set in a fictional African republic.

## Run locally
Serve the repository root over HTTP(S), then open it in a modern browser. For example:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`. On Android Chrome, use **Add to Home screen**.

## Controls
- Drag the 3D country map to orbit; pinch/scroll to zoom.
- Tap a region or use its region button to inspect its city and priorities.
- Register a candidate and party, select a manifesto priority, then campaign in at least two regions.
- Contest the election. A victory begins the presidency; defeat moves the player into opposition.
- In government, fund policies and infrastructure projects, then advance months.
- Game state is saved locally in the browser under `mandate-save`.

## Project files
- `index.html` — application shell
- `styles.css` — responsive mobile interface
- `game.js` — Three.js world, election and government simulation
- `manifest.webmanifest` — installable web-app metadata
- `sw.js` — same-origin shell caching
- `logo.png` — generated app icon
- `ARCHITECTURE.md` — architecture and game specification

## Current limitations
This is an early playable prototype. City environments are procedural building clusters, not yet street-level explorable districts. Three.js and OrbitControls load from jsDelivr, so the first launch and 3D engine require internet; the service worker caches the local app shell, not the external 3D engine. Simulation values are game abstractions, not real-world economic forecasts. The country, parties and political actors are fictional.