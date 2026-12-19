# MANDATE — Nigeria

A mobile-first 3D Nigerian governance and national-management simulation. Nigeria's geography, cities and public-policy challenges provide the setting; political parties, candidates and player-facing political actors are fictional.

## Run locally
Serve the repository root over HTTP(S), then open it in a modern browser.

```bash
python -m http.server 8000
```

## Current playable foundation
- A procedural 3D Federal Capital District inspired by Abuja's urban form.
- Strategic aerial and street-level camera modes.
- Animated traffic and articulated pedestrian characters.
- Selectable capital districts.
- Existing campaign, election, government, policy, project and opposition loop retained.
- Version 2 local save under `mandate-save-v2`; the previous prototype save is left untouched.
- Mobile-first PWA shell.

## Controls
- Drag to orbit; pinch/scroll to zoom.
- Tap a district to inspect it.
- Use **Street view** and **Strategic view** to change camera perspective.
- Campaign in at least two geopolitical zones before contesting the election.
- Govern through policies and capital projects; advance the simulation month by month.

## Project files
- `index.html` — application shell
- `styles.css` — responsive interface
- `game.js` — campaign, election and national simulation
- `world-engine.js` — 3D city, people, traffic and camera modes
- `manifest.json` — install metadata
- `sw.js` — app-shell cache
- `ARCHITECTURE.md` — system design and roadmap

## Honest scope
This is the first visual foundation, not a complete Nigeria-scale simulation. The capital is a procedural prototype, not a surveyed reconstruction of Abuja. The current election model still uses six geopolitical-zone abstractions; it does not yet model all 36 states and the FCT, constituencies, parliament or state governments. People and vehicles are prototype procedural models. Three.js still loads from a CDN, so first launch needs internet. The economic indicators remain game abstractions, not forecasts.
