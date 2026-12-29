# Explore Black Whale

**An unofficial Hunter × Hunter search engine for the Succession War.**

[Search for Kurapika](https://exploreblackwhale.com/results?q=Kurapika) or enter a question on the homepage. Set your last read chapter to limit spoilers. The knowledge base links characters, Nen abilities, places and events to manga chapters. Compare fan theories with the evidence, explore the ship in 3D, play Nen duels or watch fan films.

[En français](https://exploreblackwhale.com/fr) · Explore Black Whale est un moteur de recherche consacré à la guerre de succession de Hunter × Hunter. Sa base de connaissances relie les personnages, les lieux et les événements aux chapitres du manga.

[**exploreblackwhale.com**](https://exploreblackwhale.com) · [Guide](https://exploreblackwhale.com/guide) · [Ship map](https://exploreblackwhale.com/ship) · [3D tour](https://exploreblackwhale.com/tour) · [Clash](https://exploreblackwhale.com/fighting) · [Arena](https://exploreblackwhale.com/arena) · [Cinema](https://exploreblackwhale.com/cinema) · [Greed Island](https://greed-island.exploreblackwhale.com/)

[Community link kit](https://exploreblackwhale.com/cite/links) · [Liens pour les créateurs et les wikis](https://exploreblackwhale.com/fr/cite/links)

**Follow Explore Black Whale** · [TikTok @aetelion](https://www.tiktok.com/@aetelion) · [YouTube @konixx764](https://www.youtube.com/@konixx764) · [X @toucktor](https://x.com/toucktor)

[![CI](https://github.com/PISSARAW/Black-Whale/actions/workflows/ci.yml/badge.svg)](https://github.com/PISSARAW/Black-Whale/actions/workflows/ci.yml)
![Svelte 5](https://img.shields.io/badge/Svelte-5-ff3e00)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178c6)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-336791)

[![The Black Whale homepage](.github/assets/home.png)](https://exploreblackwhale.com)

---

## Why this exists

The Succession War is the hardest arc in Hunter × Hunter to hold in your head. Fourteen princes, a dozen factions and a Nen war are running at once inside one ship, and the story is deliberately built on incomplete information: consciousnesses move between bodies, guards report to two masters at once, and half the cast is acting on facts that stopped being true three chapters ago.

Most wikis flatten that into a single omniscient present tense. This archive refuses to. Every record it holds is attached to a moment in the voyage, a source, and an observer — so you can ask not just _what happened_, but _who knew it, when, and what they believed instead_.

A canonical event identifies a `StoryCursor`; a pure reducer replays typed events into a `WorldState`; the map, the timeline and each character's perspective are projections of that same state. Nothing is stored twice.

---

## Play and watch

### Black Whale Clash

[Clash](https://exploreblackwhale.com/fighting) is a real-time fighting game with 40 fighters and 33 stages. The 3D fighters move on a 2D plane, and each fighter has their own moves, Hatsu conditions and aura costs.

- Fight the AI, play local versus, or invite a friend to a private online duel. The historical match recreates Hisoka vs Chrollo at Heavens Arena (chapters 351–357).
- Learn Nen in the Academy, practice combos and inspect frame data in Training, then review exchanges in the replay room.
- Recent combat work refines grounded lunges and strike timing so fighters close distance and make contact at the right moment. Victory cinematics include Basho’s _The Last Haiku_ and Lynch’s _The Perfect Betrayal_. [Combat documentation](apps/web/src/lib/fighting/README.md) · [Victory cinematics](apps/web/src/lib/fighting/victory/README.md)

[![The Clash mode selection screen](.github/assets/clash.png)](https://exploreblackwhale.com/fighting)

### Black Whale Arena

[Arena](https://exploreblackwhale.com/arena) puts you inside a 3D Nen duel in reconstructed rooms such as the banquet hall, the screening room and the VIP casino. Choose an exhibition match, take on Nen challenges and campaign missions, or open a private online duel.

- Open the eye icon in a solo duel to switch between shoulder tracking and first-person aim. Adjust field of view, sensitivity and camera shake there. On touchscreens, hold the stick in a direction while jumping or evading.
- Arena brings Clash’s directional moves, throws, combo cancels and Nen techniques into 3D. Lunges advance along your line of attack and stop at fighters and walls. Hitstop preserves a buffered follow-up.
- Hatsu keep their individual conditions. Parallel Future starts from Zetsu, Jupiter needs three uninterrupted beats, and Blinky can swallow and return the specific object you aim at.
- Deterministic replays let you revisit an exchange and branch into a new bout. The replay coach flags openings you could have punished. [Arena documentation](apps/web/src/lib/arena/README.md)

[![The Arena mode selection screen](.github/assets/arena.png)](https://exploreblackwhale.com/arena)

### Explore Greed Island

[Explore Greed Island](https://greed-island.exploreblackwhale.com/) is a standalone 3D fan game based on the Greed Island arc. Explore the island from Shiso to Limeiro, collect cards, cast spells with the Book, and take on challenges such as Razor’s match at Soufrabi.

The main site also hosts an [Antokiba and Masadora demo](https://exploreblackwhale.com/fr/greed-island). The repository documents the [cards and spells](docs/greed-island-cartes/README.md) and the [island atlas](docs/greed-island-reperes-canon.md).

### Black Whale Cinema

The [cinema catalogue](https://exploreblackwhale.com/cinema) brings together unofficial fan films, trailers and clips. Each entry gives the premise and, where applicable, the manga chapters it draws from.

[![Black Whale Cinema featuring Hisoka vs Chrollo](.github/assets/cinema.png)](https://exploreblackwhale.com/cinema)

| Title                                                                                   | In the catalogue                         |
| --------------------------------------------------------------------------------------- | ---------------------------------------- |
| [Hisoka vs Chrollo](https://exploreblackwhale.com/cinema/hisoka-vs-chrollo)             | Full film and trailer · chapters 351–357 |
| [Silent Majority: Eleven Seconds](https://exploreblackwhale.com/cinema/silent-majority) | Trailer · chapters 369–370               |
| [Niveau Zéro — The Game of Morena](https://exploreblackwhale.com/cinema/morenas-game)   | Full film and trailer · chapters 407–410 |
| [Melody’s Concert](https://exploreblackwhale.com/cinema/melodys-concert)                | Clip · chapter 383                       |
| [Beyond Netero’s Children](https://exploreblackwhale.com/cinema/beyond-neroes-children) | In development                           |

[Catalogue en français](https://exploreblackwhale.com/fr/cinema) · [Cinema RSS](https://exploreblackwhale.com/cinema.rss) · [YouTube channel](https://www.youtube.com/@konixx764)

### The Crossing and playable modes

Watch _The Crossing_ (_La Traversée_), a 2 min 28 sec film on the [homepage](https://exploreblackwhale.com), with English and French captions. **Use a Hatsu** opens an interactive scene where you can aim a technique at targets and see how they react.

[Black Whale Games](https://exploreblackwhale.com/tour/modes) brings the playable modes and the French Greed Island demo together. The library keeps favorites, recently opened games and supported saves in this browser. Achievements reflect local game progress. The online section connects players to Clash matchmaking, seasonal standings and private duels in Clash and Arena. The [site guide](https://exploreblackwhale.com/guide) covers controls, Hatsu and the available modes.

## Explore the archive

### Read the Black Whale arc in 12 languages

The [voyage guide](https://exploreblackwhale.com/black-whale) covers chapters 359–420 with chapter highlights, ten questions linked to their sources and a character name index. Choose English, French, Japanese, Spanish, Brazilian Portuguese, Arabic, Indonesian, Italian, German, Traditional Chinese, Korean or Russian. Your spoiler limit follows you between editions and applies to the [plain text guide](https://exploreblackwhale.com/black-whale.txt) too.

For scene credits and Nen abilities, open the chapter dossiers in [English](https://exploreblackwhale.com/chapters) or [French](https://exploreblackwhale.com/fr/chapters). The [topic index](https://exploreblackwhale.com/questions) collects 250 questions about the voyage.

### Cite a scene or check an interpretation

The [English](https://exploreblackwhale.com/cite) and [French](https://exploreblackwhale.com/fr/cite) research briefs link each argument to the questions and chapters behind it. Chapter dossiers, individual questions and briefs offer plain text, Markdown and MediaWiki references. Cite Yoshihiro Togashi’s manga for the original story and the archive for its organization or analysis.

Follow [Black Whale journeys](https://exploreblackwhale.com/journeys) in [French](https://exploreblackwhale.com/fr/journeys) or English. Each starts from a chapter and connects its evidence to a ship location, related fan work where available, and a hypothetical simulation. Opening the lab selects the event without creating a branch. Reader limits also apply to related journeys, search and the full text guide.

The [scene index](https://exploreblackwhale.com/cite/scenes.csv) respects your spoiler limit. Each CSV row points to a numbered scene within the corresponding chapter dossier. Scene numbers follow the archive’s order. The character column includes mentions, so it cannot establish that two people met. See [catalogue attribution](LICENSE-DATA) for reuse.

### Follow the ship, deck by deck

Use the [interactive ship map](https://exploreblackwhale.com/ship) to switch decks, open room records and track documented character positions at the selected point in the voyage.

[![The interactive ship map](.github/assets/ship.png)](https://exploreblackwhale.com/ship)

### Walk it in first person

The [3D tour](https://exploreblackwhale.com/tour) reconstructs the ship’s five tiers across eleven floors. Walk into the princes’ apartments, the banquet hall, the burial chamber and other interiors. The source panel distinguishes details shown in the manga from the inferences needed to make the ship walkable. Lighting and acoustics change as you move between cabins, corridors and larger halls.

See the [reconstruction dossier](data/ship/README.md) for the scale, the evidence behind the plans and how inferred details are documented.

### Replay the voyage event by event

Every confrontation, alliance and consciousness transfer in story order or in chronological order — the two disagree, and the arc depends on it. A spoiler filter caps the archive at the last chapter you have read.

[![The timeline](.github/assets/timeline.png)](https://exploreblackwhale.com/timeline)

### Look up the passengers

Princes, guards, mafia families, Hunters and the Phantom Troupe, grouped by faction, with aliases, affiliations and first recorded appearance.

[![The passenger registry](.github/assets/characters.png)](https://exploreblackwhale.com/characters)

### Trace who is working with — or against — whom

[`/relationships`](https://exploreblackwhale.com/relationships) draws the alliances, rivalries, patronages and proxy wars between princes, mafia families and Hunter factions. Every edge carries the chapter it was established in and the passage that evidences it, and the spoiler filter hides the ones you have not reached yet.

### Read the Nen

Browse the [ability archive](https://exploreblackwhale.com/abilities) for Nen users, categories, conditions and documented uses. The [guide to interactive abilities](https://exploreblackwhale.com/guide) explains where you can use Hatsu on the site, on the ship map and in the 3D tour.

[![The Nen ability archive](.github/assets/abilities.png)](https://exploreblackwhale.com/abilities)

### Compare evidence and follow the voyage

- [Theory Arena](https://exploreblackwhale.com/theories/arena) compares two fan theories against shared scenes and objections. The [creator directory](https://exploreblackwhale.com/theories/community) links YouTube creators to their theories and sources.
- [Compare Nen abilities](https://exploreblackwhale.com/abilities#compare) side by side or inspect beasts, objects and constructs in [NenDex](https://exploreblackwhale.com/nen-archive).
- [Track passenger movements](https://exploreblackwhale.com/war/movements) by chapter and step through the [ship reconstruction](https://exploreblackwhale.com/reconstruction). Check [who knows what](https://exploreblackwhale.com/war/who-knows-what) before drawing conclusions.
- [Guide des outils en français](https://exploreblackwhale.com/fr/guide#tools) · Recherche universelle, théories, Nen, déplacements, simulations et démo de Greed Island.

### Fork the canon

[`/simulations`](https://exploreblackwhale.com/simulations) branches the timeline at any event, runs typed actions against the branch, and projects the outcome on the same map — without touching the canonical record.

---

## The five questions the engine answers

At any point in the story:

1. **What is actually happening on the Black Whale?** → world state at a `StoryCursor`
2. **Where is each body?** → map presence projection
3. **Which consciousness is in which body?** → identity engine
4. **What does each character know or believe?** → perspective + knowledge engines
5. **How does a Nen ability change reality, or only the perception of it?** → nen engine

All five resolve through the same temporal model. Nen abilities emit the same typed events as canon, and the map consumes a `MapScene` projection rather than reimplementing domain rules in Svelte.

---

## Architecture

```
black-whale/
├── apps/
│   ├── web/       # Public SvelteKit app (port 3000)
│   ├── admin/    # Back-office SvelteKit app (port 3002)
│   └── greed-island/  # Standalone Greed Island SvelteKit app (port 3004)
│
├── packages/
│   ├── domain/              # Shared TypeScript models & domain events
│   ├── database/            # Prisma schema and PostgreSQL client
│   ├── canon-engine/        # The canon, read six ways — one package, six folders:
│   │                        #   world/       pure event reducer, cursors, projections
│   │                        #   timeline/    reconstructs world state at any event
│   │                        #   identity/    separates body / consciousness / aura
│   │                        #   perspective/ filters the world through a character's POV
│   │                        #   knowledge/   what each character knows or believes
│   │                        #   spoiler/     protects readers from future chapters
│   ├── nen-engine/          # Validates and executes Nen abilities
│   ├── simulation-engine/   # Non-canonical branch timelines
│   ├── canon-compiler/      # data/ → PostgreSQL, and → the generated registries
│   ├── contracts/           # Zod schemas and the canon-lint invariants
│   ├── ability-sdk/         # DSL for defining Nen ability modules
│   └── ability-modules/     # Concrete ability implementations
│
├── data/                    # The catalogue: chapters, characters, abilities, locations,
│                            # plus ship/blueprint.json, the metric reconstruction
└── infrastructure/
    ├── docker/              # Development and production Docker stacks
    └── hetzner/             # Deploy, backup, restore, and operations runbook
```

| Layer         | Tech                                                |
| ------------- | --------------------------------------------------- |
| Frontend      | Svelte 5, SvelteKit 2, Tailwind CSS, TanStack Query |
| Server        | SvelteKit load functions and form actions           |
| Database      | PostgreSQL 16                                       |
| ORM           | Prisma                                              |
| Reverse proxy | Caddy with automatic HTTPS                          |
| Deployment    | Docker Compose on Hetzner Cloud                     |
| Monorepo      | pnpm workspaces + Turborepo                         |

---

## Run it locally

**Prerequisites:** Node ≥ 20, pnpm ≥ 9, and a PostgreSQL 16 instance.

```bash
pnpm install
createdb blackwhale

# Set DATABASE_URL in apps/web, apps/admin and packages/database
# postgresql://<user>@localhost:5432/blackwhale?schema=public
pnpm --filter "@black-whale/database" db:push

pnpm dev            # every app in parallel, web on :3000
```

Run the standalone island on port 3004 with `pnpm --filter @black-whale/greed-island dev`.

Or bring up the whole stack in Docker:

```bash
docker compose -f infrastructure/docker/docker-compose.yml up --build
```

`packages/database/prisma/schema.prisma` is the single source of truth for the schema, and `packages/database/prisma/migrations` its only migration history. Development uses `prisma db push`; production applies the versioned baseline through `prisma migrate deploy`. Never run `db push` against production.

Other commands: `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm format`.

---

## Deploy it

The production topology exposes only ports 80 and 443 through Caddy. Web, admin and PostgreSQL stay on a private Docker network, and the admin panel requires an authenticated, signed, HTTP-only session.

```bash
cp .env.production.example .env.production
chmod 600 .env.production          # generate every secret independently
./infrastructure/hetzner/deploy.sh
```

The script validates the Compose configuration, builds immutable images, applies Prisma migrations, waits for healthchecks, then exposes the stack. Caddy obtains and renews TLS certificates on its own. PostgreSQL is dumped every 24 hours with 14-day retention.

| Service            | URL                                   |
| ------------------ | ------------------------------------- |
| Public application | `https://<domain>`                    |
| Administration     | `https://admin.<domain>`              |
| Health endpoints   | `/health` on each application service |

The full [Hetzner runbook](infrastructure/hetzner/README.md) covers server sizing, firewall rules, DNS, upgrades, logs, backup and restoration.

---

## Roadmap

| Version | Scope                                                                                      | Status                                                     |
| ------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| **v1**  | Ship map, characters, positions, timeline, spoiler filter                                  | ✅ Released                                                |
| **v2**  | Body/consciousness split, knowledge engine, perspective comparison                         | ✅ Foundation shipped                                      |
| **v3**  | Nen action plans, explainable conditions, typed effects                                    | ✅ Shipped — surfaced in `/simulations`                    |
| **v4**  | Ability modules migrated to the shared runtime                                             | ✅ All 83 catalogue abilities have a module                |
| **v5**  | Persistent branches and map projections                                                    | 🏗️ First vertical shipped                                  |
| **v6**  | Metric reconstruction of the ship, a first-person walk, and the light, air and sound of it | ✅ Shipped — [`/tour`](https://exploreblackwhale.com/tour) |

A v3 plan is built by the ability module itself: its conditions are predicates over the world state, and its projected effects are obtained by running its own effect builders. The archive therefore cannot describe an ability doing one thing and execute another — [`/simulations`](https://exploreblackwhale.com/simulations) shows the plan before you run it.

---

## Contributing

The catalogue under `data/` is the easiest place to start: it is plain JSON, and the conventions are documented in [`data/CONVENTIONS.md`](data/CONVENTIONS.md). Corrections to canon are as welcome as code — if a position, alias or ability description is wrong, that is a bug.

Before opening a pull request, run `pnpm lint`, `pnpm typecheck` and `pnpm test`.

---

## Licence and credit

Build your own version — that is what the licence is for. Two of them apply:

| What                                           | Licence                   | What it asks of you                                      |
| ---------------------------------------------- | ------------------------- | -------------------------------------------------------- |
| Source code                                    | [MIT](LICENSE)            | Keep the copyright notice in the source                  |
| `data/` catalogue and the hand-drawn ship maps | [CC BY 4.0](LICENSE-DATA) | Credit the author **wherever the material is displayed** |

The second one is the important one. If you deploy a fork, the catalogue and the maps must be credited in the interface itself, not only in your repository:

> Catalogue and ship maps by Ginks — https://github.com/PISSARAW/Black-Whale — licensed under CC BY 4.0. Modified.

## Disclaimer

An unofficial, non-commercial fan project. Hunter × Hunter is created by Yoshihiro Togashi and published by Shueisha; all rights to the work belong to them. Neither licence above grants any right in that underlying work. The archive documents the story and hosts no manga scans. Black Whale Cinema features unofficial fan adaptations.
