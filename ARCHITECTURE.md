# MANDATE — Technical architecture and mechanics

## Product definition
Single-player political and country-management simulator in fictional Nambara. Full lifecycle: campaign, election, presidency, opposition and subsequent elections. Tone is serious with occasional dry humour.

## Runtime architecture
- **Presentation:** HTML5, CSS and vanilla JavaScript; mobile-first responsive layout.
- **3D world:** Three.js + OrbitControls. Procedural terrain, six selectable regions, roads, city building clusters, landmarks and touch orbit/zoom.
- **Simulation:** deterministic domain data plus bounded stochastic national events; one monthly government tick.
- **Persistence:** versioned JSON state in localStorage; browser-local save.
- **PWA:** Web App Manifest and service worker cache the local app shell and logo. Three.js remains a CDN dependency in this MVP.

### Runtime flow
```
Touch UI / navigation
        |
Game state + command handlers
        |--------------------------|
Three.js world                Simulation rules
Regions / cities              Campaign + election
Camera / picking              Fiscal + policy ticks
        |                      Projects + events
        |--------------------------|
           Versioned save state
                 |
             localStorage
```

## Data model
Root save object:
- `version`: save schema version.
- `phase`: campaign, results, government or opposition.
- `year`, `month`, `term`: calendar and term progression.
- `candidate`, `party`, `manifesto`: player political identity.
- `visits`, `spent`: campaign visits and expenditure.
- `won`, `approval`, `budget`: political and fiscal state.
- `stats`: GDP growth, inflation, jobs, power, health, education, revenue, debt and trust.
- `regions`: regional support values keyed by stable region IDs.
- `policies`, `projects`: implemented policies and active delivery queue.
- `news`, `history`, `election`: narrative feed, player record and latest result.
- `selected`: currently inspected region.

Authored content is separated into region, policy, project and event definition arrays. Stable IDs are used for save references; display names are not keys.

## World model
Six regions: Northreach, Highlands, Eastern March, Westbank, Central Province and Southern Coast. Each has a regional capital, population weight, wealth index, issue priorities and world coordinates. Cities are represented by procedural building clusters in this first iteration. Future world expansion should introduce city districts, street networks, landmarks, service buildings, streamed neighbourhood scenes and level-of-detail tiers.

## Core mechanics

### Campaign
1. Register candidate and party.
2. Choose one manifesto priority: jobs, roads, power, healthcare or education.
3. Visit regions and hold rallies. Each rally costs 10 campaign units and increases regional support; matching local priorities yields a stronger effect.
4. Election requires at least two regional visits.
5. National vote is population-weighted from regional support; a governing mandate requires at least 50% of the vote and 61 of 120 seats.

### Presidency
- Each action advances one month.
- Treasury receives simplified revenue and pays baseline expenditure.
- Debt, inflation, GDP, jobs and approval update through a compact rules model.
- Policies have upfront costs and modify national indicators.
- Projects consume capital immediately, progress monthly and apply benefits on completion.
- National events create short-term trade-offs.
- A term concludes after four simulated years, opening another election.

### Opposition
Defeat is not game over. The player can advance time, maintain a party and launch another campaign. The wider political lifecycle is intended to continue across repeated elections.

### Economy and institutions
Current indicators are bounded game indices, not calibrated forecasts. The current cabinet is represented through Finance, Interior, Infrastructure, Health, Education and Energy briefings. Parliament, courts, audit institutions, regional governors, civil-service capacity, procurement oversight and federal transfers are planned systems, not fully simulated in this build.

## Production roadmap
1. Replace procedural city clusters with explorable city districts and distinct landmarks.
2. Introduce seeded randomness and explainable election/event calculations.
3. Model ministry capacity, parliamentary passage, regional/federal responsibilities and procurement.
4. Split public finance into revenue sources, payroll, subsidies, debt service and capital expenditure.
5. Add IndexedDB migrations, save import/export, unit tests and balance telemetry.
6. Bundle Three.js locally for genuinely offline 3D operation.

## Performance
Use instanced meshes for repeated buildings and trees, cap device pixel ratio, pause rendering in background tabs, and stream city districts by camera distance. Keep simulation ticks independent of render frame rate.