# MANDATE — Nigeria: immersive simulation architecture

## Product premise
A first-person life simulation set in a recognizable Nigerian world. The player begins as a private citizen with a home, personal needs, money, belongings, employment prospects and relationships. Public life and politics emerge through play. Political parties and candidates are fictional; Nigerian geography, states, institutions, cultural context and current structural challenges provide the setting.

## Experience principles
- The world is the primary interface. No dashboard as the start screen.
- First-person movement and environmental interaction are the default.
- Personal systems are surfaced through an in-world phone/inventory, not a permanent management dashboard.
- Politics is a progression path, not the opening screen.
- Governance must be visible in the world: public works, services, transport, jobs and citizen response.

## Current personal-life systems (v4)
- Save migration preserves existing v3 characters and upgrades them to v4.
- Household finances now include weekly rent, arrears and a recurring monthly utility contribution.
- Work is shift-based: the player must spend eight in-game hours and manage energy/hunger before earning a wage. Daily repeat-pay exploits are blocked.
- The in-world phone exposes cash/bank balances, rent status, completed shifts and a banking interaction.
- Sleep and work advance the simulation clock through each hour, applying needs changes and recurring bills rather than jumping the clock without consequences.

## City simulation systems (v5)
- `city-simulation.js` defines six playable city economies with local price indices, market identities, staple-goods inventories, stock depletion, timed restocking and route fares.
- Neighbourhood market purchases consume cash and stock and apply item-specific effects to hunger, hygiene and mood.
- Inter-city travel offers all other playable cities, charges a route fare, advances the simulation clock and moves the player to the destination city spawn.
- Pedestrians now follow broad daily routines tied to the in-game clock: home, commute, work, market/social time and return home. This is a lightweight ambient routine layer, not a full citizen-economy agent simulation.

## Local business economy (v6)
- `business-simulation.js` adds player-owned provision shops, food stalls and phone-accessory kiosks, each with distinct setup capital, stock capacity, unit economics and daily operating costs.
- Players can open a business at a neighbourhood market arcade, buy inventory in batches, serve customers, change prices and close/reopen. Sales enter the player wallet; inventory purchases and daily overhead affect operating profit.
- Three local competitor firms independently sell, incur costs, restock and adjust prices under stock pressure. Their activity advances in daily simulation steps; they are not individually rendered shopkeeper agents.
- Business state is stored in the existing local save. This is a lightweight local-market model, not yet a full supply chain, payroll or credit system.

## Business operations and supply chain (v7)\n- Business owners can place paid supplier orders with distinct price/delivery trade-offs: a standard market wholesaler, cheaper two-day bulk depot, or faster premium distributor. Stock arrives on its scheduled simulation day and counts against storage capacity while in transit.\n- A shop assistant can be hired after funding the business till. Staff generate automatic daily customer sales while the business is open and receive a daily wage; operating overhead and payroll reduce till cash and operating profit.\n- The owner can inject working cash, collect till revenue into their personal wallet, operate the shop manually, change prices, or close it. The till is distinct from personal cash.\n- This remains a compact local-business model: supplier delivery and staff are simulated on day advancement, not as fully animated independent agents.\n\n## Customer, credit and multi-branch economy (v8)
- Businesses can operate up to four city branches, each with independent stock, till, staffing, customer satisfaction, sales, costs, supplier orders and credit ledger. Branches require expansion capital and become accessible when the player relocates to that city.
- Daily demand responds to relative pricing, local demand, customer satisfaction and accumulated loyalty. Competitor prices and inventory evolve to create a basic competitive price signal. Repeat-customer activity is tracked per branch.
- Sales can be recorded as named customer credit with due dates, partial repayments and outstanding balances. Repayments enter the branch till; exposure is capped.
- Repeat supplier orders build supplier relationships and unlock modest discounts. Delivery timing and storage limits remain active.
- These are lightweight economic simulations, not live human shoppers or bank-backed credit.

## Current modules
- `index.html`: immersive onboarding and HUD.
- `immersive-game.js`: character profile, personal needs, money, inventory, jobs, local interactions, reputation and local persistence.
- `immersive-world.js`: Three.js first-person controller, city blocks, procedural buildings, trees, articulated pedestrians and traffic.
- `game.js` / `world-engine.js`: retained legacy prototype, not currently loaded by the app shell.

## Simulation domains to complete
1. Character and household: needs, housing, possessions, family, relationships, health, education and personal finances.
2. World: 36 states + FCT, cities, roads, public transport, shops, workplaces, schools, hospitals, markets and government facilities.
3. People: households, jobs, schedules, purchasing, migration, social networks and local needs.
4. Economy: firms, wages, prices, rent, production, taxes, public budgets, debt and trade.
5. Public services: power, water, roads, education, healthcare, sanitation and safety.
6. Politics: civic participation, parties, primaries, campaigns, elections, constituency results, parliament, executive, opposition and re-election.
7. Governance: federal/state/local responsibilities, ministries, budgets, procurement, projects, civil service, oversight and public accountability.
8. Presentation: authored character rigs, animation state machines, sound, weather, lighting, interiors and interaction feedback.

## Development sequence
- First-person onboarding and personal-life vertical slice (current build).
- Robust movement, interaction targeting, interiors, saving and mobile performance.
- Full daily schedules, employment, household economy, relationships and business ownership.
- State/federal world data and simulation engine.
- Local civic participation, election cycle and federal governance.
- Visible project construction and public-service outcomes.
- Content/asset production, profiling, deterministic simulation tests and offline dependency bundling.

## Performance strategy
Nearby characters use full animation; distant population is represented with lower-cost agents or aggregated simulation. Use instancing, level of detail, capped shadow casters, adaptive render scale and simulation ticks independent of render frames. Avoid simulating all citizens at full fidelity.
