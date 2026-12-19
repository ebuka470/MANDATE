# MANDATE — Nigeria: architecture and production plan

## Product definition
A 3D Nigerian governance and national-management simulator. Real Nigerian geography, states, cities, cultural context and recognisable present-day public challenges; fictional parties, candidates and player-facing political actors. Elections remain central to the complete lifecycle: party formation, campaigning, voting, governing, opposition and subsequent elections.

## Runtime
- Mobile-first HTML/CSS/JavaScript PWA.
- Three.js world engine in `world-engine.js`; game rules and UI in `game.js`.
- Versioned local JSON save in localStorage (schema v2).
- Render loop independent from monthly simulation ticks.

## World engine
The current scene is a procedural Federal Capital District prototype inspired by Abuja's urban form. It includes a road grid, modular buildings, a central civic landmark, trees, selectable district zones, articulated procedural pedestrians and moving vehicles. Strategic and street-level camera modes share the same scene. Rendering uses capped pixel ratio, fog, instancing-ready modular geometry, shadow maps and a visibility pause.

## Simulation architecture
Separate domains are planned:
1. Geography: 36 states + FCT, six geopolitical zones, cities, LGAs, districts and transport links.
2. Population: demographic cohorts, households, employment, migration, needs and service access.
3. Economy: production, prices, jobs, taxes, federal revenue, transfers, debt and public expenditure.
4. Public services: electricity, roads, water, education, healthcare, housing and security.
5. Government: federal executive, ministries, legislature, courts, audit and independent institutions; state and local government responsibilities.
6. Politics: parties, candidates, campaigns, turnout, constituency-level results, legislative seats, coalitions, opposition and re-election.
7. Presentation: citizen/vehicle animation, world events, news, sound and inspection tools.

## Current playable loop
The existing campaign, election, presidency, opposition, policy and project loop is retained as a prototype. The current election is still based on six geopolitical-zone aggregates. This is temporary and must be replaced by state/constituency calculations before a full Nigeria simulation.

## Production roadmap
1. Establish the city-world visual and interaction foundation (current milestone).
2. Replace zone-only election results with all 36 states + FCT and explainable turnout/vote/seat calculations.
3. Build the national geographic data model and state-level government/fiscal responsibilities.
4. Add autonomous citizen cohorts, households, jobs, services and economic feedback loops.
5. Replace placeholder procedural people/vehicles with optimized, authored rigged assets and animation state machines.
6. Add project construction sites, contractors, procurement, delivery schedules and visible service outcomes.
7. Add parliament, courts, civil service, federal transfers, state budgets and institutional checks.
8. Add save migrations, import/export, deterministic seeds, automated tests, profiling and offline engine bundling.

## Performance principles
Do not simulate every citizen at full fidelity. Use high-detail nearby agents, lower-cost distant crowds, aggregated off-screen population cohorts, level-of-detail, instancing, capped shadow casters, adaptive render resolution and simulation ticks independent of frame rate.
