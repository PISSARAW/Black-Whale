<!-- généré par pnpm doc:gen — ne pas éditer -->

# Index des tests

Fichiers : 1899

## `apps/admin/src/hooks.server.test.ts`

- admin handle > redirects an anonymous visitor to /login, remembering where they were going

## `apps/admin/src/lib/server/analytics.test.ts`

- private dashboard > shares one server-side login and aggregates activity without sending credentials to reads

## `apps/admin/src/lib/server/discovery/analysis.test.ts`

- Grounded theory drafts > uses the reading horizon and only credited events

## `apps/admin/src/lib/server/discovery/full.test.ts`

- Authorized sources > decodes captions and covers the entire bounded input with overlaps
- Actor evidence > keeps knowledge separate from future or foreign reports
- Multi-pass verification > reuses dossiers, deduplicates quotes and never scores comparisons twice

## `apps/admin/src/lib/server/discovery/queue.test.ts`

- Private theory inbox > skips the network when another worker owns the slot

## `apps/admin/src/lib/server/discovery/sources.test.ts`

- Editorial discovery > ignores incomplete credentials

## `apps/admin/src/lib/server/rate-limit.test.ts`

- rateLimit > allows exactly `limit` calls inside a window, then refuses
- resetRateLimit > clears the counter, which is what a successful login relies on

## `apps/admin/src/lib/server/session.test.ts`

- verifyPassword > accepts the configured password and refuses anything else
- createSession / verifySession > accepts a token it issued itself
- production secrets > refuses to run without them, and refuses weak ones
- sessionCookieOptions > keeps the cookie out of scripts and off cross-site requests

## `apps/admin/src/routes/events/new/eventForm.test.ts`

- Event creation > accepts a positive sequence without requiring a movement or anchor

## `apps/admin/src/routes/login/page.server.test.ts`

- login action > issues a session cookie and redirects on the right password
- login load > sends an already-authenticated admin straight through

## `apps/web/build-tools/bundleChunks.test.ts`

- production bundle partitioning > initializes Cross Game and movesets regardless of which shared chunk loads first

## `apps/web/demos/hisoka-chrollo-master/chapter357/powerTiming.test.ts`

- chapter 357 Nen continuity > samples the Clash pump only in its playback window and keeps recovery wounded

## `apps/web/src/lib/analytics/hatsuTracking.test.ts`

- Hatsu selection metrics > does not count session restoration as a selection

## `apps/web/src/lib/arena/adaptation.test.ts`

- Arena V3 adaptive opponents > counters the dominant habit across the five most recent bouts

## `apps/web/src/lib/arena/ai.test.ts`

- the arena opponent > closes distance without walking through the other fighter

## `apps/web/src/lib/arena/blinkyWorld.test.ts`

- Arena Blinky scene projection > hides stored solids and moves released ones through the Tour world

## `apps/web/src/lib/arena/bridge.test.ts`

- Arena cross-mode handoff > carries prior aura, injuries, knowledge and narrative context into combat

## `apps/web/src/lib/arena/campaign.test.ts`

- Arena V3 campaign > starts with foundations and exposes deterministic mission presets

## `apps/web/src/lib/arena/challenges/evaluate.test.ts`

- Arena challenges > evaluates mastery from replay commands rather than UI state

## `apps/web/src/lib/arena/clashControls.test.ts`

- Arena Clash controls > uses the same default offensive buttons as Clash

## `apps/web/src/lib/arena/drive.test.ts`

- Arena movement > accelerates and brakes earlier without changing top speed
- Arena camera > validates stored options and respects reduced motion

## `apps/web/src/lib/arena/duel/duel.test.ts`

- Arena duel direction > uses the dominant local axis of the keyboard or stick for Ryu

## `apps/web/src/lib/arena/duelPresence.test.ts`

- Arena duel presence > turns Ren and authored resolve into felt POV pressure

## `apps/web/src/lib/arena/exchangeMotion.test.ts`

- Arena contact samples > extends only visible attacks and withdraws after contact

## `apps/web/src/lib/arena/experience.test.ts`

- Arena experience > connects named opponents to their doctrine and difficulty

## `apps/web/src/lib/arena/formats.test.ts`

- Arena V3 terrains and formats > derives tactically identified arenas from the ship plans and panels

## `apps/web/src/lib/arena/hatsu.test.ts`

- Arena Hatsu adapter > maps canonical interaction kinds onto duel mechanics

## `apps/web/src/lib/arena/hatsu/blackWhale.test.ts`

- the 32 Black Whale Arena Hatsu > registers exactly 32 distinct, canonical profiles

## `apps/web/src/lib/arena/hatsu/production.test.ts`

- production treatment for 32 Black Whale Hatsu > assigns a TourSense visual and a dedicated two-tone sound to every Hatsu

## `apps/web/src/lib/arena/impactCamera.test.ts`

- Arena POV impact camera > gives an authored heavy contact more recoil than a light contact

## `apps/web/src/lib/arena/intel.test.ts`

- Arena observations > preserves the original memory checksum on pre-sight recordings

## `apps/web/src/lib/arena/journey.test.ts`

- Arena journey controls > maps desktop and mobile guard to the same authoritative action

## `apps/web/src/lib/arena/moveSlot.test.ts`

- Clash commands in first person > reads direction and aim like Clash reads its stick
- Arena opponent on authored Clash routes > opens with the first move of a ground route

## `apps/web/src/lib/arena/nenPerception.test.ts`

- Arena Nen perception > gives each principle a distinct glyph and a bilingual combat hint

## `apps/web/src/lib/arena/notebook.test.ts`

- duel notebook > changes and cancels predictions without modifying existing records

## `apps/web/src/lib/arena/objectives.test.ts`

- alternative objectives > ignores both duel score caps and checks the five-point limit first

## `apps/web/src/lib/arena/parity.test.ts`

- Arena and Clash parity traces > records a normalized event for the pilot exchange

## `apps/web/src/lib/arena/pov.test.ts`

- the arena POV projection > masks a concealed opponent attack while the observer has no Gyo and reveals it with Gyo

## `apps/web/src/lib/arena/profile.test.ts`

- Arena V3 profile > persists versioned progression and recovers from invalid data

## `apps/web/src/lib/arena/progression.test.ts`

- Arena progression > grades efficient wins above missed exchanges

## `apps/web/src/lib/arena/pursuit.test.ts`

- casino pursuit > opens the actual connected deck without expanding the classic duel

## `apps/web/src/lib/arena/pvp/protocol.test.ts`

- Arena PvP public command protocol > accepts bounded combat commands

## `apps/web/src/lib/arena/pvp/rollbackClient.test.ts`

- Arena authoritative rollback client > predicts local commands immediately and replays them over a newer snapshot

## `apps/web/src/lib/arena/pvp/serverMatch.test.ts`

- authoritative Arena PvP match > accepts ordered commands only for the side owned by the sender

## `apps/web/src/lib/arena/replay/blinkyReplay.test.ts`

- Blinky replay > records the selected solid and reconstructs its stored state

## `apps/web/src/lib/arena/replay/branch.test.ts`

- interactive replay branch > resumes from a selected tick and produces a valid divergent replay

## `apps/web/src/lib/arena/replay/coach.test.ts`

- Arena replay coach > reports a block recovery that the player light can punish

## `apps/web/src/lib/arena/replay/library.test.ts`

- Arena V3 replay library > stores authenticated replays without duplicates

## `apps/web/src/lib/arena/replay/replay.test.ts`

- deterministic Arena replay > reconstructs player commands, movement and AI to the same checksum

## `apps/web/src/lib/arena/replay/share.test.ts`

- Arena replay URL sharing > round-trips an authenticated replay while preserving route options

## `apps/web/src/lib/arena/replay/skillHunterReplay.test.ts`

- Skill Hunter replay > reconstructs the fifth page, its seal and the selected book slot

## `apps/web/src/lib/arena/rush.test.ts`

- Arena rush > moves toward the opponent without overshooting melee range

## `apps/web/src/lib/arena/sectorPersistence.test.ts`

- persistent Arena sector > turns a witnessed duel into Tour knowledge and a parcel-loop lead

## `apps/web/src/lib/arena/sectorPlay.test.ts`

- interactive cargo hold > shuts and reopens the actual threshold without duplicating collision faces

## `apps/web/src/lib/arena/sectorTour.test.ts`

- Arena sector inside Tour > keeps swallowed scenery absent and displaced scenery at its combat position

## `apps/web/src/lib/arena/skillHunterPov.test.ts`

- Skill Hunter POV privacy > hides the opponent book and reveals only its open page under Gyo

## `apps/web/src/lib/arena/solo.test.ts`

- Arcade > runs all five rounds from replay results, saves the fighter and awards one title
- campaign > provides a unique objective list and a reachable sequence for the 20 missions

## `apps/web/src/lib/arena/soundtrack.test.ts`

- Arena sound > respects explicit silence and releases the scene without changing the preference

## `apps/web/src/lib/arena/tactics.test.ts`

- Arena tactical decisions > assigns every fighter a profile and uses all eight styles

## `apps/web/src/lib/arena/targeting.test.ts`

- reticle body targeting > turns camera elevation into stable body bands

## `apps/web/src/lib/arena/terrain.test.ts`

- a combat terrain from the Black Whale > is the attested banquet hall, not authored arena geometry

## `apps/web/src/lib/arena/training.test.ts`

- Arena Clash training > reads frame data from the authored move without approximating dynamic advantage

## `apps/web/src/lib/arena/v3-release.test.ts`

- Arena V3 release acceptance > keeps every campaign reference executable

## `apps/web/src/lib/arena/walkSync.test.ts`

- arena camera and duel body > offers a walk to the rules and leaves the camera where it is

## `apps/web/src/lib/assets/maps/localMaps.test.ts`

- the observation deck plan > draws the room the blueprint puts at the bow, corner for corner
- the central courthouse plan > keeps the clerks’ desk at the position and size drawn on the right
- room appearance evidence > never changes a room layout or its occupants at random

## `apps/web/src/lib/assets/maps/sectionMap.test.ts`

- overview interaction density > offers exactly five tier controls and no room controls or room labels
- the longitudinal section > draws every room the walk holds on a deck, and no room it does not
- the decks of the section > draws every deck the reconstruction walks, from the top down
- the decks the reconstruction does not hold > bands the space between one deck and the next, and nothing else

## `apps/web/src/lib/audio/ambient/melodyConcert.test.ts`

- the recorded Melody concert > streams through the shared graph and releases its media source when stopped

## `apps/web/src/lib/audio/ambient/mixerRouting.test.ts`

- mode-owned Hatsu routing > restores nested routes, including when a borrowed sound throws

## `apps/web/src/lib/audio/hatsu/signature.test.ts`

- Hatsu audiovisual coverage > gives every published Hatsu a stable dedicated audio signature

## `apps/web/src/lib/audio/nen/perception.test.ts`

- what the aura does to hearing > leaves the world open for a body merely holding Ten

## `apps/web/src/lib/audio/siteHatsuAudio.test.ts`

- site Hatsu sound > gives all 85 techniques a distinct activation voice

## `apps/web/src/lib/audio/space.test.ts`

- the emission > varies nothing outside a cast
- what the ear is given > places a sound made in the room the visitor is in, without a wall
- turning without moving > swings a cast across the head when the visitor turns to face it

## `apps/web/src/lib/audio/steps/environment.test.ts`

- where the ship puts its own two noises > holds the water over the visitor on Tier 5 and under them on Tier 1
- turning the visitor > swings the engines across the head, because they are aft and not merely below
- how much of each reaches a deck > is loudest in the machinery at the keel and loudest in the water at the waterline

## `apps/web/src/lib/audio/steps/roomAmbience.test.ts`

- persistent room ambience > settles nodes already built instead of replacing the graph

## `apps/web/src/lib/audio/veil.test.ts`

- the veil over the ordinary world > puts a filter in front of the ship and none in front of the techniques

## `apps/web/src/lib/beyondLineage.test.ts`

- Beyond lineage spoiler gating > shows both claims when the reader has no cap

## `apps/web/src/lib/cinema/browse.test.ts`

- Cinema browsing > separates the films from all six trailers and the unfinished project
- Cinema library > keeps watch positions isolated by cut and clears finished films

## `apps/web/src/lib/cinema/guides.server.test.ts`

- Cinema viewing guides > lists adaptations in chapter order without repeating a secondary trailer

## `apps/web/src/lib/cinema/library-api.server.test.ts`

- Hunter cinema API > keeps recommendations private and filters saved videos by chapter

## `apps/web/src/lib/cinema/releases.server.test.ts`

- cinema YouTube synchronization > uses the verified public releases without an API key

## `apps/web/src/lib/cinema/social.test.ts`

- Social recommendations > keeps X behind the chapter of the discussion and links to the localized thread

## `apps/web/src/lib/cinema/transcript.server.test.ts`

- Cinema subtitles > preserves every timecode across both language tracks

## `apps/web/src/lib/combat/airMovement.test.ts`

- Arena airborne movement > launches, drifts in the take-off direction and lands deterministically

## `apps/web/src/lib/combat/combat.test.ts`

- Nen perception > lets Gyo reveal a Ryu distribution concealed with In
- qualitative exchanges > resolves impacts without health or damage fields

## `apps/web/src/lib/combat/effects.test.ts`

- persistent Nen effects > keeps transformed objects in the duel after Biohazard resolves

## `apps/web/src/lib/combat/enShu.test.ts`

- Arena En and Shu > detects a concealed presence inside En without revealing its Ryu

## `apps/web/src/lib/combat/environment.test.ts`

- reactive Arena environment > alerts witnesses and schedules guards after noisy clandestine Hatsu

## `apps/web/src/lib/combat/fightingBlinky.test.ts`

- Arena Blinky physical targets > stores the designated scene solid without draining the opponent

## `apps/web/src/lib/combat/fightingHatsu.test.ts`

- per-fighter Arena Hatsu routes > routes only authored specials with an exact named Arena system

## `apps/web/src/lib/combat/fightingMove.test.ts`

- Fighting moves in the 3D Arena > projects authored startup, reach and recovery onto the Arena plane

## `apps/web/src/lib/combat/fightingSkillHunter.test.ts`

- Arena Skill Hunter book > opens with Clash’s four prepared Heavens Arena pages

## `apps/web/src/lib/combat/hatsuRules.test.ts`

- Individual Hatsu rules > checks both sides and both input paths before spending aura

## `apps/web/src/lib/combat/hitstop.test.ts`

- Arena authored hitstop > freezes combat time for the move authored frame count

## `apps/web/src/lib/combat/intentDrive.test.ts`

- Arena authored attack drive > commits the complete lunge by the end of startup

## `apps/web/src/lib/combat/locomotion.test.ts`

- the open-room locomotion layer > stops a ground move against a solid wall without sanctioning the fighter

## `apps/web/src/lib/combat/moveChain.test.ts`

- Clash combat grammar in the 3D Arena > applies authored hitstun and knockback, then opens the cancel window

## `apps/web/src/lib/combat/moveScoring.test.ts`

- Clash damage scoring in Arena > caps a jab to an unguarded head at a clean hit instead of a knockout

## `apps/web/src/lib/combat/recoveryStep.test.ts`

- contact movement in the ship > plants the jab, checks forward and retreats along the original axis

## `apps/web/src/lib/combat/ryu.test.ts`

- detailed Ryu distribution > conserves aura while exposing unguarded zones

## `apps/web/src/lib/components/SocialLinks.test.ts`

- Explore Black Whale profiles > keeps GitHub and all three networks on the publisher

## `apps/web/src/lib/components/home/bungeeSimulation.test.ts`

- Bungee Gum launch bay > changes the actual course, yaw and wake in the direction of the selected buoy

## `apps/web/src/lib/components/interludes/performances.test.ts`

- page interludes > lights the actual pupils and returns to the initial colour

## `apps/web/src/lib/components/map/journey.test.ts`

- deck routes > passes through doorway midpoints and preserves their order in reverse
- search results on the plan > keeps numeric identifiers, facets and exact matches strict
- step-by-step navigation > merges intermediate doorways along a straight passage without losing the underlying route

## `apps/web/src/lib/components/map/mapViewport.test.ts`

- fittedMapTransform > centres a small deck and fits its hull instead of its empty SVG margins
- portrait reading frame > uses the spare height while keeping the hull centred and its ends reachable

## `apps/web/src/lib/components/map/markerGroups.test.ts`

- map marker groups > uses safe, localized initials

## `apps/web/src/lib/components/map/markerLayout.test.ts`

- screen-space marker layout > leaves a free anchor in place

## `apps/web/src/lib/components/map/planLabels.test.ts`

- deck lettering > moves a passage name clear of the route without leaving the passage

## `apps/web/src/lib/components/map/projection/eventDelta.test.ts`

- event delta projection > projects every known tier in the overview

## `apps/web/src/lib/components/map/projection/markers.test.ts`

- projectPresenceMarker > places a presence on its tier with the owner it resolves
- projectFutureMarker > labels the marker with the chapter it is projected into

## `apps/web/src/lib/components/map/projection/tierAnchors.test.ts`

- anchors > gives every reconstructed room a place of its own to stand

## `apps/web/src/lib/components/map/projection/worldFilter.test.ts`

- ship reconstruction filter > preserves the original map by default, for observers and without coverage

## `apps/web/src/lib/components/map/roomModel.test.ts`

- room cutaway > keeps the deck envelope out of interior coordinates

## `apps/web/src/lib/components/ship/routeLink.test.ts`

- shared Ship journeys > round-trips an alternative and its step using stable space keys without copying private view filters

## `apps/web/src/lib/components/ship/shipRouting.test.ts`

- access, reliability and stops > prefers documented passages to a shorter reconstruction and keeps both paths out of private rooms
- map to walk > compares the two interdeck crossings without the private office shortcut

## `apps/web/src/lib/components/tour/TourCameraPlacement.test.ts`

- third-person combat camera > locks the walking heading onto each side of a target

## `apps/web/src/lib/components/tour/apparitionBuilder.test.ts`

- tour scene assembly > reuses materials within a scene and keeps different opacity levels separate

## `apps/web/src/lib/components/tour/scene/animation.test.ts`

- guardian animation > holds a posed guardian at its anchor before both carrying paths

## `apps/web/src/lib/components/tour/sceneGestures.test.ts`

- choosing a destination without interfering with other controls > lets a free click walk and a drag look around

## `apps/web/src/lib/earth/earth.test.ts`

- Hunter Earth > exposes an allowlist, not the editorial database

## `apps/web/src/lib/earth/ground/ground.test.ts`

- Walking and time > places timber and urban roofs above their own building footprints

## `apps/web/src/lib/earth/journey/journey.test.ts`

- Expedition data > keeps diagrams local and includes all seventeen regions
- Voyage > never offers an early departure

## `apps/web/src/lib/earth/lab/lab.test.ts`

- Local geography > keeps independent frames and inclusive tolerance

## `apps/web/src/lib/earth/market.test.ts`

- Simulated market > excludes non-city locations

## `apps/web/src/lib/earth/model.test.ts`

- Hunter Earth model audit > exposes the offshore limit and relay only after departure

## `apps/web/src/lib/earth/nature/nature.test.ts`

- Synthetic landscapes > rasterizes coastlines without political polygons or row wrap

## `apps/web/src/lib/earth/navigation.test.ts`

- Atlas instruments > uses the shorter arc across the longitude seam

## `apps/web/src/lib/earth/regional.test.ts`

- Regional reconstruction > fits the Greed Island envelope and keeps towns ashore

## `apps/web/src/lib/earth/transport.test.ts`

- Transport audit > counts unique services and honours chapter caps

## `apps/web/src/lib/earth/urban/urban.test.ts`

- Political atlas > retains the six mapped powers and five contiguous Mitene territories
- Local plans > keeps the same geometry across detail levels and repeated visits

## `apps/web/src/lib/earth/voyage.test.ts`

- Lake Mobius navigation > distinguishes the passenger chart from the west coast

## `apps/web/src/lib/fighting/accelCancel.test.ts`

- relance (special → special on hit) > stays off for derived grammars

## `apps/web/src/lib/fighting/accelHeatPresentation.test.ts`

- relance heat in the HUD > is shown only for fighters with the relance

## `apps/web/src/lib/fighting/advancedMovementTech.test.ts`

- advanced universal martial & Nen movement > launches higher and further on a Super Jump (Down then Up)
- advanced canon character movement > grants Chrollo +8% walk/dash mobility when Bandit Secret is closed

## `apps/web/src/lib/fighting/arenaTechnique.test.ts`

- forty arena applications and real cover > covers exactly the forty playable fighters and leaves preparation optional

## `apps/web/src/lib/fighting/arsenalAi.test.ts`

- the forty opponents use their own Nen arsenal > covers the exact selectable roster and makes only legal choices

## `apps/web/src/lib/fighting/arsenalAiNen.test.ts`

- AI aura techniques pay the same price and expose the same body as player commands > conceals a real attachment and pays its actual In surcharge once

## `apps/web/src/lib/fighting/attackClash.test.ts`

- same-frame Ko attack clashes > cancels both Ko at hitbox contact before either body takes damage

## `apps/web/src/lib/fighting/audio/bonolenov.test.ts`

- Bonolenov body instrument > unwraps once through simulation, sounds ordinary combat on both sides, and keeps holes exposed at rest

## `apps/web/src/lib/fighting/audio/events.test.ts`

- combat sound coverage > carries the authored move id into an impact cue

## `apps/web/src/lib/fighting/audio/matchVoiceLines.test.ts`

- ship announcements > announces the start once, then a tied final round

## `apps/web/src/lib/fighting/audio/melody.test.ts`

- continuous flute audio > waits for preparation, sustains both performers, and silences an interrupted performance

## `apps/web/src/lib/fighting/audio/mixer.test.ts`

- sustained combat noise > starts shared noise layers at independent positions in the buffer

## `apps/web/src/lib/fighting/audio/optionalAudio.test.ts`

- optional audio features > restricts music selections to the shipped catalogue and supports auto and off

## `apps/web/src/lib/fighting/audio/soundCaptions.test.ts`

- combat sound captions > only exposes resource alerts for the selected viewer

## `apps/web/src/lib/fighting/audio/tacticalEvents.test.ts`

- tactical audio events > renders both actual sides of a trade exactly once, retaining the move IDs

## `apps/web/src/lib/fighting/auraColours.test.ts`

- fighter aura colours > uses the colour the manga or the anime showed

## `apps/web/src/lib/fighting/basho.test.ts`

- Basho’s written Great Hiker poem > preserves a bookmarked copy’s composition and requires its page to remain available

## `apps/web/src/lib/fighting/bashoDolphin.test.ts`

- Great Haiku through an actual Stealth Dolphin loan > writes on the recipient’s real supplies with donor aura and no personal Emperor Time

## `apps/web/src/lib/fighting/bashoMaterialInteractions.test.ts`

- written poems preserve the actual matter and the selected effect > retains Gallery Fake provenance without cloning Nen marks or a stock identifier

## `apps/web/src/lib/fighting/bashoPanel.test.ts`

- Basho poem panel > shows editable three-line composition, the exact trigger and disclosed duel tuning

## `apps/web/src/lib/fighting/bashoRetrospective.test.ts`

- Great Hiker has the three attested effects and actual writing supplies > consumes each real sheet once, archives distinct written poems and refuses a fourth sheet

## `apps/web/src/lib/fighting/benjamin.test.ts`

- Benjamin’s canonical loadout > inherits only from dead loyal academy graduates serving in his army

## `apps/web/src/lib/fighting/benjaminMusseArchive.test.ts`

- Benjamin’s demonstrated retrospective Secret Window rewind > requires the declared historical preparation, an inherited power and actual Camilla rather than a phantom target

## `apps/web/src/lib/fighting/benjaminMusseRecording.test.ts`

- rewinding observations actually received by Benjamin > records movement and real remote words and keeps a selected past view independent of the current body

## `apps/web/src/lib/fighting/beyond.test.ts`

- Beyond: physical duel and a real prepared curse > keeps fourteen physical moves without any low-health super or dangling cancel

## `apps/web/src/lib/fighting/bill.test.ts`

- Bill’s physical combat and support-only Erigeron > keeps his ten ordinary physical moves and a single non-offensive support ability

## `apps/web/src/lib/fighting/biohazardDevices.test.ts`

- Biohazard preserves the actual touched device and its original function > requires supplied physical devices and spends aura without conjuring an inventory

## `apps/web/src/lib/fighting/biohazardScene.test.ts`

- physical Biohazard presentation > draws the object changing shape, then the flying pigeon and latched metal cuffs

## `apps/web/src/lib/fighting/biscuitBody.test.ts`

- Biscuit’s two bodies fight with two plans > keeps the compact choreography until she voluntarily reveals her natural body

## `apps/web/src/lib/fighting/blackVoice.test.ts`

- Black Voice original phone and two physical antennas > does not conjure replacement gear from a page or ordinary needles

## `apps/web/src/lib/fighting/blackVoiceAutopilot.test.ts`

- Black Voice self-manipulation and its physical consequences > implants one original antenna in the actual self and activates through its paired phone

## `apps/web/src/lib/fighting/blackVoiceIntegration.test.ts`

- Black Voice at command, replay and death boundaries > uses P2 local body references without transferring private phone information

## `apps/web/src/lib/fighting/blackVoiceSelfReplay.test.ts`

- self-manipulation is a simulated mission in full replays > replays the actual pin, phone, aura budget, autonomous kicks and aftermath without rewriting HP

## `apps/web/src/lib/fighting/blackWhaleCanon.test.ts`

- 6 canonical Black Whale upgrades: Camilla, Kurapika, Melody, Benjamin, Tserriednich, Voconte > Camilla Cat’s Name follows an attributed death without inventing a Zetsu condition

## `apps/web/src/lib/fighting/blinkyTargeting.test.ts`

- Blinky · sacrificing what was stored > swallows exactly one named object per suction and leaves the rest in flight

## `apps/web/src/lib/fighting/bloodyMaryReserve.test.ts`

- Bloody Mary draws on a material reserve > takes deployed blood out of the reserve

## `apps/web/src/lib/fighting/bodyMemory.test.ts`

- body memory > weakens a repeatedly struck limb, but ignores guarded blows and non-limb zones

## `apps/web/src/lib/fighting/bonolenov.test.ts`

- Bonolenov — prepared Battle Cantabile pieces > requires a conjured spear before the Prologue thrust

## `apps/web/src/lib/fighting/bonolenovCombat.test.ts`

- Bonolenov reference combat > starts the same dance on every activation and freezes it when simulation counters freeze

## `apps/web/src/lib/fighting/bungeeNetwork.test.ts`

- Hisoka’s independent Bungee Gum attachments > preserves existing link identifiers through an unrelated simultaneous exchange
- physical linked cards and recalls > requires preparation before throwing and keeps the same object through recall and rethrow
- network privacy and deterministic replay > keeps a real card visible under In without transmitting its hidden attachment metadata
- borrowed Bungee Gum > keeps Dolphin locked while its paid scenery anchor remains and refuses a second creation

## `apps/web/src/lib/fighting/canonCombatRules.test.ts`

- character-specific canon combat boundaries > covers every fighter in the expanded 30-character implementation plan exactly once

## `apps/web/src/lib/fighting/career/career.test.ts`

- persistent local Clash career > starts empty, bounds text and sanitizes names without interpreting markup
- career observes actual referee states > never grants career progress while playing a recorded match

## `apps/web/src/lib/fighting/career/morale.test.ts`

- career morale between matches > carries apprehension after a severe loss and resolve after a clear win

## `apps/web/src/lib/fighting/career/opponentKnowledge.test.ts`

- persistent opponent knowledge > keeps only observed facts and raises confidence across distinct matches

## `apps/web/src/lib/fighting/career/rematchVow.test.ts`

- career rematch vows > activates only against the pledged opponent and punishes a retreat

## `apps/web/src/lib/fighting/career/tournament.test.ts`

- local tournament organizer > rejects invalid entrants and results, and never mutates the previous bracket

## `apps/web/src/lib/fighting/causalObjectLedger.test.ts`

- causal object ledger > keeps origin, motion, touch and destruction as a bounded causal history

## `apps/web/src/lib/fighting/chrollo.test.ts`

- Bandit’s Secret and Double Face > starts with a historical pair of pages and no bookmark

## `apps/web/src/lib/fighting/chrolloAnimation.test.ts`

- Chrollo animations follow executable effects > accents page handling for 18 simulation frames, without a camera inset

## `apps/web/src/lib/fighting/chrolloCombat.test.ts`

- Chrollo — Zoldyck reference combat > varies physical counters and kicks instead of turning pages at empty range

## `apps/web/src/lib/fighting/chrolloCopiedArsenal.test.ts`

- one loaded Dolphin Hatsu > can retract its existing rubber without starting a second attachment
- applications of an acquired Hatsu remain separate from other Hatsu of its owner > executes Texture Surprise as a surface disguise, without a Bungee Gum attachment

## `apps/web/src/lib/fighting/chrolloDeck.test.ts`

- Chrollo 4+1 prepared deck and ergonomic selection > initializes with 4 prepared pages from canonical presets and an empty 5th stolen slot
- Chrollo open-book right hand cost, Double Face and Gyo intel > blocks Throw and weakens hand Heavy while open, then restores both hands on 2S Double Face

## `apps/web/src/lib/fighting/chrolloEffects.test.ts`

- Chrollo live presentation owns its transient resources > moves the actual book leaf, restores it after the accent, and survives a rig rebuild

## `apps/web/src/lib/fighting/chrolloHistorical.test.ts`

- retrospective stolen pages execute their own material rules > creates inert copies with both hands, without copying living properties or powers

## `apps/web/src/lib/fighting/chrolloLiveBook.test.ts`

- P2 book effect ownership > reads the enemy marks and the caster phone, rather than the other camp

## `apps/web/src/lib/fighting/cinematicCatalogue.test.ts`

- forty-fighter cinematic coverage > covers the exact selectable roster with unique audit ids and physical lenses

## `apps/web/src/lib/fighting/cinematicInteractions.test.ts`

- confirmed cinematic interactions > observes Sun and Moon detonating when the second mark resolves inside the same engine tick

## `apps/web/src/lib/fighting/cinematicLongFilm.test.ts`

- long 1080p camera presentation > covers forty continuous duels with longer shots and a strictly advancing presentation cursor

## `apps/web/src/lib/fighting/clashLearning.test.ts`

- foundation lessons complement the ten Nen lessons > keeps fifteen unique, bilingual practical exercises
- short Nen challenges measure real counterplay > observes interruption on individual simulation frames inside a slower render batch
- five-encounter Arcade progression > requires match victory before advancing and resets the next encounter’s body and conditions

## `apps/web/src/lib/fighting/clashReplayAdvanced.test.ts`

- bounded replay snapshots and panel deltas > keeps a valid prefix when the capture reaches its byte limit

## `apps/web/src/lib/fighting/cluck.test.ts`

- Cluck — bird control retained by Steal Chain > recognizes bird control separately from martial attacks and Little Eye

## `apps/web/src/lib/fighting/combatBaseline.test.ts`

- six-fighter fixed starting situations > starts the approach trial clear of both interactive crates

## `apps/web/src/lib/fighting/combatCameraPhrase.test.ts`

- short ranked camera impulses > gives light hits less camera travel than heavy hits and never stacks them

## `apps/web/src/lib/fighting/combatControls8Button.test.ts`

- 8-button combat layout and chords > maps gamepad A+B to Throw, LB+X to a projectile, B+X to Finisher, LB+A+B to Burst, Y to Kameo, LT to Burst, RT to Context
- compressed directional Nen and automatic Shu > uses Aura + Guard + Up/Forward/Down for defensive Ko while keeping Neutral and Back as Ken
- unified Context button priority > resolves wounds > sound threat > arena > call

## `apps/web/src/lib/fighting/combatFundamentals.test.ts`

- confirmed cancels, pressure and reproducible punishment > allows the personal first light-to-heavy pressure link while excluding Hatsu on guard
- downed bodies and juggle ceilings > rejects ordinary strikes and projectiles against a downed body

## `apps/web/src/lib/fighting/combatGrammar.test.ts`

- complete 2D combat grammar > knocks down, wakes up invulnerable, and accepts a reversal buffer

## `apps/web/src/lib/fighting/combatIdentity.test.ts`

- combat identity graph > separates body, mind, Nen and Hatsu ownership for execution adapters

## `apps/web/src/lib/fighting/commandQualification.test.ts`

- command qualification from six-fighter replay states > keeps the original archive and v20 input packets intact
- held inputs and neutral gating > retains the logical key across a binding change, then clears lost-focus input
- draw observation stays outside the simulation > does not record render metadata unless a probe is enabled

## `apps/web/src/lib/fighting/commandReadability.test.ts`

- own-command refusal explanations use the actual execution result > reports missing real equipment without paying aura or starting the Hatsu
- private feedback and perceptible commitments > shows a visible sleeping body without exposing its private hearing state through a disabled button

## `apps/web/src/lib/fighting/controlScheme.test.ts`

- numpad notation and quarter-circle forward > reads directions relative to facing
- classic and simplified schemes > defaults to simplified and keeps the authored commands

## `apps/web/src/lib/fighting/cookie.test.ts`

- Cookie is an executable treatment, separate from Biscuit’s body > summons the masseuse without attacking or changing the body

## `apps/web/src/lib/fighting/copiedInventory.test.ts`

- conjured tools retain their actual material provenance after pickup > keeps a thrown copied needle’s origin after it leaves the collected stock

## `apps/web/src/lib/fighting/copiedMatterClocks.test.ts`

- material lifetime survives paused combat and maintained effects > does not make a copied projectile permanent by storing it in Culdcept

## `apps/web/src/lib/fighting/counterplay.test.ts`

- counterplay uses only accessible manifestations > does not reveal an aura projectile concealed by In without ocular Gyo
- ordinary responses have a readable delay and physical consequences > waits its reaction window before choosing a mobile jump
- responses honor each Hatsu’s actual counterconditions > approaches visible Phinks preparation without taking away completed rotations

## `apps/web/src/lib/fighting/defensiveMovementTech.test.ts`

- defensive & spacing movement tech > brakes a backdash late when pressing Down (Backdash Brake)
- final canon character movement tech > snaps Hanzo directly into a reverse dash upon braking a forward dash

## `apps/web/src/lib/fighting/deviceAi.test.ts`

- Biohazard AI prepares real scenario equipment > walks normally toward an untouched camera and cannot teleport, invent gear, or transform under On

## `apps/web/src/lib/fighting/deviceCombat.test.ts`

- physical devices participate in combat and authenticated replay > breaks a real recording camera and clears its touching body on the following frame

## `apps/web/src/lib/fighting/deviceIntegration.test.ts`

- physical device boundaries stay consistent with the actual bodies > keeps both hands finite and counts the open book without copying equipment

## `apps/web/src/lib/fighting/directFightControls.test.ts`

- direct Clash controls > matches physical movement on AZERTY and QWERTY and keeps P out of the Nen layer

## `apps/web/src/lib/fighting/dolphinAura.test.ts`

- Steal Chain keeps the actual stolen aura and suppresses the linked victim > prevents voluntary Nen immediately after real syringe contact, before the reserve is empty
- Dolphin spends a finite donor reserve independently from the carrier > pays the actual borrowed activation from stolen aura and restores the real body

## `apps/web/src/lib/fighting/dolphinLoan.test.ts`

- a real Stealth Dolphin recipient > injects an actual body, frees Steal Chain and keeps the lender under Emperor Time

## `apps/web/src/lib/fighting/dolphinLoanReplay.test.ts`

- Stealth Dolphin loan replay and the P2 network boundary > exports and replays real drainage, injection, borrowed use and dismissal

## `apps/web/src/lib/fighting/dolphinLoanTeam.test.ts`

- Stealth Dolphin stays attached to actual team members > lends to an actual ally at the gate, lets that ally enter, and clocks the waiting lender

## `apps/web/src/lib/fighting/dolphinPeople.test.ts`

- Stealth Dolphin lends to the real unawakened scenario recipient > uses a separate Oito body, actual syringe reach and an unused equipped Hatsu without granting fighter statistics

## `apps/web/src/lib/fighting/dolphinPeopleMatter.test.ts`

- the unawakened recipient remains a real person rather than an inert prop > copies her physical likeness without life, aura nodes, an equipped loan or a new controllable person

## `apps/web/src/lib/fighting/dolphinPeopleReplay.test.ts`

- the actual non-user loan across P2, replay and private presentation > mirrors the lender, original donor and recipient control separately without turning Oito into a fighter

## `apps/web/src/lib/fighting/dolphinReturn.test.ts`

- returning the original Hatsu independently of Dolphin dismissal > returns the real donor’s Hatsu as its application ends, leaving the equipped device and ET running
- Steal Chain remembers the actual technique before its hit interrupts the victim > steals an executing Texture Surprise and keeps the resulting loan until the surface effect ends

## `apps/web/src/lib/fighting/dowsing.test.ts`

- Dowsing Chain screens an actual voluntary statement without becoming a truth oracle > questions face to face without Emperor Time, damage, or a forced answer

## `apps/web/src/lib/fighting/dowsingMapAi.test.ts`

- the AI uses the same physical map action as the player > locates a previously met body during a distant opening and remembers the result

## `apps/web/src/lib/fighting/dowsingMapMaterials.test.ts`

- map location obeys physical paper and its real Nen sources > cannot read or reproduce a diagram under a real Texture Surprise film

## `apps/web/src/lib/fighting/dowsingMapReplay.test.ts`

- map location crosses replay and P2 boundaries without an injected result > accepts the real scenario plan and preserves the canonical searched body in P2 prediction

## `apps/web/src/lib/fighting/dowsingMapScene.test.ts`

- the visible map pendulum and physical printed sheet > uses the same sheet anchor and dated point without replacing the paper mesh

## `apps/web/src/lib/fighting/dowsingScene.test.ts`

- the real Dowsing pendulum follows simulation and perception > swings the ring-finger tip on a knowing lie, then hides it when the live Hatsu is stopped

## `apps/web/src/lib/fighting/duelComboDepth.test.ts`

- personal execution and conditions > gives Kurapika a real recovery link that works without a declared cancel

## `apps/web/src/lib/fighting/duelComboFifth.test.ts`

- fifth expansion personal mechanics > Gel chooses two physical arm endings with different real costs and no added status

## `apps/web/src/lib/fighting/duelComboGrammar.test.ts`

- tiered cancel grammar > covers every duel profile through the universal cancel grammar

## `apps/web/src/lib/fighting/duelComboNinth.test.ts`

- ninth expansion personal mechanics > Rihan opens real observation without inventing a manifestation or completed analysis

## `apps/web/src/lib/fighting/duelComboRoster.test.ts`

- personal powers and recovery links > attaches Gum through real contact, then consumes a pre-existing tether with the finisher

## `apps/web/src/lib/fighting/duelComboSecond.test.ts`

- second expansion power conditions > preserves Machi’s real tracking marker without turning it into restraint or a free finisher

## `apps/web/src/lib/fighting/duelComboSeventh.test.ts`

- seventh expansion personal mechanics > Tserriednich chains the heavy from the advancing light under the derived grammar

## `apps/web/src/lib/fighting/duelComboTenth.test.ts`

- roster completion and returning conversion branches > Halkenburg gathers his real marked consenting cohort over eight simulated seconds without firing

## `apps/web/src/lib/fighting/duelComboThird.test.ts`

- third expansion personal mechanics > prepares Illumi’s altered face through real vulnerable time without implanting a puppet

## `apps/web/src/lib/fighting/duelReview.test.ts`

- Clash review and presentation > finds the closing six seconds even when inputs take no time

## `apps/web/src/lib/fighting/duelRules.test.ts`

- duel rules > rejects Hatsu effects with no aura or while stunned

## `apps/web/src/lib/fighting/easterEggRoster.test.ts`

- Every playable Clash fighter has a personal series > covers exactly the selectable roster with four complete, distinct entries each

## `apps/web/src/lib/fighting/easterEggs.test.ts`

- Easter Egg controls and collection > simulates scenes in Parallel Future without discovering a predicted ending

## `apps/web/src/lib/fighting/emperorPostMortemClock.test.ts`

- Emperor Time pays for living time during a post-mortem sequence > does not activate Emperor Time just because the cat is running

## `apps/web/src/lib/fighting/en/en.test.ts`

- En evidence for all forty bodies > keeps a measured minimum distinct from unknown canonical maxima and arcade ranges
- contact is distinct from visual aura inspection > senses static Zetsu bodies while In protects aura projectiles and tethers
- Phinks’s limited concentration > allows stationary presence but ends on movement, including a contact leaving the field

## `apps/web/src/lib/fighting/en/scene.test.ts`

- neutral En contact rendering > uses the selected observer without revealing an In-concealed field or a technique model

## `apps/web/src/lib/fighting/engine.test.ts`

- fighting engine > starts a duel with the selected Black Whale fighters

## `apps/web/src/lib/fighting/engineCharacterization.test.ts`

- duel engine characterization > stays deterministic for one run

## `apps/web/src/lib/fighting/exchangeBalance.test.ts`

- hitstun tuning is limited to long grounded physical combos > replays the actual escape from a long corner string with identical checkpoints

## `apps/web/src/lib/fighting/feitanCombat.test.ts`

- Feitan — the two Zazan video references > authors moving cuts and holds only the straight thrust contacts
- Feitan reference corrections > keeps normal blade pressure ahead of the generic Nen preparation projection
- Feitan physical sword presentation > keeps the left sword and right umbrella together, rebuilds, confiscates and disposes

## `apps/web/src/lib/fighting/feitanHeatLift.test.ts`

- Rising Sun heat presentation > suspends only a scored victim and settles before the sun expires

## `apps/web/src/lib/fighting/feitanIdentity.test.ts`

- Feitan visual identity > uses the horizontal-blade guard and a raised free hand at rest

## `apps/web/src/lib/fighting/feitanPain.test.ts`

- Feitan — Pain Packer and Rising Sun > refuses armour and sun without actual injuries, without spending aura

## `apps/web/src/lib/fighting/feitanPresentation.test.ts`

- Feitan manifestation animations > keeps the full-body frontal camera above the floor while Feitan bows his head

## `apps/web/src/lib/fighting/feitanScene.test.ts`

- Pain Packer presentation > attaches the outfit to the current rig and keeps the heat boundary fixed in world space

## `apps/web/src/lib/fighting/feitanToKalluto.test.ts`

- 5-fighter upgrades: Feitan, Terebellum, Shizuku, Hanzo, Kalluto > Feitan charges Pain Packer from real damage without an invented limb multiplier

## `apps/web/src/lib/fighting/feitanUmbrella.test.ts`

- Feitan’s physical umbrella feint against Zazan > needs the real weapon and free hands, spends no aura and does not attack or injure on opening

## `apps/web/src/lib/fighting/fightAdvancedLessons.test.ts`

- five advanced practical exercises use real engine outcomes > extends the curriculum while preserving the fifteen existing lesson identities

## `apps/web/src/lib/fighting/fightBodyMotion.test.ts`

- fighting rig > keeps the book strike on Chrollo’s actual right hand in both facings
- keyed moves for the whole roster > gives every move of every fighter a contact pose on its first active frame

## `apps/web/src/lib/fighting/fightBodyReadability.test.ts`

- fight body readability > bakes a reusable three-tone key and rim without mutating source geometry

## `apps/web/src/lib/fighting/fightBodySeparation.test.ts`

- material bodies cannot occupy the same space > moves the available body at the arena wall and preserves the anchored one

## `apps/web/src/lib/fighting/fightBurst.test.ts`

- defensive Burst > breaks a suffered combo, spends half the current reserve and repels without damage

## `apps/web/src/lib/fighting/fightComfortControls.test.ts`

- visual comfort is presentation only > persists validated settings and tolerates corrupt, stale or inaccessible storage
- held touch controls release and cancel predictably > keeps Hatsu held until commit and passes the held input to the attempt
- controller protection chords use the same Nen and hand rules > does not cover wounds and ears simultaneously with the same two hands

## `apps/web/src/lib/fighting/fightControls.test.ts`

- fight keyboard configuration > routes the top-row Easter Egg keys on AZERTY and QWERTY without consuming pause or Nen
- standard fighting gamepads > applies stick hysteresis so drift does not cause a dash
- configured fight input dispatch > does not emit key-up commands that were consumed by an editor or cleared on blur

## `apps/web/src/lib/fighting/fightExpressionRoster.test.ts`

- all selectable fighters have authored emotions > covers the actual roster explicitly, with forty distinct focus directions
- native expression geometry ownership > preserves world positions when grouping lips and teeth under a transformed head

## `apps/web/src/lib/fighting/fightExpressions.test.ts`

- the six fighters express combat through their existing face > gives the six fighters distinct expressions and keeps Chrollo restrained

## `apps/web/src/lib/fighting/fightFaceReadability.test.ts`

- combat face readability without extra rendering work > keeps all roster and kameo hair attached while anchoring the real chin

## `apps/web/src/lib/fighting/fightFootPose.test.ts`

- deterministic skinned fight feet > articulates the lead toe for a low heavy without moving its contact anchor

## `apps/web/src/lib/fighting/fightGameplayIdentity.test.ts`

- P19 gameplay-camera identity lock > mounts five shared canonical accents on the parts that own them

## `apps/web/src/lib/fighting/fightGraphics.test.ts`

- graphics profiles leave gameplay information intact > preserves the previous render settings for old or invalid preferences

## `apps/web/src/lib/fighting/fightHandGrip.test.ts`

- deterministic skinned fight grips > closes the lead hand for a punch without moving its public grip anchor

## `apps/web/src/lib/fighting/fightImpactPunctuation.test.ts`

- contact playback across devices > keeps ballistic trajectories identical at 30, 60 and 120 Hz and repeated timestamps

## `apps/web/src/lib/fighting/fightJointLimits.test.ts`

- fighters only move like a human body > never plays the civilian walking stride in a duel

## `apps/web/src/lib/fighting/fightJointVolumes.test.ts`

- P17 anatomy and P20 roster rollout > is fight-only, roster-wide and shares its joint geometry

## `apps/web/src/lib/fighting/fightLocomotionInertia.test.ts`

- fightLocomotionInertia > lags on walk start, brakes forward on stop, and settles back to neutral

## `apps/web/src/lib/fighting/fightMaterialResponse.test.ts`

- P18 responsive extremities and tailoring > keeps held children unscaled while sharing hand morph and hem geometry

## `apps/web/src/lib/fighting/fightMobile.test.ts`

- touch combat inputs > supports eight directions and releases to neutral while sliding

## `apps/web/src/lib/fighting/fightMotionDiagnostics.test.ts`

- golden heavy motion diagnostics > measures the planted foot, pivot, pelvis and authored fist target

## `apps/web/src/lib/fighting/fightMotionTrailScene.test.ts`

- fight motion trails > draws only the fastest attacking limbs and fades its fixed pool

## `apps/web/src/lib/fighting/fightMoves.test.ts`

- fight moves > extends the jab through windup, strike and recovery

## `apps/web/src/lib/fighting/fightNavigation.test.ts`

- Clash preparation navigation > uses one persistent runtime across every preparation and battle page

## `apps/web/src/lib/fighting/fightPausePlan.test.ts`

- pause menu action planning > keeps actions frozen until resuming, and journals them on the ordinary match tick

## `apps/web/src/lib/fighting/fightPerformanceStress.test.ts`

- performance evidence does not silently accept partial or invalid runs > retains twenty reference cases and fifteen explicit stress/profile combinations

## `apps/web/src/lib/fighting/fightPoseClock.test.ts`

- distance-driven walk cadence > keeps the same stride at 60 Hz and at 20 Hz instead of freezing the legs

## `apps/web/src/lib/fighting/fightPoseSlerp.test.ts`

- fightPoseSlerp > matches Three.js quaternion slerp on multi-axis shoulder and hip turns
- fightClavicle > lifts, protracts, and tucks overhead shoulders while retracting pulled-back arms

## `apps/web/src/lib/fighting/fightPostureBudget.test.ts`

- fight posture budget > limits the composed body and trunk without changing twist or side bend

## `apps/web/src/lib/fighting/fightPresentation.test.ts`

- fight presentation > draws forward and backward dashes as distinct authored actions

## `apps/web/src/lib/fighting/fightRenderMatrices.test.ts`

- reflection pose reuse > reflects the current complete pose and still updates the next animation frame

## `apps/web/src/lib/fighting/fightReplay.test.ts`

- deterministic full-match replays > round-trips every held gameplay input, including advanced Nen and arena actions

## `apps/web/src/lib/fighting/fightReplayHash.test.ts`

- replay hash shared subtree reuse > reuses immutable frame hashes and matches imported forecasts for every prefix

## `apps/web/src/lib/fighting/fightReplayPanels.test.ts`

- replay boundaries for panels and training > keeps the initial RNG, infinite training clock and resource setup

## `apps/web/src/lib/fighting/fightReplayReview.test.ts`

- deterministic replay review > bounds reconstruction work per render and cancels an older seek
- Nen commitments during replay takeover > keeps a copied page, missing equipment, Zetsu and exact resource values

## `apps/web/src/lib/fighting/fightResponseDiagnostics.test.ts`

- response diagnostics observe the actual command lifecycle > keeps an arrival queued until the next real simulation tick

## `apps/web/src/lib/fighting/fightRosterFinish.test.ts`

- P14 hero finish and P16 roster propagation > deepens Hisoka fitted waistcoat and mounts dark accents on animated joints

## `apps/web/src/lib/fighting/fightSecondaryMotion.test.ts`

- fightSecondaryMotion > absorbs landing impact on head, wrists and shoulders, then settles to neutral

## `apps/web/src/lib/fighting/fightSetupDraft.test.ts`

- Clash setup restoration > restores the selected matchup, mode, format and stage after a refresh

## `apps/web/src/lib/fighting/fightStagingScene.test.ts`

- P15 fight staging > adds one bounded lane pool and two identity halos

## `apps/web/src/lib/fighting/fightStancesRoster.test.ts`

- idle stances > gives every playable fighter a stance

## `apps/web/src/lib/fighting/fightStyles.test.ts`

- character fighting styles > gives every fighter an authored and visible identity

## `apps/web/src/lib/fighting/fightWitnesses.test.ts`

- witness-driven security alerts > records visible aggression and weighs concordant credible witnesses

## `apps/web/src/lib/fighting/fighterFacing.test.ts`

- fighter facing presentation > faces right with a positive near-profile angle

## `apps/web/src/lib/fighting/fighterMovement.test.ts`

- render interpolation > draws a fighter between its last two simulated positions
- AI cadence > decides every 16 to 24 simulated frames

## `apps/web/src/lib/fighting/fighterMovementBible.test.ts`

- fighterMovementBible > covers every roster fighter with bounded presentation multipliers

## `apps/web/src/lib/fighting/fighterTrackingSilhouette.test.ts`

- optional fighter tracking silhouettes > keeps an absorbed actor visible as a translucent marker without changing the engine snapshot

## `apps/web/src/lib/fighting/finalFiveUpgrades.test.ts`

- Final 5 fighter upgrades: Saiyu, Padaille, Theta, Longhi, Beyond > 1. Saiyu Mizaru blocks sight/Gyo, Kikazaru mutes Melody & audio, Iwazaru blocks Seiyaku

## `apps/web/src/lib/fighting/fineControlEffects.test.ts`

- fine-control material rendering > anchors Machi’s real link to the posed hand and uses the selected viewer’s actual Gyo

## `apps/web/src/lib/fighting/fiveFightersUpgrade.test.ts`

- 5-fighter upgrades: Bill, Lynch, Mizaistom, Rihan, Gel > does not turn Bill Erigeron into a personal aura-recovery buff

## `apps/web/src/lib/fighting/formats.test.ts`

- 2D fight formats > keeps Tour judging separate from health-based duels

## `apps/web/src/lib/fighting/fourCombatControl.test.ts`

- four-plus encounters: physical identity, autonomy and post-mortem orders > implants a removable conditioning needle through a real skull hit, without making Needle People

## `apps/web/src/lib/fighting/fourCombatEvidence.test.ts`

- four-plus encounters: evidence, guardian and group arrow > removes a real dead body and restores that same body through Blinky’s last-object command

## `apps/web/src/lib/fighting/fourCombatFuture.test.ts`

- four-plus encounters: sustained Zetsu illusion application > charges only with available Nen outside Zetsu and caps the duel reserve

## `apps/web/src/lib/fighting/fourCombatMachi.test.ts`

- Machi’s manually operated armed bodies, ch. 97 > suspends the same actual body, draws its physical strings and fires its own finite ammunition

## `apps/web/src/lib/fighting/fourCombatWeapons.test.ts`

- four-plus encounters: physical equipment and emission > throws Leorio’s single real knife only at release, without a duplicate melee hit

## `apps/web/src/lib/fighting/fourFightersUpgrade.test.ts`

- Leorio — Émission médicale & Sonar > does not invent a medical sonar that reveals In or doubles Body Memory stacks
- Musse — Secret Window upgrades > tracks the body without cancelling In or predicting Ko, and hides from the target without Gyo
- Furykov — Combo Master canonical limits > does not reveal aura, pierce Texture Surprise, build buffs, resist categories, or auto-counter
- Basho — Great Haiker 5-7-5 rhythm and 3 directional themes > rewards perfect 5-7-5 taps with Masterpiece buffs and lets opponent extinguish burn via Context

## `apps/web/src/lib/fighting/frameDataTable.test.ts`

- generated frame data table > is up to date with the movesets (run `pnpm fighting:frames`)

## `apps/web/src/lib/fighting/franklin.test.ts`

- Franklin’s Double Machine Gun > fires ten travelling Nen bullets from alternating hands for U, without duplicate emissions

## `apps/web/src/lib/fighting/franklinEffects.test.ts`

- Franklin type 1 effects follow his actual fingertips > aligns Franklin’s actual Nen bullets with flight and caches their geometry separately from other projectiles

## `apps/web/src/lib/fighting/furykov.test.ts`

- Furykov — Combo Master alert > opens a usable console without an activation hit, lunge or buff

## `apps/web/src/lib/fighting/futureParticipants.test.ts`

- the fixed illusion field captures actual bodies present at activation > does not capture a person outside at activation who enters later

## `apps/web/src/lib/fighting/futurePerception.test.ts`

- being deceived by Laplace Demon in arcade > keeps live movement and new attacks instead of replaying the inputs held at activation

## `apps/web/src/lib/fighting/galleryIntegration.test.ts`

- Gallery Fake command and simulation boundaries > maps P2’s local body reference back to the canonical original and keeps the resulting reading private

## `apps/web/src/lib/fighting/gallerySense.test.ts`

- Gallery Fake locates real copies from contact with the actual original > does not restore a severed head by making a second copy of the headless puppet

## `apps/web/src/lib/fighting/gamepadDiagnostics.test.ts`

- local Xbox hardware diagnostics > shows analog trigger travel without guessing a digital press

## `apps/web/src/lib/fighting/gel.test.ts`

- Gel’s confirmed snake arm > retains four extended arm strikes, with no invented finisher or defensive ability

## `apps/web/src/lib/fighting/ghostwriterInk.test.ts`

- a copied ink supply never becomes permanent ink through automatic writing > removes the copied ink at 24 hours during hitstop while keeping the original handwritten identity

## `apps/web/src/lib/fighting/ghostwriterMaterials.test.ts`

- the month, genuine personal data, portrait and writing support remain real conditions > rejects false personal data even when the apparent and physical ink repeat it

## `apps/web/src/lib/fighting/ghostwriterReplay.test.ts`

- the actual physical fortune survives the recorded command boundary > accepts the authored monthly scenario and existing typed action, never a client-written forecast

## `apps/web/src/lib/fighting/ghostwriterScene.test.ts`

- the known ghostwriter and all written quatrains are visible through the real renderer > uses the normal copied-Hatsu input and reuses the archive creature on its actual writing hand

## `apps/web/src/lib/fighting/groundedLinkLoops.test.ts`

- Feitan jab loop > lets the guard return before the jab after a forward light, instead of looping forever
- corner pushback > hands the refused grounded pushback to the attacker instead of pinning the combo at the wall

## `apps/web/src/lib/fighting/gumObjectAnchorBorrowing.test.ts`

- object gum keeps the actual Hatsu’s provenance and material lifetime > requires an active Bungee Gum page and stops when that page is left without a bookmark

## `apps/web/src/lib/fighting/gumObjectAnchorReplay.test.ts`

- object attachments through real AI and replay commands > keeps both actual owners and shared physical supports through P2 commands, walking, reeling and replay

## `apps/web/src/lib/fighting/gumObjectAnchors.test.ts`

- Hisoka’s simultaneous physical object attachments > requires actual contact, then walks and jumps to another support without discarding the first strand

## `apps/web/src/lib/fighting/gumProsthesesReplay.test.ts`

- physical injury premises and prosthesis commands across the real network and replay boundary > preserves the chosen side without providing a Hatsu or a ready-made prosthesis

## `apps/web/src/lib/fighting/gumProsthesisFigure.test.ts`

- rubber replacements and their real surface disguise on the articulated model > shows the actual damaged parts without erasing the rest of the rig

## `apps/web/src/lib/fighting/gumResuscitationCommands.test.ts`

- the post-mortem prelude blocks actual combat inputs without cleansing the other body > blocks contextual scenery actions, direct attacks, moves, throws and arsenal commands

## `apps/web/src/lib/fighting/gumResuscitationIntegration.test.ts`

- cardiopulmonary Bungee Gum through the actual application boundaries > lets the AI give a prior order without inventing a death certificate

## `apps/web/src/lib/fighting/gumSurfaceReplay.test.ts`

- the facial injury premise and actual reconstruction commands cross P2 and replay boundaries > validates the explicit setup and keeps canonical support IDs in P2 prediction

## `apps/web/src/lib/fighting/halkenburgCollective.test.ts`

- Halkenburg’s collective weapon > counts only real, marked, consenting, awake partisans near the archer

## `apps/web/src/lib/fighting/halkenburgSoulChains.test.ts`

- Halkenburg transfers through a connected chain of actual bodies > moves into a third body already involved in a transfer without copying any mind or healing

## `apps/web/src/lib/fighting/halkenburgSoulIntegration.test.ts`

- Halkenburg’s selectable mind mode in the complete duel > keeps both prepared bodies physically vulnerable and resolves a real low strike on the sleeping one

## `apps/web/src/lib/fighting/halkenburgSoulTeams.test.ts`

- Halkenburg’s material minds in three-member team sets > keeps an untouched Camilla’s actual Cat’s Name revival in the stock count despite an earlier transfer chain

## `apps/web/src/lib/fighting/halkenburgSouls.test.ts`

- Halkenburg exchanges the chosen consciousness with the real pierced body > includes Halkenburg and each real ready supporter in the random pool

## `apps/web/src/lib/fighting/hanzoCombat.test.ts`

- Hanzo — Hunter Exam hand-to-hand combat > holds each authored hand or leg contact throughout its actual active frames

## `apps/web/src/lib/fighting/hanzoSpeech.test.ts`

- Hanzo’s speaking double has its own position without moving the sleeping body > replays the actual Talk input and camera recording without a state patch

## `apps/web/src/lib/fighting/hatsuRegistry.test.ts`

- fighter Hatsu registry > lets Chain Jail force only a Phantom Troupe target into Zetsu

## `apps/web/src/lib/fighting/hatsuRegistryLater.test.ts`

- fighter Hatsu registry > lets an aimed, prepared Blinky swallow named objects but never Nen constructs

## `apps/web/src/lib/fighting/heavensDeathMatch/chrolloPlan/canonicalRun.test.ts`

- the canonical plan, played to the final explosion > reaches the final explosion in the scripted order

## `apps/web/src/lib/fighting/heavensDeathMatch/chrolloPlan/chrolloPlan.test.ts`

- Chrollo’s book in the hand > reaches Gallery Fake open with Sun and Moon under the bookmark, one gesture at a time
- the hierarchical plan > reads its phase from the scenario frontier

## `apps/web/src/lib/fighting/heavensDeathMatch/crowd/crowd.test.ts`

- simulated crowd > seats the same real people on every visit

## `apps/web/src/lib/fighting/heavensDeathMatch/fightBridge.test.ts`

- the death match inside the duel > converts the lane to the hall and back
- the historical setup > reads replayed options and rejects malformed ones

## `apps/web/src/lib/fighting/heavensDeathMatch/heavensDeathMatch.test.ts`

- death-match rules > has no points, TKO, rounds or clock, and stays out of the free picker
- death-match scenario > replays every canonical beat deterministically
- death-match checkpoints and gallery > round-trips a save and rejects a damaged one
- Hisoka’s knowledge > hides Chrollo’s secrets from the Hisoka player until he deduces them

## `apps/web/src/lib/fighting/heavensDeathMatch/puppets/puppets.test.ts`

- the puppet pipeline > copies a touched person only while Gallery Fake is active

## `apps/web/src/lib/fighting/heavensDeathMatch/stands/stands.test.ts`

- playable stands > walks on the ring, the pit, the rows and the aisle stairs

## `apps/web/src/lib/fighting/hinrigh.test.ts`

- Hinrigh’s physical Biohazard objects > starts with two real pairs; activation transforms one without a damaging attack or stat buff

## `apps/web/src/lib/fighting/hinrighKit.test.ts`

- Hinrigh packs a real inventory before the fight > keeps the default carried kit when nothing was packed

## `apps/web/src/lib/fighting/hisoka.test.ts`

- Hisoka’s distinct elastic techniques > loads the complete Hatsu registry

## `apps/web/src/lib/fighting/hisokaArsenal.test.ts`

- Hisoka’s physical defensive applications > covers open wounds without restoring health or removing the wounds

## `apps/web/src/lib/fighting/hisokaCombat.test.ts`

- Hisoka reference combat > mixes cards, sweeping kicks and a contact attachment instead of always opening with Gum

## `apps/web/src/lib/fighting/hisokaEffects.test.ts`

- Hisoka accents follow the live scene > mounts the elastic on the posed hand and chest, freezes with simulation time, and leaves no phantom strand

## `apps/web/src/lib/fighting/hisokaHeart.test.ts`

- Hisoka’s gum order around the heart, in an ordinary duel > reaches the heart order through the arsenal rather than the gum network family

## `apps/web/src/lib/fighting/historicalMaterialGestures.test.ts`

- historical material gestures use actual hands and physical bodies > can copy a moved original already held in the left hand when the right hand is free

## `apps/web/src/lib/fighting/illumi.test.ts`

- Illumi — skull needle, orders and physical disguise > never applies control or aura drain through a generic Hatsu carrier hook
- Illumi conditions and borrowed needles > can commit exactly forty aura and still implant the charged needle

## `apps/web/src/lib/fighting/illumiCorpseBorrowing.test.ts`

- corpse control through one finite Dolphin use > uses only donor aura, stays busy during actual implantation and control, and dismisses without deleting the pins

## `apps/web/src/lib/fighting/illumiCorpseBoundary.test.ts`

- corpse controls retain their actual body through PvP and replacement > keeps canonical pin IDs and the same book source when P2 predicts the real application

## `apps/web/src/lib/fighting/illumiCorpseMetal.test.ts`

- corpse needles remain actual finite material through extraction and copies > moves a retrieved assembly from the floor into the next corpse without multiplying it

## `apps/web/src/lib/fighting/illumiCorpseOrigin.test.ts`

- corpse control owns actual embedded metal and its original Nen source > enforces an existing Judgment clause before paying or inserting metal

## `apps/web/src/lib/fighting/illumiCorpseScene.test.ts`

- physical corpse needles stay on the actual shared head > keeps one articulated body, leaves metal visible after Nen ends, then removes that same assembly

## `apps/web/src/lib/fighting/illumiDisguiseBorrowing.test.ts`

- the selected disguise uses its actual acquisition and actual body > executes an unpinned copy without conjuring needles and ends it on closing its page

## `apps/web/src/lib/fighting/illumiDisguiseFigure.test.ts`

- the body keeps its own eyes, hair, clothes, joints and abilities under Illumi’s face alteration > uses Hisoka’s facial shell and marks while preserving the owner’s actual eyes and combat body

## `apps/web/src/lib/fighting/illumiDisguisePins.test.ts`

- Gittarackur’s physical needle assembly is independent of its Nen appearance > does not materialize pins for the unpinned form or an interrupted preparation

## `apps/web/src/lib/fighting/illumiDisguisePinsFigure.test.ts`

- the ended disguise retains visible, recoverable material > keeps physical pins on the original face after page loss, then removes their geometry on extraction

## `apps/web/src/lib/fighting/illumiDisguiseReplay.test.ts`

- the real Illumi disguise controls in replays, AI and On > records and reproduces P2’s physical pins, removal, unpinned choice, alteration and reversion

## `apps/web/src/lib/fighting/illumiDisguiseTeam.test.ts`

- Illumi’s physical face belongs to its body through a relay > does not block a relay merely for an uncast face choice

## `apps/web/src/lib/fighting/illumiKameoMatter.test.ts`

- Illumi material and borrowed effects follow actual support bodies off stage > hits the real support body and ends its book shaping after it leaves the arena, preserving physical pins

## `apps/web/src/lib/fighting/illumiNeedleBorrowing.test.ts`

- other-body face shaping retains its actual acquisition > ends a book shaping effect on page closure without erasing metal or spending a loan

## `apps/web/src/lib/fighting/illumiNeedleFigure.test.ts`

- the face has three physical forehead pins without a Needle People marker > names the captured face application in both cast and contact shots

## `apps/web/src/lib/fighting/illumiNeedleMatter.test.ts`

- face pins retain actual matter and Gallery Fake parentage > retains detached pieces after other material of the same copy is destroyed, then expires them at their parent’s deadline

## `apps/web/src/lib/fighting/illumiNeedleReplay.test.ts`

- three forehead pins use actual commands in replays and P2 prediction > reproduces P2’s selected attack and P1’s physical removal without recording an outcome

## `apps/web/src/lib/fighting/inBungee.test.ts`

- In and Bungee Gum > conceals a charged Hisoka Hatsu at an added aura and startup cost

## `apps/web/src/lib/fighting/islandDuel.test.ts`

- the Shiso duel > only returns to the local island or the configured island origin

## `apps/web/src/lib/fighting/judgmentClauses.test.ts`

- Judgment Chain declares immutable independent clauses before heart contact > allows a communication-only clause without imposing Zetsu or blocking voluntary Nen
- a no-contact clause follows actual initiated communications, not proximity or disguises > allows speech to Kurapika, then kills on an actual greeting received by a Troupe teammate at the gate

## `apps/web/src/lib/fighting/judgmentInquiry.test.ts`

- Judgment Chain’s demonstrated truthful-answer clause (chapter 84) > is declared before real implantation, does not impose Zetsu, and accepts a voluntary truthful answer

## `apps/web/src/lib/fighting/kalluto.test.ts`

- Kalluto paper and surveillance dolls > retains callable frame hooks

## `apps/web/src/lib/fighting/kallutoBodies.test.ts`

- Kalluto’s multiple paper receivers bind actual bodies (chapter 225) > keeps the first marked body through a real relay and adds a second distinct receiver without replacing it

## `apps/web/src/lib/fighting/kallutoListeningFragment.test.ts`

- Kalluto separates listening fragments from attack paper > commits the fragment in the selected zone, not every fixed fragment

## `apps/web/src/lib/fighting/kallutoMaterials.test.ts`

- Kalluto uses actual paper and an actual fan rather than copied supplies > gives the native user finite personal supplies, and never creates them from a stolen page

## `apps/web/src/lib/fighting/kallutoReplay.test.ts`

- physical paper receivers at P2, replay and Dolphin boundaries > imports a recording that starts after the physical kit was dropped, with all thirteen scenario resources

## `apps/web/src/lib/fighting/kallutoScatter.test.ts`

- Kalluto reuses the actual remaining confetti (chapter 226) > repeatedly concentrates the same dispersed paper without a fresh salvo, a cloned object or a new marking

## `apps/web/src/lib/fighting/kallutoScatterDolphin.test.ts`

- one stolen paper-manipulation application has its actual compound commands > keeps Dolphin engaged across dispersion and reuse of the same real paper, then returns the donor’s Hatsu on release

## `apps/web/src/lib/fighting/kameos/effects.test.ts`

- kameo catalogue (lot 4) > holds the six support kameos, one per role
- kameo support effects (lot 4) > heals and strengthens the leader with Tubeppa, paid from the kameo aura

## `apps/web/src/lib/fighting/kameos/kameos.test.ts`

- kameo state (lot 2) > attaches a full reserve body to each requested side

## `apps/web/src/lib/fighting/kameos/luzurusMotion.test.ts`

- Luzurus support choreography and facial expressions > uses the real trap-creation frame and a complete call cycle without changing replay state or geometry

## `apps/web/src/lib/fighting/kameos/marayamMotion.test.ts`

- Marayam support choreography and facial expressions > uses the real isolation frame and a complete call cycle without changing replay state or geometry

## `apps/web/src/lib/fighting/kameos/materialScene.test.ts`

- support scene material changes follow the actual body geometry > rebuilds the face when physical pins appear or end, while movement alone keeps the existing rig

## `apps/web/src/lib/fighting/kameos/morenaMotion.test.ts`

- Morena support choreography and facial expressions > uses the real Contagion frame and a complete call cycle without changing replay state or geometry

## `apps/web/src/lib/fighting/kameos/projection.test.ts`

- kameo duel projection (lot 3) > round-trips without change when nothing happens in the view

## `apps/web/src/lib/fighting/kameos/pvp.test.ts`

- kameos in private PvP (lot 8) > accepts only catalogue kameos keyed by seat

## `apps/web/src/lib/fighting/kameos/replay.test.ts`

- kameo replays (lot 8) > records a match with kameos from its very first frame

## `apps/web/src/lib/fighting/kameos/runtime.test.ts`

- kameo calls (lot 5) > reads the call direction relative to the leader facing

## `apps/web/src/lib/fighting/kameos/salesaleMotion.test.ts`

- Salé-salé support choreography and facial expressions > uses the real smoke-delivery frame and a complete call cycle without changing replay state or geometry

## `apps/web/src/lib/fighting/kameos/tubeppaMotion.test.ts`

- Tubeppa uses roster articulation and expressions in the real kameo scene > follows the complete support cycle and its real healing frame without mutating the replay

## `apps/web/src/lib/fighting/kameos/zhangLeiMotion.test.ts`

- Zhang Lei support choreography and facial expressions > uses the real coin-bonus frame and a complete call cycle without changing replay state or geometry

## `apps/web/src/lib/fighting/keyPoseTimeline.test.ts`

- key pose timeline > pins keys to the phase they belong to
- fight poses > blends and sums joints, treating a missing joint as rest

## `apps/web/src/lib/fighting/keyPosesKurapikaGoldenHeavy.test.ts`

- Kurapika golden heavy key poses > pins the authored beats to the golden review frames

## `apps/web/src/lib/fighting/keyPosesRosterWaveOne.test.ts`

- roster motion wave one grounded fundamentals > authors thirty distinct seven-key grounded timelines

## `apps/web/src/lib/fighting/keyPosesRosterWaveOneDirectional.test.ts`

- roster motion wave one directional attacks > authors thirty distinct low, advancing and retreating timelines

## `apps/web/src/lib/fighting/keyPosesRosterWaveOneFinish.test.ts`

- roster motion wave one low heavy and air attacks > completes all nine physical attacks with thirty distinct timelines

## `apps/web/src/lib/fighting/keyPosesRosterWaveThree.test.ts`

- roster motion wave three grounded fundamentals > authors thirty-three distinct seven-key timelines

## `apps/web/src/lib/fighting/keyPosesRosterWaveThreeDirectional.test.ts`

- roster motion wave three directional attacks > authors thirty-three distinct low, advancing and retreating timelines

## `apps/web/src/lib/fighting/keyPosesRosterWaveThreeFinish.test.ts`

- roster motion wave three low heavy and air attacks > completes all nine physical attacks with thirty-three distinct timelines

## `apps/web/src/lib/fighting/keyPosesRosterWaveTwo.test.ts`

- roster motion wave two grounded fundamentals > authors thirty distinct seven-key timelines

## `apps/web/src/lib/fighting/keyPosesRosterWaveTwoDirectional.test.ts`

- roster motion wave two directional attacks > authors thirty distinct low, advancing and retreating timelines

## `apps/web/src/lib/fighting/keyPosesRosterWaveTwoFinish.test.ts`

- roster motion wave two low heavy and air attacks > completes all nine physical attacks with thirty distinct timelines

## `apps/web/src/lib/fighting/kurapika.test.ts`

- Kurapika manga chains in the 2D engine > starts without Emperor Time and toggles with Aura + H for either player

## `apps/web/src/lib/fighting/kurapikaChains.test.ts`

- Kurapika shares the visitor chain models > uses closed hollow links and all five fully modelled ends in their original palette

## `apps/web/src/lib/fighting/kurapikaGoldenHeavy.test.ts`

- Kurapika golden standing heavy contract > freezes the competitive frame and target data

## `apps/web/src/lib/fighting/kurapikaGoldenHeavyCertification.test.ts`

- Kurapika golden heavy certification > covers 288 scenarios and 2,880 review draws without duplicate cases

## `apps/web/src/lib/fighting/kurapikaGoldenHeavyContact.test.ts`

- Kurapika golden heavy contact > identifies the authored rear hand in both facings

## `apps/web/src/lib/fighting/kurapikaGoldenHeavyIdentity.test.ts`

- Kurapika golden heavy identity > lags chain and lapels after contact, then settles deterministically

## `apps/web/src/lib/fighting/kurapikaGoldenHeavyImpact.test.ts`

- Kurapika golden heavy impact > concentrates the hit in a short horizontal body-blow accent

## `apps/web/src/lib/fighting/kurapikaGoldenHeavyOutcome.test.ts`

- Kurapika golden heavy outcomes > shares one contact silhouette before branching

## `apps/web/src/lib/fighting/kurapikaGoldenHeavySupport.test.ts`

- Kurapika golden heavy support > locks the lead foot and peaks the rear pivot at contact

## `apps/web/src/lib/fighting/kurapikaIdentity.test.ts`

- Kurapika speed identity > uses brief visual gaps without changing the ordinary dash state

## `apps/web/src/lib/fighting/kurapikaSpeedScene.test.ts`

- Kurapika 1999 speed scene > takes three full-body snapshots and restores the real body

## `apps/web/src/lib/fighting/leorio.test.ts`

- Leorio’s surface-transmitted punch > strikes the floor before emitting aura, without a contact hitbox or instant damage
- Leorio’s attested techniques > lists only one Hatsu, generic physical blows, and no finisher

## `apps/web/src/lib/fighting/littleEye.test.ts`

- Little Eye uses actual emitted capture and the animal’s senses > travels before capture, can miss an escaping animal, and never damages or stuns a human

## `apps/web/src/lib/fighting/littleEyeExposure.test.ts`

- Little Eye: the ball must reach a real animal, and Sayird stays exposed > lets real cover between Sayird and the animal stop the aura ball

## `apps/web/src/lib/fighting/longhi.test.ts`

- Longhi’s voluntary Moonlight Act > offers disclosed terms without a hitbox, damage, movement, aura charge or signature on hit

## `apps/web/src/lib/fighting/longhiPanel.test.ts`

- Moonlight Act consent panel > discloses the terms before Chrollo offers a copied Moonlight Act

## `apps/web/src/lib/fighting/luini.test.ts`

- Luini — anchor, departure and unrestricted return > anchors from inside the sealed room without moving or creating any offensive/defensive effect
- Luini — copies keep the complete passage and personal prerequisites > Skill Hunter must make its own anchor and visits; closing the page dismisses the anchor

## `apps/web/src/lib/fighting/lynchPanel.test.ts`

- private Body and Soul panel > offers supported questions to human interrogators without letting P1 command the AI

## `apps/web/src/lib/fighting/machi.test.ts`

- Machi real thread uses > sutures only the wounded caster after preparation, without an offensive hitbox

## `apps/web/src/lib/fighting/machiPresentation.test.ts`

- Machi thread presentation uses actual engine links > renders a thread to the attached target, hides it after release and disposes its resources

## `apps/web/src/lib/fighting/machiReattachmentReplay.test.ts`

- original limb surgery through the serialized command boundary > accepts the explicit injury premise and surgery command without client-supplied new flesh

## `apps/web/src/lib/fighting/machiReattachmentScene.test.ts`

- the real shared forearm moves from the floor back to the injured articulated body > keeps the elbow and hand together, then restores skin rather than Nen rubber

## `apps/web/src/lib/fighting/machiSpool.test.ts`

- Machi’s finite thread > counts every engaged strand against one physical spool

## `apps/web/src/lib/fighting/machiWound.test.ts`

- Fil court: the Seamstress Elbow opens a wound inside a combo > opens one when it continues a combo

## `apps/web/src/lib/fighting/matchupValves.test.ts`

- Anti-9-1 canonical matchup valves & Golden Rule > 1. Blinky rejects living Biohazard animals and Shu/Nen-charged bullets

## `apps/web/src/lib/fighting/melody.test.ts`

- Melody’s continuous music > stops with L, even without aura, releasing the listener immediately

## `apps/web/src/lib/fighting/melodyHearing.test.ts`

- Melody’s bodily hearing > listens passively in Zetsu, with stolen Nen and without Gyo

## `apps/web/src/lib/fighting/melodyInterrogation.test.ts`

- Melody’s chapter 68 physiological questioning > asks audibly without Nen, with no forced response or hidden truth verdict

## `apps/web/src/lib/fighting/mizaistom.test.ts`

- Mizaistom — conditional yellow card > gives a moving player time to read the warning and stop without being punished

## `apps/web/src/lib/fighting/moveFollowUpDisplay.test.ts`

- moveFollowUpDisplay > formats Feitan follow-ups with inputs, conditions and physics tags in FR and EN

## `apps/web/src/lib/fighting/moveFollowUpPhysics.test.ts`

- physical tuning of priority contextual follow-ups > applies authored guard and frame tuning overrides to priority follow-ups

## `apps/web/src/lib/fighting/moveFollowUps.test.ts`

- priority signature moves and contextual follow-ups > uses the current replay ruleset

## `apps/web/src/lib/fighting/movementTech.test.ts`

- universal martial & Nen movement techniques > brakes a forward dash cleanly after the push beat
- wakeup movement (delayed wakeup & ukemi roll) > delays wakeup once when holding down on the last knockdown frame
- canon character movement techniques > lets assassins perform a crouched low slide without down braking it
- dedicated 3D poses and defensive AI movement > returns dedicated 3D poses for Ukemi roll, Back Sway, and Low Slide

## `apps/web/src/lib/fighting/movesets.test.ts`

- wave one movesets > gives ten fighters the complete requested move structure

## `apps/web/src/lib/fighting/multiCombatApplications.test.ts`

- applications from at least three distinct combats > selects a previously encountered Bonolenov model after its real opponent has changed

## `apps/web/src/lib/fighting/musse.test.ts`

- Musse — handgun and Secret Window > keeps the two demonstrated owl applications and physical normals without an execution finisher

## `apps/web/src/lib/fighting/nenAudit.test.ts`

- current Nen reference for all forty playable fighters > covers the exact roster, explicit conditions and only existing catalogue abilities

## `apps/web/src/lib/fighting/nenCombat.test.ts`

- Nen techniques in an actual 2D duel > En detects bodies in Zetsu and accessible projectiles, while In hides aura
- Category components and Emperor Time > applies hexagon efficiencies to fists and defence, including normalized catalogue aliases

## `apps/web/src/lib/fighting/nenCombat/advanced.test.ts`

- advanced combinations from the supplied Nen excerpt > distinguishes low-output aura observation from Ren-based ocular detection of In

## `apps/web/src/lib/fighting/nenCombat/aiReads.test.ts`

- defensive Ko balance > guards its zone better than Ken without nearing invulnerability
- AI Nen reads > answers a visible strike only after the reaction delay, on the aimed zone

## `apps/web/src/lib/fighting/nenCombat/combat.test.ts`

- En, In and actual defense counterplay > reports body contours and present motion while In conceals aura reactions and pure aura traps
- in-world Gyo aura reading > draws only current inspected zones and releases all geometry when disposed

## `apps/web/src/lib/fighting/nenCombat/pad.test.ts`

- Xbox Nen chords > keeps movement on the left stick and resets every modifier on release

## `apps/web/src/lib/fighting/nenCombat/replay.test.ts`

- advanced Nen input playback > reconstructs focused Gyo, weak sight, paid defensive Ko and En from recorded inputs

## `apps/web/src/lib/fighting/nenContract.test.ts`

- shared Nen contracts > validates every shipped Moonlight and Seiyaku definition

## `apps/web/src/lib/fighting/nenInformationWar.test.ts`

- In/Gyo information war > conceals aura expenditure, Ryu and prepared conditions from an uncommitted observer

## `apps/web/src/lib/fighting/nenPillarsSeiyaku.test.ts`

- En — absolute reflex zone > grants 1f transfer, -2f startup, and full In reveal while opponent is inside En
- Ren — Malice fear stagger and blockstun pressure > inflicts 10f Fear Stagger with 180f cooldown against Zetsu at close range, and +2f blockstun vs Ten
- Black Whale firearms — Ten chip, Ken/Ko immunity, 1.5 Body Memory, and reload > deals 35% chip vs Ten, 0 chip vs Ken/Ko, 1.5 Body Memory stacks, and 24f vulnerable reload
- Seiyaku — Soft Lock and Breach Penalties > enforces Speed (no Ken -> 1f transfer / forced Zetsu), Aggression (+25% / 180f seal), and Blind (-25% cost / 36 threshold)

## `apps/web/src/lib/fighting/nenPresentation.test.ts`

- Nen perception in the rendered duel > keeps a concealed projectile hidden under En while Gyo reveals its visual form

## `apps/web/src/lib/fighting/nenPsychologyProfiles.test.ts`

- personal aura psychology profiles > covers every selectable fighter with an explicit qualitative basis

## `apps/web/src/lib/fighting/nenTransferPresentation.test.ts`

- Ryu transfer presentation > keeps the visible allocation moving monotonically after the gameplay transfer ends

## `apps/web/src/lib/fighting/nenWitnessMove.test.ts`

- Skill Hunter observes the actual newly started technique > steals Texture Surprise after seeing it without taking Bungee Gum

## `apps/web/src/lib/fighting/onAwakening.test.ts`

- On awakening presentation > starts on an accepted oath, advances on simulation frames and never restarts on a repeated render

## `apps/web/src/lib/fighting/onAwakeningScene.test.ts`

- On awakening scene lifecycle > frames the visible animated head instead of an unposed hidden LOD

## `apps/web/src/lib/fighting/onTechnique.test.ts`

- On (The Last Mission) > banks grudge from damage taken, never from aura

## `apps/web/src/lib/fighting/opponentHabits.test.ts`

- bounded AI knowledge and adaptation > records a visible action once rather than once per render or hitstop

## `apps/web/src/lib/fighting/padaille.test.ts`

- Padaille — three chosen right-hand tools > uses distinct hammer, drill and axe timing/range, without changing unrelated strikes

## `apps/web/src/lib/fighting/padailleEscape.test.ts`

- Padaille’s shown handcuff applications > pays for the drill transformation and slips a real cuff after an interruptible preparation

## `apps/web/src/lib/fighting/painPackerRig.test.ts`

- reference Pain Packer outfit > shares its actual hood, grille, coat and gloves across the visit and Fighting

## `apps/web/src/lib/fighting/paperDocumentCopy.test.ts`

- Gallery Fake copies actual paper with actual hands and a finite life > reproduces the visible surface as an inert facsimile without copying Texture Surprise or uncovering ink

## `apps/web/src/lib/fighting/paperDocumentIntegration.test.ts`

- document contact, sight, AI and posed physical presentation > delivers a silent visual message through Judgment’s actual recipient rule

## `apps/web/src/lib/fighting/paperDocumentReplay.test.ts`

- semantic paper commands in PvP and recorded fights > replays the actual sheet, private text preparation, cast, reading and removal

## `apps/web/src/lib/fighting/paperDocuments.test.ts`

- actual document material and physical handling > provides only explicitly prepared notes, with no fortune or personal information

## `apps/web/src/lib/fighting/paperTexture.test.ts`

- Texture Surprise on existing paper > changes visible writing after the real cast while preserving the original ink and body disguise

## `apps/web/src/lib/fighting/paperTextureBorrowing.test.ts`

- a paper disguise retains its actual copied or borrowed source > spends only donor aura, maintains the loan and finishes without deleting the real paper

## `apps/web/src/lib/fighting/parallelFuture.test.ts`

- Laplace Devil in the real 2D engine > enters Zetsu with closed eyes, without attacking, guarding or granting an evade

## `apps/web/src/lib/fighting/parallelFutureCamera.test.ts`

- Laplace Demon prediction inset > shows the real prince escaping Rising Sun while the predicted image is knocked out

## `apps/web/src/lib/fighting/perception/analystCue.test.ts`

- activeAnalystCue > returns null when no Level 2 perception source is active

## `apps/web/src/lib/fighting/perception/hudLayout.test.ts`

- opaqueHudSides > keeps every side readable in omniscient mode or spectator view

## `apps/web/src/lib/fighting/perception/hudMode.test.ts`

- resolveFightHudMode > defaults to tactical in versus-ai combat

## `apps/web/src/lib/fighting/perception/livingPortraitPose.test.ts`

- livingPortraitPose > produces distinct calm, strained, and critical facial poses for expressive fighters

## `apps/web/src/lib/fighting/perception/opponentDossierText.test.ts`

- opponentDossierText > formats aura brackets and observed conditions in FR and EN

## `apps/web/src/lib/fighting/perception/opponentHudView.test.ts`

- opponentHudView > starts opaque at level 0 in tactical mode

## `apps/web/src/lib/fighting/perception/opponentIntel.test.ts`

- opponentIntel > starts empty on a fresh fight state

## `apps/web/src/lib/fighting/perception/stateProjection.test.ts`

- fight state projections > uses the same boundary for a fighter, a spectator and a simulation

## `apps/web/src/lib/fighting/perception/tacticalCallout.test.ts`

- resolveImpactCallout > preserves numeric damage and points in omniscient mode

## `apps/web/src/lib/fighting/phinks.test.ts`

- Phinks — right-arm rotations, then one Ripper Cyclotron punch > starts a vulnerable wind-up without a hitbox, movement, charge or immediate aura payment

## `apps/web/src/lib/fighting/physicalCombatProfiles.test.ts`

- Hatsu-inspired physical combat profiles > changes the actual pace, dashes and jump arcs on the same controls

## `apps/web/src/lib/fighting/pipelineAndSensoryHud.test.ts`

- Deterministic 4-layer transfer pipeline & zero-text Sensory HUD > 1. 4-layer nenTransferFrames: 1f reflex transcends normal fatigue but still suffers Gel venom & Jupiter stun

## `apps/web/src/lib/fighting/predator.test.ts`

- Rihan — analysis, targeted predation and the 48-hour price > never grants defence or forced Zetsu just by landing a special

## `apps/web/src/lib/fighting/predatorInteractions.test.ts`

- Predator interactions > can be destroyed by an enemy blow without sealing Nen or hitting a body

## `apps/web/src/lib/fighting/preparation.test.ts`

- Combat preparation and real scenario entities > En detects the actual prepared matter, excluding destination and objective markers
- Prepared prerequisites survive theft, copying and forecast execution identities > Skill Hunter copies Little Eye without creating an animal; an active copied page can control a supplied animal

## `apps/web/src/lib/fighting/preparationResources.test.ts`

- visible physical scenario resources survive network and replay validation > accepts the entire visible catalogue and materializes real bodies without granting Nen

## `apps/web/src/lib/fighting/presentation/intro.test.ts`

- combat entrances > waits for the first rendered scene, plays both fighters, then starts exactly once

## `apps/web/src/lib/fighting/presentation/introPerformances.test.ts`

- individual entrance direction > authors a distinct choreography and orbit for exactly the forty selectable fighters

## `apps/web/src/lib/fighting/presentation/presentation.test.ts`

- original presentation without private knowledge or Nen changes > covers precisely the forty selected fighters with distinct bilingual lines
- local earned collection > rejects locked titles and palettes; loads earned rewards without altering solo data

## `apps/web/src/lib/fighting/princeTroupeMafia.test.ts`

- 5-fighter upgrades: Halkenburg, Bonolenov, Hinrigh, Zakuro, Luini > Halkenburg arrow pierces Ken/Ko without a temporary body-swap substitute

## `apps/web/src/lib/fighting/priorityMaterials.test.ts`

- material applications preserve their conditions > shortens a real strand, weakens it after detachment and releases the held body

## `apps/web/src/lib/fighting/projectileDefence.test.ts`

- projectile collision anticipation > prioritises a farther fast shot over a nearer slow one by time to collision
- trajectory-based ordinary defences > crouches under high shots rather than jumping into their path

## `apps/web/src/lib/fighting/projectileResources.test.ts`

- projectile rendering resources stay bounded over long matches > reuses one immutable geometry across thousands of successive bullets

## `apps/web/src/lib/fighting/projectiles.test.ts`

- ranged attacks > gives a stone to fighters without a canonical projectile

## `apps/web/src/lib/fighting/pvp/acknowledgement.test.ts`

- received and applied input acknowledgements > acknowledges complete packets only after their commands leave the authoritative queue
- received and applied input acknowledgements > player
- received and applied input acknowledgements > player

## `apps/web/src/lib/fighting/pvp/client.test.ts`

- private Clash client synchronization > stops on an invalid player invitation instead of trying to authenticate the spectator

## `apps/web/src/lib/fighting/pvp/inputPipeline.test.ts`

- bounded cumulative input uploads > sends a cancel and guard while the first command is still awaiting its HTTP receipt

## `apps/web/src/lib/fighting/pvp/predictionRoster.test.ts`

- prediction across the complete playable roster > uses exactly the forty playable identities
- prediction across the complete playable roster > player
- prediction across the complete playable roster > player

## `apps/web/src/lib/fighting/pvp/reconciliationSafety.test.ts`

- private reconciliation preserves temporal, post-mortem and conditional Nen states > resimulation cannot publish resource, result, sound or camera events

## `apps/web/src/lib/fighting/pvp/response.test.ts`

- stream reconciliation and bounded input traffic > clears old uploads on a round change even when the intermission views were missed

## `apps/web/src/lib/fighting/pvp/rollback/frameInput.test.ts`

- PvP frame input (rollback lot L1) > resolves place 1 before place 2 within a frame

## `apps/web/src/lib/fighting/pvp/rollback/socketClient.test.ts`

- rollback command buffer > keeps each press once and in order through a full prediction window

## `apps/web/src/lib/fighting/pvp/rollback/timeSync.test.ts`

- rollback time sync (lot L3) > measures the round trip with a smoothed average

## `apps/web/src/lib/fighting/pvp/serverMatch.test.ts`

- server-side Clash command execution > limits named battle actions to Bonolenov’s actual panel commands
- seat-specific Nen information > preserves spoken text while remapping owners and public verdicts for P2

## `apps/web/src/lib/fighting/pvp/snapshotStream.test.ts`

- private view streaming lifecycle > replaces a silent stream without retaining its reader or repeating an accepted event

## `apps/web/src/lib/fighting/pvp/spectator.test.ts`

- read-only public spectator feed > removes private facts from both seats, hidden In and all future branches

## `apps/web/src/lib/fighting/qwen/qwen.test.ts`

- perceived Qwen observations > does not expose enemy aura, In, inputs, buffered commands or hidden effects
- bounded tactics and legal execution > rejects invented moves, arbitrary Nen and extra state-writing fields
- nonblocking tactical scheduler > keeps one inference in flight, then alternates seats and applies a validated reply

## `apps/web/src/lib/fighting/qwen/rayxie.test.ts`

- player versus Rayxie > requests only the opponent and keeps it moving while inference is pending

## `apps/web/src/lib/fighting/qwen/roster.test.ts`

- Qwen covers the selected roster > contains exactly 40 real selectable fighters, with no guessed identifiers

## `apps/web/src/lib/fighting/qwen/runtimeUtilities.test.ts`

- Qwen panel execution through the match runtime > records sequential native panel actions from both seats and replays both changes

## `apps/web/src/lib/fighting/readingLimit.test.ts`

- combat reading limit > keeps early lessons and Arcade encounters while withholding late techniques

## `apps/web/src/lib/fighting/referenceExchange.test.ts`

- momentum and hitstop > preserves a nonzero outgoing tangent, and the exact contact endpoint

## `apps/web/src/lib/fighting/referenceLocomotion.test.ts`

- reference character locomotion > gives every reference fighter a complete authored three-beat dash

## `apps/web/src/lib/fighting/replayCoach.test.ts`

- verified replay diagnostics and concrete rehearsal > measures the same visible response from the second player’s perspective
- diagnostics preserve the viewer’s Nen perception > does not reveal an attack with In, an unseen body or a hidden book page

## `apps/web/src/lib/fighting/replayDirector.test.ts`

- replay director > keeps the original frame and centers a close-up

## `apps/web/src/lib/fighting/retrospectiveIntegration.test.ts`

- retrospective utility admission, clocks and network boundaries > requires entering criteria before dialing, consumes a limited allowance, and reports proximity privately without disclosing coordinates

## `apps/web/src/lib/fighting/retrospectiveScenarioReplay.test.ts`

- complete retrospective scenarios export and import their real resources > replays writing, a physical charm, weak spirits, transformation and the camera under all ten preparation resources

## `apps/web/src/lib/fighting/rivalryRules.test.ts`

- canonical rivalry rules > prepares Chrollo’s five Heavens Arena pages only against Hisoka

## `apps/web/src/lib/fighting/roster.test.ts`

- fighting roster models > uses catalogued identities and declared likenesses when available

## `apps/web/src/lib/fighting/rosterFuture.test.ts`

- roster calls remain deterministic across Parallel Future > forecasts and then replays Black Voice against the same physically implanted body

## `apps/web/src/lib/fighting/rosterGuests.test.ts`

- roster bodies operate in the real combat world > draws a deterministic physical puppet and consumes one of two antennae

## `apps/web/src/lib/fighting/rosterGuestsProjection.test.ts`

- roster body projections > kills a guest without killing, recording or deciding for its leader

## `apps/web/src/lib/fighting/rosterInteractions.test.ts`

- Saiyu Iwazaru x Context call > blocks the Context button from emitting call when speech is sealed by Iwazaru
- Longhi Moonlight Act PvP dilemma (no-ken-surge) > grants +30 immediate aura to both signatories on signing and punishes Ken with Zetsu
- No-duel-Hatsu Nen engine specialists > does not invent reduced Ren drain or superior Ko power for Beyond

## `apps/web/src/lib/fighting/rosterMotionScorecard.test.ts`

- roster motion scorecard > ranks all forty fighters and all 360 physical moves with bounded scores

## `apps/web/src/lib/fighting/rosterQuality.test.ts`

- roster quality parity > covers forty fighters, their core routes and the expanded duel lessons
- sustained technique presentation > freezes writing at the simulated counter, and retains the anatomical pen hand in both directions

## `apps/web/src/lib/fighting/rosterSelection.test.ts`

- fighting roster selection > places every playable fighter in exactly one labelled group

## `apps/web/src/lib/fighting/sayird.test.ts`

- Sayird and Little Eye outside the 2D duel > describes control, sight, hearing and real small targets in both languages

## `apps/web/src/lib/fighting/secondFiveCombatMotion.test.ts`

- second five Hatsu combat styles > draws distinct ground and jump poses through the standard motion path

## `apps/web/src/lib/fighting/secretWindowBodies.test.ts`

- Secret Window follows actual bodies and private recipients > keeps the original marked body when an opponent relays, including the owl model

## `apps/web/src/lib/fighting/secretWindowJournal.test.ts`

- Secret Window · private journal of relayed facts > needs an actual touch before anything is journaled

## `apps/web/src/lib/fighting/secretWindowListening.test.ts`

- Secret Window shoulder-owl eavesdropping > keeps the marked-body voice distinct from ambient eavesdropping

## `apps/web/src/lib/fighting/secretWindowReplay.test.ts`

- Secret Window P2 and replay boundaries > replays the P2 shoulder application, actual remote words and a voluntary stop

## `apps/web/src/lib/fighting/shizuku.test.ts`

- Blinky: named matter, last object and exposed wounds > waits for startup and has no utility damage hitbox

## `apps/web/src/lib/fighting/signatureCombos.test.ts`

- Élastique meurtrier > lands the execution with a single full aura bar and consumes the link
- accélération > cancels a confirmed hit into a dash in the listed direction
- combo capture > seizes a stunned or downed body only when it ends an accélération
- Hisoka combo prices and tension élastique > discounts recall, rebound and execution only while the opponent is held in the combo

## `apps/web/src/lib/fighting/signatureCombosArmory.test.ts`

- Feu de suppression > lands every bullet of every volley in one combo
- Fil court > opens the wound, binds, rebinds with the Troupe Bind and ends on the final tension

## `apps/web/src/lib/fighting/signatureCombosBiscuitPhinks.test.ts`

- Retour à la vraie forme > reveals True Form during the capture and keeps it for the round
- Dix tours, un poing > keeps winding through the back dash, the low dodge and the cross-up jump

## `apps/web/src/lib/fighting/signatureCombosBookArmy.test.ts`

- Double page > prepares Sun and the bookmark before the combo, never during it
- Commandement absolu > plays the card captured in preparation, never a bullet of its own burst
- grounded pin > limits only the push of a combo route on a body lying on the ground

## `apps/web/src/lib/fighting/signatureCombosHunters.test.ts`

- Lot 1B signature combos — canonical conditions (17–20) > Hinrigh: transforms real handcuffs and spends one finite knife at conclusion

## `apps/web/src/lib/fighting/signatureCombosLot2.test.ts`

- Lot 2 signature combos — canonical conditions (21–30) > Rihan: completes 5-facet Predator analysis on live manifestation and launches Predator

## `apps/web/src/lib/fighting/signatureCombosLot3.test.ts`

- Lot 3 signature combos & 40/40 roster coverage (31–40) > gives all 40 fighters a distinct sequence of three new attacks and an Academy lesson

## `apps/web/src/lib/fighting/signatureCombosSecond.test.ts`

- Douleur en vitesse — Feitan > packs exactly the riposte actually taken, and the sun burns in proportion

## `apps/web/src/lib/fighting/signatureCombosSenses.test.ts`

- Les trois interdits > lands each monkey on its own, seals three senses and forces no Zetsu
- Leçon de tir > keeps Theta to her real handgun and close combat

## `apps/web/src/lib/fighting/signatureCombosTroupeZoldyck.test.ts`

- Lot 1A signature combos — canonical conditions (13–16) > Illumi: implants the special skull needle and switches its order to approach

## `apps/web/src/lib/fighting/singleCombatArsenal.test.ts`

- single-encounter arsenal: observed applications > listens without remote touch, damage, images, a second owl or free reactivation

## `apps/web/src/lib/fighting/singleCombatPanels.test.ts`

- Secret Window private feed panel > renders the audio-only mode and escaped, reviewable speech in both languages

## `apps/web/src/lib/fighting/sixthFiveMeleeWeapons.test.ts`

- sixth wave melee weapons > registers the arm as Gel’s melee Hatsu while its added reach follows Nen access

## `apps/web/src/lib/fighting/skillHunterAcquisition.test.ts`

- Skill Hunter executes all four canonical acquisition conditions > cannot steal from observation and an ordinary contact alone

## `apps/web/src/lib/fighting/solo/solo.test.ts`

- solo story routes use actual Nen and physical outcomes > plays the complete reading route and saves its original ending and local title
- solo modes preserve ordinary fighters and round rules > carries real remaining health and aura through the ordinary survival boundary
- local solo persistence, command isolation and scheduling > checkpoints entry, preserves cleared encounters and restarts only the in-progress encounter

## `apps/web/src/lib/fighting/stageBackground.test.ts`

- stage background Easter Eggs > keeps declared likenesses and original graphic sources available for all stages

## `apps/web/src/lib/fighting/stagePost.test.ts`

- scene-only multisample antialiasing > keeps scene MSAA and HDR, resolves before post, and preserves the output chain

## `apps/web/src/lib/fighting/stageStaticCut.test.ts`

- static room clipping prepass > removes only whole triangles already discarded by the intersection shader

## `apps/web/src/lib/fighting/stageTransition.test.ts`

- destructible Clash stage walls > sends a wall-splat KO into a real neighbouring room and places both bodies there

## `apps/web/src/lib/fighting/stages.test.ts`

- fight stages > offers the original hold, Heavens Arena and rooms of the visit

## `apps/web/src/lib/fighting/strikingLegs.test.ts`

- upright fighters strike from a lunge > leaves every other fighter on its own stance

## `apps/web/src/lib/fighting/sunMoonMarkPoint.test.ts`

- Sun and Moon detonate only when the actual indelible signs meet > does not confuse touching unmarked faces with touching signs

## `apps/web/src/lib/fighting/sweetHomeAlly.test.ts`

- Terebellum · manual transfer circuit around an ally > lets the kameo take the strike when the right hand is not on it

## `apps/web/src/lib/fighting/teamMatch.test.ts`

- local three-fighter teams > requires three distinct known characters on each side

## `apps/web/src/lib/fighting/teams/teams.test.ts`

- team relay owns its world commitments > refuses Hisoka’s paid anchor until it is actually released, without refunding its cost
- successive team bodies share physical terrain without inheriting Nen > preserves a real destroyed crate through a real round victory and retains the survivor’s resources
- fixed-step team commands retain their actual body > drops a strike queued for a leader after the preceding relay changes bodies
- ordered team drafts save no combat powers or resources > reorders the actual next starters and persists only the local selection

## `apps/web/src/lib/fighting/techniqueAuraColours.test.ts`

- technique aura colours > gives each of Kurapika’s chains the aura the anime showed

## `apps/web/src/lib/fighting/techniqueContracts.test.ts`

- canonical technique contracts > keeps canon separate from competitive tuning

## `apps/web/src/lib/fighting/terebellum.test.ts`

- Sweet Home damage transfer > does not grant an avoidance charge on activation

## `apps/web/src/lib/fighting/textureSurpriseMask.test.ts`

- Texture Surprise POV mask and mindgame mechanics > costs 12 aura with 12f startup, 0/s normal upkeep, and -1/s when masking Body Memory

## `apps/web/src/lib/fighting/theta.test.ts`

- Theta’s real handgun and unknown Hatsu > exposes physical pistol shots and removes the invented Nen finisher

## `apps/web/src/lib/fighting/threeCombatCounter.test.ts`

- Hinrigh turns the opponent’s real axe arm back > lets the AI use the same conditional counter and records its actual order

## `apps/web/src/lib/fighting/threeCombatHinrigh.test.ts`

- Hinrigh: three-encounter applications > exhausts real knives at release and restores only the next round’s equipment

## `apps/web/src/lib/fighting/threeCombatKalluto.test.ts`

- Kalluto: chapter 226 applications > fans real confetti along three distinct paths for one paid preparation

## `apps/web/src/lib/fighting/throwCinematic.test.ts`

- confirmed throw cinematic > lets a KO victim complete the authored lift instead of overriding it with a generic fall

## `apps/web/src/lib/fighting/throws/cameraAnchors.test.ts`

- the lens fits real cinematic equipment > includes the whole staff even when the actor’s root is unnamed

## `apps/web/src/lib/fighting/throws/eighthBatch.test.ts`

- the final five pairs preserve corrected physics and native ability conditions > Sayird borrows a real controlled animal without inventing or moving it

## `apps/web/src/lib/fighting/throws/fifthBatch.test.ts`

- fifth batch: conditioned abilities and personality stay faithful to real resources > keeps Melody’s opening close-up on her actual instrument beside a taller opponent

## `apps/web/src/lib/fighting/throws/performances.test.ts`

- forty individual pairs of authored throw performances > covers the entire playable roster with both authored variants

## `apps/web/src/lib/fighting/throws/physics.test.ts`

- throw weight, pivot and support > continues moving through an intermediate lift key instead of stopping at each pose

## `apps/web/src/lib/fighting/throws/seventhBatch.test.ts`

- seventh batch on the corrected cinematic physics > Furykov witnesses a console opened by a real action, privately, without creating a new alert

## `apps/web/src/lib/fighting/throws/witnesses.test.ts`

- the throw film witnesses real conditional manifestations > borrows a real diverging forecast, never a preparation or a detached vision

## `apps/web/src/lib/fighting/training.test.ts`

- frame-based input and command history > records P1 and P2 holds and their exact duration at 60 Hz
- dummy recording playback > keeps input-only tracks and trailing holds until the recorded end, then releases
- lab resource aids retain Hatsu conditions > editing Feitan HP does not manufacture the injuries needed for Pain Packer

## `apps/web/src/lib/fighting/trainingGuard.test.ts`

- training guard trials > takes the first hit, then guards even after a dropped combo has reset its counter

## `apps/web/src/lib/fighting/trainingMeasurement.test.ts`

- actual contact recovery measurement > measures a real travelling projectile after its owner has recovered

## `apps/web/src/lib/fighting/troupeIllumiBiscuit.test.ts`

- 5-fighter upgrades: Machi, Phinks, Franklin, Illumi, Biscuit > Machi sutures wounds without erasing strain; In-tripwire cuts runners; tracking thread pulls

## `apps/web/src/lib/fighting/tsk17.test.ts`

- TSK-17 biological weapon (Benjamin vs Camilla) > releases TSK-17 via the Context button, poisoning both fighters and accelerating in Zetsu (x1.45)

## `apps/web/src/lib/fighting/twoCombatCamilla.test.ts`

- Camilla’s shown counter and the unresolved chapter 416 threat > spends a finite physical round only on release, including misses, without aura or an automatic reload

## `apps/web/src/lib/fighting/twoCombatLuini.test.ts`

- Luini’s two encounter applications > does not select an exit using an opponent position the AI cannot currently perceive

## `apps/web/src/lib/fighting/twoCombatZakuro.test.ts`

- Zakuro’s two encounters: scouting and stopping his own bleeding > uses an existing injury without another self-inflicted cut, then seals flow on recall without healing

## `apps/web/src/lib/fighting/victory/beyondCurse.test.ts`

- Beyond post-mortem cinematic selection > prioritizes the carrier death branch only for princes, for either match side

## `apps/web/src/lib/fighting/victory/playback.test.ts`

- victory selection > uses all real opponents and every stage for either winning side, including mirrors
- victory playback > ends the Phinks presentation at eight seconds

## `apps/web/src/lib/fighting/victory/premiumCinematic.test.ts`

- premium cinematic foundation > provides anticipation, contact hold and a deterministic recovery

## `apps/web/src/lib/fighting/victory/rendererContacts.test.ts`

- live victory renderer > extracts only blood while alive, then cleans the corpse and returns the last ordinary object

## `apps/web/src/lib/fighting/voconte.test.ts`

- Voconte — Door, actual directional passage > connects existing frames after a vulnerable startup, without teleporting or attacking

## `apps/web/src/lib/fighting/voconteDoorSites.test.ts`

- Voconte — Door frames chosen before the round > keeps the historic 30/70 pair when nothing is chosen
- Voconte — projectiles physically crossing a frame > carries a thrown object across, keeping speed and heading, skipping the world between
- Voconte — door picks on the wire > round-trips a pick through the private match setup

## `apps/web/src/lib/fighting/zakuro.test.ts`

- Zakuro’s physical Bloody Mary > lets the AI finish a finite infusion without walking away or receiving health

## `apps/web/src/lib/fighting/zakuroPanel.test.ts`

- Bloody Mary material and capture panel > discloses the wound, own blood, finite bags, physical travel and duel resistance before commands

## `apps/web/src/lib/games/badges.test.ts`

- game achievement catalogue > respects chapter boundaries for the case and negotiation, including timed goals

## `apps/web/src/lib/games/platform.test.ts`

- Club seasons > starts on UTC Monday and changes games across the year boundary
- Cloud saves > keeps secrets, private invitations and unknown keys out of a save

## `apps/web/src/lib/guide/tools.test.ts`

- public tools > indexes each tool exactly once and keeps the demo under games

## `apps/web/src/lib/hunt/arena.test.ts`

- the arena > is the eight rooms of Tserriednich’s apartment

## `apps/web/src/lib/hunt/arenaBridge.test.ts`

- Hunt → Arena handoff > carries the live duel reservoirs and a safe return route

## `apps/web/src/lib/hunt/audio.test.ts`

- hunt audio controls > clamps volume and keeps mute explicit

## `apps/web/src/lib/hunt/aura.test.ts`

- the reservoir > starts full and undivided
- placed aura lowers the ceiling — invariant I2 > takes committed aura out of the body
- getting placed aura back > returns it to the body at once when it is recovered

## `apps/web/src/lib/hunt/balanceAudit.test.ts`

- V3 balance release gate > accepts a measured cell inside every threshold

## `apps/web/src/lib/hunt/balanceMatrix.test.ts`

- balance matrix > crosses every terrain, hatsu, hunter and seed

## `apps/web/src/lib/hunt/campaign.test.ts`

- persistent Hunt campaign > records attempts, mastery, best wins and consequences

## `apps/web/src/lib/hunt/contracts/contracts.test.ts`

- Hunt V3 contracts > publishes only valid bilingual contracts

## `apps/web/src/lib/hunt/contracts/progress.test.ts`

- contract objectives > combines survival and misdirection without completing early

## `apps/web/src/lib/hunt/contracts/share.test.ts`

- contract editor and sharing > round-trips a valid edited contract

## `apps/web/src/lib/hunt/contracts/transition.test.ts`

- continuous contract transitions > walks the declared terrain sequence

## `apps/web/src/lib/hunt/debriefAnalysis.test.ts`

- run explanation > calls out preparation, information and misdirection

## `apps/web/src/lib/hunt/duel/controllerRyu.test.ts`

- shared Ryu controller adapter > keeps both the selected guard zone and its forward share

## `apps/web/src/lib/hunt/duel/gyo.test.ts`

- Gyo against In > cannot read an aura distribution with the naked eye
- In against the naked eye > lets anyone read a guard nobody is hiding

## `apps/web/src/lib/hunt/duel/inherit.test.ts`

- the gauges the hunt leaves — T4.2 > opens the duel with the reservoirs the hunt ended on, not with a fixed hundred
- an entrave waiting in the room — T4.1 > finds the ones set in the contact room and no others
- the hold running down > counts towards zero and stops there
- what the junction leaves on the floor > leaves an entrave outside the radius in the room

## `apps/web/src/lib/hunt/duel/recover.test.ts`

- backing into your own traps — T4.3 > finds one set in the room the duel is being fought in

## `apps/web/src/lib/hunt/duel/reducer.test.ts`

- the continuous principles > charge Gyo, In and Ken at their own rates
- gathering a Ko > takes twenty, once Ryu is pushed forward
- breaking away — T3.7 > takes three unread seconds of Zetsu
- a finished duel > stops answering actions

## `apps/web/src/lib/hunt/duel/resolve.test.ts`

- what a guard covers > covers a second zone when the aura is held back
- a Ko that is thrown > lands on a zone the other one is not covering
- a hunter who has been held — the junction, as the duel sees it > cannot answer anything, so the blow lands wherever it is aimed
- exhaustion — invariant I3 > ends the duel when a reservoir reaches zero, with no blow struck
- no statistics anywhere — invariant I1 > has no field on a duelist that could be a quantity of harm

## `apps/web/src/lib/hunt/environment.test.ts`

- Hunt V3 environment > makes blackout visual rather than omniscient and reverb louder

## `apps/web/src/lib/hunt/feedback.test.ts`

- nothing to report > is quiet by default
- signals that ring rather than fire > go on being felt long enough to be read
- footsteps > carry across the room you share, and get quieter with distance
- what the player is told about their own traps > passes both signals through while they are still ringing

## `apps/web/src/lib/hunt/ghost.test.ts`

- replay ghost > interpolates the recorded body without simulating hidden state

## `apps/web/src/lib/hunt/hatsu.test.ts`

- Hunt hatsu adapters > takes its identity from the authoritative ability module

## `apps/web/src/lib/hunt/hatsuIntel.test.ts`

- unknown Hatsu identification > does not narrow hypotheses from weak testimony

## `apps/web/src/lib/hunt/hatsuPresentation.test.ts`

- Hunt Hatsu presentation through TourScene > projects live Bungee Gum placements as native gum traps

## `apps/web/src/lib/hunt/hunter/belief.test.ts`

- what the hunter believes > believes nothing to begin with
- going cold > ages while nothing new comes in
- rooms already searched > drops the belief and remembers the room was empty
- invariant I5, as a property of the type > has no way in for a position that is not a percept

## `apps/web/src/lib/hunt/hunter/duel.test.ts`

- an intact hunter — invariant I4 > is not beaten by a player swinging at him from the first second
- a hunter the hunt has already emptied > is beaten by the same player doing the same thing
- winning without ever attacking — invariant I3 > is possible against a hunter the hunt left short, by holding Ken
- breaking contact > can slip away in Zetsu when the hunter was not already watching with Gyo
- the hunter’s own economy > stops looking when he cannot afford to

## `apps/web/src/lib/hunt/hunter/inspect.test.ts`

- the odds of spotting one > are best underfoot and nil across the room
- an inspection > costs five when there is something in the room to look at

## `apps/web/src/lib/hunt/hunter/profiles.test.ts`

- hunter profiles > make aggression faster but more expensive than caution

## `apps/web/src/lib/hunt/hunter/strategy.test.ts`

- strategic hunter planner > contains the map by sealing only an exit it can see

## `apps/web/src/lib/hunt/lifecycle.test.ts`

- hunt lifecycle resilience > caps debt after a suspended tab

## `apps/web/src/lib/hunt/loop.test.ts`

- the loop > advances its own clock and nothing else’s
- regeneration > gives aura back at a standstill only
- what the hunter is allowed to know — invariant I5 > never identifies a player in Zetsu, however often he sweeps
- the hunter’s reservoir — T4.4 > falls as he looks, and the journal says what it went on
- misdirection > records a false trail when a searched clue is cleared
- the junction > opens the duel on contact, with the reservoirs the hunt left
- strategic exit sealing > does not sever the only route through a tree-shaped apartment
- the endings > stops at ten minutes

## `apps/web/src/lib/hunt/metrics.test.ts`

- hunt run metrics > measures decisions instead of frames

## `apps/web/src/lib/hunt/navmesh.test.ts`

- the navigation graph > has a node per room and an edge per doorway
- shortest path > walks the rooms in between

## `apps/web/src/lib/hunt/nen/advanced.test.ts`

- advanced Nen for Hunt V3 > makes Ren a continuous claim on the single aura pool

## `apps/web/src/lib/hunt/nen/en.test.ts`

- a sweep of En > costs fifteen and finds what is inside the radius
- Zetsu against a sweep > is found as a physical intrusion without exposing an aura signature

## `apps/web/src/lib/hunt/nen/entrave.test.ts`

- walking into an entrave > springs one at the walker’s feet
- being held > spends the aura and holds for six seconds

## `apps/web/src/lib/hunt/nen/placed.test.ts`

- the ledger of placed aura > moves aura out of the body when it is laid
- the accounting invariant > holds through every sequence of laying, firing and recovering
- what the hunter has spotted > marks only the ids given, and leaves the aura where it is

## `apps/web/src/lib/hunt/outcome.test.ts`

- how a game ends > is still being played when nothing has happened
- elimination without contact — T4.4 > needs both: a hunter with nothing left, held by an entrave
- reading an outcome > treats contact as the one ending that is not an ending

## `apps/web/src/lib/hunt/replay.test.ts`

- Hunt V3 replay > records typed commands and round-trips a share payload

## `apps/web/src/lib/hunt/royalCrossing.test.ts`

- Tubeppa’s royal patrol > guards the exit until the player reaches the back of the kitchen with a clear way out

## `apps/web/src/lib/hunt/session.test.ts`

- hunt page sessions > uses different reproducible seeds for successive attempts

## `apps/web/src/lib/hunt/sighting.test.ts`

- what he looks like he is doing > walks his round by default
- the aura he is visibly holding — the tell T4.4 turns on > is up while there is anything left in him
- the figure handed to the scene > stands where he stands, with his feet on the floor of the room
- what it deliberately does not do > says nothing about what he believes

## `apps/web/src/lib/hunt/social.test.ts`

- reactive Hunt factions > turns a witnessed Nen manifestation into a sourced report and alert

## `apps/web/src/lib/hunt/state.test.ts`

- the game state > starts full, in Ten, with nothing laid down
- distinct Hatsu loadouts > opens Parallel Future only from Zetsu and records intended space
- the player’s own En > costs fifteen and is written down
- Ten and Zetsu > toggles, and both directions are on the journal
- laying and taking back > lays an entrave for twenty-five out of the body
- advanced Nen actions > charges Shu from the same pool and toggles Ren
- purity > never mutates the state it was given

## `apps/web/src/lib/hunt/telemetry.test.ts`

- the journal > extracts each actor room trajectory without frame noise
- the ceiling on it > holds a whole game and then stops rather than dropping the opening

## `apps/web/src/lib/hunt/traces.test.ts`

- persistent Hunt traces > ages signatures according to their nature

## `apps/web/src/lib/hunt/tutorial.test.ts`

- the playable Hunt initiation > advances from movement through principles by observing actual actions

## `apps/web/src/lib/hunt/veil.test.ts`

- turning a world bearing into a relative one > puts a cue dead ahead when the player is facing it
- the fade > is full at the moment it rings and nothing once it has run out
- what the hunt shows > shows nothing but the standing state when nothing has happened
- what the duel shows > shows each principle exactly while it is held
- the layer is a second reading and not the only one > says nothing the state does not already say

## `apps/web/src/lib/i18n/hatsu.test.ts`

- localising a hatsu > translates the prose

## `apps/web/src/lib/i18n/publicText.test.ts`

- public text localization > keeps the Shanha checkpoint as a noun and the standalone action as a verb

## `apps/web/src/lib/i18n/publicTextPreprocess.test.ts`

- public text rendering boundary > localizes visible text and accessible labels while preserving paths and styles

## `apps/web/src/lib/i18n/tour/arabic.test.ts`

- Arabic walk > runs the same scene without claiming unrelated language routes

## `apps/web/src/lib/i18n/translation-regression.test.ts`

- translation regressions > localizes strategy scenarios and their dynamic objectives in French

## `apps/web/src/lib/importantObjects.test.ts`

- important object tracking > catalogues TSK-17 and the Seed Urn

## `apps/web/src/lib/infiltration/actors/memory.test.ts`

- actor memory > tracks repeated exposure without duplicating observations

## `apps/web/src/lib/infiltration/alerts.test.ts`

- alert state machine > requires reports rather than an isolated percentage

## `apps/web/src/lib/infiltration/arenaBridge.test.ts`

- Infiltration → Arena handoff > opens only when an identified infiltrator has completed the operation

## `apps/web/src/lib/infiltration/balance.test.ts`

- infiltration balance telemetry > distinguishes a ghost run from an exposed run

## `apps/web/src/lib/infiltration/campaign.test.ts`

- persistent campaign consequences > persists knowledge and compromised covers without duplicates

## `apps/web/src/lib/infiltration/debrief.test.ts`

- causal debrief > keeps material success, information and cover independent

## `apps/web/src/lib/infiltration/environment.test.ts`

- shared infiltration environment > shortens sight in dim rooms without defeating geometry

## `apps/web/src/lib/infiltration/expandedHatsu.test.ts`

- Black Whale infiltration Hatsu > exposes only the thirteen supported onboard abilities

## `apps/web/src/lib/infiltration/factions.test.ts`

- faction-scoped infiltration knowledge > shares a steward report with ship security but not unrelated Hunters

## `apps/web/src/lib/infiltration/hatsuConsequences.test.ts`

- playable Hatsu consequences > keeps Body and Soul exposure after the pressure gauges are recomputed

## `apps/web/src/lib/infiltration/hatsuSpatial.test.ts`

- spatial Hatsu consequences > makes Little Eye observable and signal-bound

## `apps/web/src/lib/infiltration/missions/interactions.test.ts`

- mission interactions > gains trust with the default Hatsu and extracts only once both people reach the exit

## `apps/web/src/lib/infiltration/missions/missions.test.ts`

- infiltration V2 missions > defines six valid missions with three variants each

## `apps/web/src/lib/infiltration/missions/reference.test.ts`

- reference infiltration mission > covers every core system and offers multiple routes

## `apps/web/src/lib/infiltration/nenContracts.test.ts`

- shared Nen contracts in infiltration > takes executable costs and conditions from ability modules when available

## `apps/web/src/lib/infiltration/nenCounter.test.ts`

- Nen counter-infiltration > lets En neutralize a scout in range without locating its user

## `apps/web/src/lib/infiltration/patrol.test.ts`

- infiltration patrol > walks to the shared doorway before entering the next room

## `apps/web/src/lib/infiltration/perception.test.ts`

- infiltration perception > does not raise the alarm on an aide seen doing nothing wrong
- cover checks > answers each witness as it expects without contradicting itself

## `apps/web/src/lib/infiltration/persistence.test.ts`

- versioned infiltration saves > round-trips the mission and camera heading

## `apps/web/src/lib/infiltration/replay.test.ts`

- deterministic replay log > preserves action order per simulation frame

## `apps/web/src/lib/infiltration/security.test.ts`

- collective security > changes concrete procedures during lockdown

## `apps/web/src/lib/infiltration/social/cover.test.ts`

- composable cover > explains permissions and contradictions independently

## `apps/web/src/lib/infiltration/social/dialogue.test.ts`

- bounded contextual NPC dialogue > offers only claims backed by the current cover

## `apps/web/src/lib/infiltration/social/discipline.test.ts`

- discretion and security response > refuses unavailable dialogue and records a scoped clearance for an accepted answer

## `apps/web/src/lib/infiltration/sound.test.ts`

- infiltration sound > makes running louder than walking

## `apps/web/src/lib/infiltration/state.test.ts`

- infiltration > requires the document before extraction

## `apps/web/src/lib/infiltration/vision.test.ts`

- infiltration vision > sees inside its oriented field

## `apps/web/src/lib/investigation/appearance.test.ts`

- investigation scene appearance > keeps the victim larger, brighter and above the floor

## `apps/web/src/lib/investigation/case.test.ts`

- investigation verdict > includes the central witnesses and declared Nen users

## `apps/web/src/lib/investigation/catalog.test.ts`

- investigation case registry > loads a localized case by stable slug

## `apps/web/src/lib/investigation/conclusion.test.ts`

- composed investigation conclusions > resolves a coherent set of independent facets

## `apps/web/src/lib/investigation/confrontation.test.ts`

- witness confrontation > deduces separate visibility rules from Loberry and Furykov

## `apps/web/src/lib/investigation/continuity.test.ts`

- linked investigation cases > keeps a linked case locked until every prerequisite is solved

## `apps/web/src/lib/investigation/definition.test.ts`

- investigation definition schema > has an explicit publication schema version

## `apps/web/src/lib/investigation/flow.test.ts`

- complete investigation flow > solves the case through observation, interrogation and confrontation

## `apps/web/src/lib/investigation/geometry.test.ts`

- room 1014 geometry > places every investigation subject on the scene plan

## `apps/web/src/lib/investigation/hatsu.test.ts`

- investigation Hatsu > uses Dowsing Chain to corroborate without granting omniscience

## `apps/web/src/lib/investigation/hatsuSystem.test.ts`

- investigation V3 systemic Hatsu > resolves effects entirely from case rules

## `apps/web/src/lib/investigation/interrogation.test.ts`

- investigation interrogations > offers opening questions immediately

## `apps/web/src/lib/investigation/interview.test.ts`

- investigation V3 interviews > rewards a stance suited to the witness

## `apps/web/src/lib/investigation/knowledge.test.ts`

- investigation V3 knowledge ledger > combines independent claims into an established proposition

## `apps/web/src/lib/investigation/logLabels.test.ts`

- notebook log labels > reads entries written in French back in the current language

## `apps/web/src/lib/investigation/notebookGraph.test.ts`

- spatial and relational investigation notebook > never exposes an undiscovered evidence node

## `apps/web/src/lib/investigation/portfolio.test.ts`

- investigation portfolio > uses an isolated save key for every case

## `apps/web/src/lib/investigation/progress.test.ts`

- investigation progress > round-trips a valid save

## `apps/web/src/lib/investigation/reasoning.test.ts`

- investigation V3 nonlinear reasoning > reports a partial conclusion and the missing proposition

## `apps/web/src/lib/investigation/replay.test.ts`

- eleven-second replay > clamps the replay to the canonical window

## `apps/web/src/lib/investigation/report.test.ts`

- final investigation report > separates established facts, deductions and testimony

## `apps/web/src/lib/investigation/silentMajorityReplayScene.test.ts`

- Silent Majority reconstruction > shows the masked doll during the diversion and four materialized snakes during the attack

## `apps/web/src/lib/investigation/v3Runtime.test.ts`

- investigation V3 runtime adapter > exposes partial progress before a hypothesis is established

## `apps/web/src/lib/investigation/validate.test.ts`

- investigation editorial validator > accepts the complete Eleven seconds definition

## `apps/web/src/lib/investigation/verdictCopy.test.ts`

- verdict copy > agrees in number in French

## `apps/web/src/lib/map/mapAssetRegistry.test.ts`

- resolveRegionLocationSlug > translates regions whose name is not a suffix of their slug

## `apps/web/src/lib/nen/NenTechniqueAnimation.test.ts`

- NenDex technique animations > builds and animates a visible manifestation for every archive entry

## `apps/web/src/lib/nen/abilityComponents.test.ts`

- the map from a componentKey to the thing that draws it > resolves all seventy declared composed views, and nothing else

## `apps/web/src/lib/nen/chapterInteractions.test.ts`

- site adaptations > one antenna suffices and each order goes to the selected control

## `apps/web/src/lib/nen/commonCast.test.ts`

- arena contracts > uses the real price and the rival identity, including the false Spider

## `apps/web/src/lib/nen/controls.test.ts`

- canonical Arena Nen controls > keeps direct, Mac-safe technique keys

## `apps/web/src/lib/nen/domTargets.test.ts`

- the DOM layer and the entity kinds the modules declare > gives every technique it handles a manifest to be checked against

## `apps/web/src/lib/nen/hatsuGate.test.ts`

- a room that only admits some techniques > lets anything through when no room has asked for one

## `apps/web/src/lib/nen/hatsuInteractions.test.ts`

- Hatsu interaction table > routes every registered kind to a handler or to the component

## `apps/web/src/lib/nen/hatsuRegistry.test.ts`

- global Hatsu interaction registry > provides an interaction for every catalogued Hatsu

## `apps/web/src/lib/nen/modeVariants.test.ts`

- Strategy > gates the interrupted attempt at chapter 364

## `apps/web/src/lib/nen/siteHatsuTargets.test.ts`

- global site Hatsu targets > keeps every character-only interaction backed by a body target

## `apps/web/src/lib/nen/targeting.test.ts`

- what a technique may be aimed at > declares one manifest for every ability the site casts

## `apps/web/src/lib/reconstruction/claimIndex.test.ts`

- reconstruction claim index > maps a temporal presence with its interval and sources

## `apps/web/src/lib/reconstruction/claims.test.ts`

- ReconstructionClaim > normalizes identifiers and deduplicates sources

## `apps/web/src/lib/reconstruction/eventSources.test.ts`

- reconstruction event sources > indexes world and presence evidence under the narrative event id

## `apps/web/src/lib/reconstruction/evidence.test.ts`

- reconstruction evidence > always anchors a scene to its chapter and deduplicates transition sources

## `apps/web/src/lib/reconstruction/film/film.test.ts`

- shared reconstruction cuts > rejects unknown observers, events and subjects without losing permitted shots
- shared playback clock > scrubs across unequal shots in edit order and pauses at the requested time
- canonical evidence and alternatives > exposes an explanation only when both events are in the reading window

## `apps/web/src/lib/reconstruction/film/itinerary.test.ts`

- hypothetical journeys > only traverses passable doors, stairs and bulkheads, including local apartment frames
- camera blocking and motion > takes corners by distance and preserves the escort interval on seeks

## `apps/web/src/lib/reconstruction/mapGroups.test.ts`

- deck groups > counts subdecks together and excludes departed presences

## `apps/web/src/lib/reconstruction/perspective.test.ts`

- reconstruction perspective projection > keeps the canonical view intact

## `apps/web/src/lib/reconstruction/perspectiveLoader.test.ts`

- observer request ownership > does not let an aborted observer replace the current projection or clear its loading state

## `apps/web/src/lib/reconstruction/presenceChanges.test.ts`

- presence changes between two moments > names arrivals, moves, the unchanged and departures

## `apps/web/src/lib/reconstruction/reconstructAt.test.ts`

- reconstruction at a narrative moment > compares world events by chapter and sequence, not an unrelated ordinal scale

## `apps/web/src/lib/reconstruction/sceneEntry.test.ts`

- living reconstruction scene entry > opens an apartment event in its main living room

## `apps/web/src/lib/reconstruction/sceneLocation.test.ts`

- catalogue scene locations > accepts a precise scene whose wording changed

## `apps/web/src/lib/reconstruction/serverProjection.test.ts`

- reconstruction server spoiler projection > filters every independently revealable record at the database boundary

## `apps/web/src/lib/reconstruction/sourceView.test.ts`

- ReconstructionSourceView > projects a manga source without inventing a missing page

## `apps/web/src/lib/reconstruction/trajectory.test.ts`

- reconstruction trajectories > draws a curved route between different decks

## `apps/web/src/lib/reconstruction/urlState.test.ts`

- reconstruction URL state > uses stable defaults for a bare URL
- reconstruction chronology > keeps an unnumbered event in its chapter instead of appending it to the timeline

## `apps/web/src/lib/reconstruction/v3/causalGraph.test.ts`

- Reconstruction V3 causal graph > marks a decision executable only when every condition holds

## `apps/web/src/lib/reconstruction/v3/comparison.test.ts`

- canon and branch comparison > reports changes on every world axis

## `apps/web/src/lib/reconstruction/v3/executor.test.ts`

- V3 scenario executor > executes movement, knowledge and real Hatsu ports in causal order

## `apps/web/src/lib/reconstruction/v3/knowledge.test.ts`

- V3 knowledge propagation > propagates a known fact and records its complete path

## `apps/web/src/lib/reconstruction/v3/replay.test.ts`

- Reconstruction V3 replay > is deterministic and round-trips through JSON

## `apps/web/src/lib/reconstruction/v3/report.test.ts`

- Reconstruction V3 explainable report > explains a causal divergence and its decisive Hatsu

## `apps/web/src/lib/reconstruction/v3/scenario.test.ts`

- Reconstruction V3 scenario > creates a versioned deterministic scenario

## `apps/web/src/lib/roster.test.ts`

- factionTagsForMembershipType > maps both royal army flavours to the guard chip
- resolveFactionTags > tags only the heirs as princes, not their camp
- beyondLineageStatusFor > reports the catalogued status when the reader is past the reveal
- hatsuNamesFor > collects every ability of one owner

## `apps/web/src/lib/seo/schema.test.ts`

- public discovery schemas > links pages to stable publisher and work authority nodes

## `apps/web/src/lib/server/ability-visibility.test.ts`

- abilityFirstVisibleChapter > prefers the chapter the catalogue declares
- loadAbilityVisibility > withholds nothing when the reader has no cap

## `apps/web/src/lib/server/arenaPvp.test.ts`

- Arena PvP transport registry > creates an invite, joins two authenticated seats and exposes one match

## `apps/web/src/lib/server/canon-editorial.test.ts`

- editorial sources and their bilingual projections > keeps the announcement and the only departure at their published chapters

## `apps/web/src/lib/server/canon-publication.test.ts`

- canon publication guard > allows development and independent service health checks before publication

## `apps/web/src/lib/server/castQuestion.test.ts`

- routerQuestion > gives the model the typed line and the topics, and nothing about the body
- createRouter > settles a phrase without the model, even when none is configured

## `apps/web/src/lib/server/character-profile.test.ts`

- buildCharacterProfile > normalises every missing list to an empty array
- maskUndatedCharacterProfile > keeps dated identity and appearances but removes unbounded narrative fields
- buildRoleHistory > merges roles and official assignments
- buildAffiliations > flattens a membership to the chapters it spans
- readFirstAppearanceChapter > reads the number out of a chapter id
- isVisibleAtSpoilerLimit > hides a character who debuts after the reader stopped

## `apps/web/src/lib/server/character-timeline.test.ts`

- buildLocationPaths > joins a location to its parents
- buildTimeline > orders entries by chapter then sequence
- buildChapterTrajectory > falls back to an explicit unknown position

## `apps/web/src/lib/server/characterAnswers.test.ts`

- Character answers > uses the restricted chapter for both the registry and direct dossier URLs

## `apps/web/src/lib/server/clash.test.ts`

- Clash discovery > exposes complete, distinct profiles in each language

## `apps/web/src/lib/server/clashConnections.test.ts`

- Clash discovery across Explore Black Whale > indexes each fighter exactly once as a game with a return path from the archive

## `apps/web/src/lib/server/clashPvp.test.ts`

- authoritative private Clash lobby > allows time to review the initial lobby and starts only while both confirmed seats are connected

## `apps/web/src/lib/server/clashPvpHttp.test.ts`

- Clash PvP HTTP boundary > keeps rollback offline while serving standard participants and spectators

## `apps/web/src/lib/server/clashPvpInputs.test.ts`

- ordered cumulative input HTTP boundary > cannot apply an in-flight round-one action after both players start round two

## `apps/web/src/lib/server/clashPvpStream.test.ts`

- authenticated snapshot stream > pushes only the authenticated perspective and never renews presence on outgoing traffic

## `apps/web/src/lib/server/clashQwen.test.ts`

- private Clash Ollama integration > keeps Clash configuration separate from the tour gateway and credentials

## `apps/web/src/lib/server/clashRollbackSocket.test.ts`

- Clash rollback relay over a real WebSocket (lot L3) > plays 600 frames between two clients that agree with the reference
- rollback wire codec > round-trips frames, commands, checksums, pings and peer notices

## `apps/web/src/lib/server/clashSeasonFile.test.ts`

- durable PvP seasons > restores identities, ratings and duplicate receipts after a server restart without persisting bearer tokens

## `apps/web/src/lib/server/clashSeasons.test.ts`

- instance PvP seasons > uses opaque credentials and exposes no token in identity or standings

## `apps/web/src/lib/server/co-presence.test.ts`

- canon co-presence > finds characters shown in the same atomic scene

## `apps/web/src/lib/server/community/creatorSeo.test.ts`

- creator search visibility > gives every author a distinct introduction and topical title in every language
- creator search visibility > uses the specific subject of the proposal instead of the broad catalogue category

## `apps/web/src/lib/server/community/identity.test.ts`

- editorial creator directory > resolves aliases only on the credited platform and after publication

## `apps/web/src/lib/server/community/profiles.test.ts`

- public creator pages > keeps distinct platforms and non-Latin handles separate

## `apps/web/src/lib/server/compare-selection.test.ts`

- resolveComparisonSelection > defaults a bare URL to the latest event and the first two characters

## `apps/web/src/lib/server/competition/broadcast.test.ts`

- tournament broadcasts > requires both competitors and invalidates a revoked URL permanently

## `apps/web/src/lib/server/competition/http.test.ts`

- competitive HTTP authentication, filtering and bounded commands > recovers the authoritative identity from its existing code without accepting a name or result

## `apps/web/src/lib/server/competition/persistence.test.ts`

- durable competitive receipts and recoverable identities > does not acknowledge a terminal result until its journal write succeeds

## `apps/web/src/lib/server/competition/queue.test.ts`

- connection and identity filters > uses single-use identity-bound server probes instead of a client ping number
- matching quality under changing latency > prefers lower latency among compatible peers arriving together

## `apps/web/src/lib/server/competition/rematch.test.ts`

- recent opponents > prefers variety without preventing a rematch, relaxing latency, or persisting forever

## `apps/web/src/lib/server/competition/service.test.ts`

- competitive queues use actual authoritative duels > matches two different identities, restores only the owner’s seat and protects the shared preset

## `apps/web/src/lib/server/event-log.test.ts`

- data/events/events.json > gives every chapter of the arc at least one curated event
- data/chapters/chapters.json > only involves characters the catalogue knows

## `apps/web/src/lib/server/httpCache.test.ts`

- what may be cached > never lets a cache mix two readers, whatever the route

## `apps/web/src/lib/server/identity-records.test.ts`

- buildBodyRecord > orders every kind of entry by chapter then sequence
- buildConsciousnessRecord > links each occupancy to the body it occupies

## `apps/web/src/lib/server/journeys.test.ts`

- Black Whale journeys > targets selectable onboard events, locations, characters and Nen abilities

## `apps/web/src/lib/server/knowledge-map.test.ts`

- visualStateFor > reads a closed interval as outdated whatever the observer held
- beliefStateFor > grades a bare belief by the confidence the archive stored

## `apps/web/src/lib/server/living-count.test.ts`

- countLiving > splits the catalogue into alive, dead and unknown with no cap

## `apps/web/src/lib/server/log.test.ts`

- log > writes one parseable JSON object per line
- describeError > names an Error and keeps its stack outside production
- errorReference > is short and effectively unique

## `apps/web/src/lib/server/mapPayload.test.ts`

- what the projection leaves alone > leaves scalars and collections it does not know alone

## `apps/web/src/lib/server/movementAtlas.test.ts`

- passenger movement atlas > only serializes permitted chapters, including fractional stops, and anonymous deck geometry
- movement map geometry > uses the ship doors and does not invent paths for missing or cross-deck connections

## `apps/web/src/lib/server/nen-registry.test.ts`

- ability module registry > registers exactly the abilities whose moduleKey is filled in

## `apps/web/src/lib/server/positionStages.test.ts`

- voyage positions by physical body > places the unidentified woman only at Unma’s call, without assigning a child

## `apps/web/src/lib/server/reading-knowledge.test.ts`

- common reading knowledge graph > only exposes observers and scenes through the cookie-capped reading chapter

## `apps/web/src/lib/server/reading.test.ts`

- parallel timeline > aligns the Nen and mafia events by chapter without declaring a causal crossing

## `apps/web/src/lib/server/reconstruction-v3.test.ts`

- Reconstruction V3 SimulationStore adapter > creates a real rule-compatible branch at the fork

## `apps/web/src/lib/server/shipMoments.test.ts`

- ship reconstruction timeline > exposes every intermediate moment once, in model order within its chapter

## `apps/web/src/lib/server/shipRoutes.test.ts`

- map travel planner > distinguishes the corridor from the room and respects its first reference
- deck details > only includes furnishings for admitted spaces and omits the source notes
- circulation on the filtered deck plan > connects the screening room to Justice via a reconstructed corridor

## `apps/web/src/lib/server/simulation-spoilers.test.ts`

- persisted simulation visibility > keeps hidden history out of the store for a capped reader but allows uncapped reads

## `apps/web/src/lib/server/siteSearch.test.ts`

- site-wide spoiler-safe search > indexes the supported content types and every public mode
- intent parsing and bounded caching > allows only search filters, never generated answers or URLs

## `apps/web/src/lib/server/spoilerWorld.test.ts`

- applySpoilerFilters > keeps only revealed characters

## `apps/web/src/lib/server/stateBody.test.ts`

- sourced body observations aboard the Black Whale > resolves every reviewed subject, reference and bilingual label

## `apps/web/src/lib/server/stateSocial.test.ts`

- social evidence on board > links all six kinds to real subjects, bilingual labels and unique event pages

## `apps/web/src/lib/server/theories/answers.test.ts`

- Citable answers > preserves chapter bounds in both the payload and fragment URLs

## `apps/web/src/lib/server/theories/arena.test.ts`

- Theory Arena > presents a short lead for each side while retaining its full argument

## `apps/web/src/lib/server/theories/atomicForecasts.test.ts`

- Individual prospective cohort > reproduces all original scores and tests from 139 theories without inheriting outcomes

## `apps/web/src/lib/server/theories/backtest.test.ts`

- Chapter prediction audit > excludes the outcome chapter and never converts an abstention to a 50

## `apps/web/src/lib/server/theories/comparisons.test.ts`

- Editorial comparisons > resolves each permanent URL to its documented pair even with conflicting query parameters
- Editorial comparisons > rejects unknown and unavailable pairs without substituting a default comparison

## `apps/web/src/lib/server/theories/connections.test.ts`

- reciprocal theory links > links all visible actors, techniques, chapters and cited events back exactly once
- reciprocal theory links > includes additional chapters and keeps editorial subjects separate from evidence

## `apps/web/src/lib/server/theories/credibility/credibility.test.ts`

- chapter-scoped credibility > classifies every dated objection and binds each central claim to its own theory

## `apps/web/src/lib/server/theories/discovery.test.ts`

- Theory discovery > paginates without dropping or repeating entries
- Theory discovery > distinguishes text matches from dossier membership

## `apps/web/src/lib/server/theories/documents.test.ts`

- public theory documents > serves a unique document for each theory in each language

## `apps/web/src/lib/server/theories/editionAnswers.test.ts`

- International citations > exposes the same twelve feeds in all languages and preserves historical limits

## `apps/web/src/lib/server/theories/editions.test.ts`

- Short theory editions > covers every revision exactly once in each language

## `apps/web/src/lib/server/theories/fans.test.ts`

- Black Whale fan import > keeps stable references for all 100 claims, including shared sources

## `apps/web/src/lib/server/theories/historical.test.ts`

- Historical standalone hypotheses > retains the original seven cases as a reproducible subset

## `apps/web/src/lib/server/theories/history.test.ts`

- theory prerequisites > propagates the lowest bound through a diamond without adding duplicate weight
- chapter replay > retains the first score and explains the change without disclosing it early

## `apps/web/src/lib/server/theories/international.test.ts`

- International video archive > indexes distinct publications with stable channel links

## `apps/web/src/lib/server/theories/mysteries.test.ts`

- Black Whale mysteries > resolves every comparison and links back from each theory
- Black Whale mysteries > hides unreleased mysteries and excludes future alternatives and chapters

## `apps/web/src/lib/server/theories/plausibility.test.ts`

- plausibility > reserves an empty score for insufficient evidence
- visible dossiers > uses the positions at the scene and withholds the later objection entirely

## `apps/web/src/lib/server/theories/prospective.test.ts`

- Chapter 420 prospective validation > starts with the original 138 locks and reproduces the P13 comparison independently

## `apps/web/src/lib/server/theories/registry.test.ts`

- fan theory registry > filters before search, count, attribution and version history

## `apps/web/src/lib/server/theories/reviewQueue.test.ts`

- Chapter review candidates > runs from a real chapter with no mutation and no duplicate theory or hypothesis

## `apps/web/src/lib/server/theories/shareCards.test.ts`

- public share assets > renders every public revision and creator in both locales
- public share assets > keeps verdicts, scores and changes out of both share formats

## `apps/web/src/lib/server/theories/sourceArguments.test.ts`

- source arguments > accepts the existing catalogue without inferring arguments from summaries

## `apps/web/src/lib/server/theories/sourceDocuments.test.ts`

- Citable Markdown > preserves the stricter reading cap across links and gates individual documents

## `apps/web/src/lib/server/theories/videoPassages.test.ts`

- YouTube passage review > distinguishes videos from individual claims and leaves missing transcripts empty

## `apps/web/src/lib/server/theoryContext.test.ts`

- theory evidence > keeps individual knowledge distinct from the reader and other actors

## `apps/web/src/lib/server/tourPositions.test.ts`

- tour reconstruction > keeps only direct evidence when the class spans 45 minutes

## `apps/web/src/lib/server/tourSearch.test.ts`

- ollamaConfig > reads private authentication and bounds the request deadline
- parseKeywords > reads the keywords and nothing else
- interpreterQuestion > confines the reply to the vocabulary
- createInterpreter > is off without a model and never asks

## `apps/web/src/lib/server/tourVoyage.test.ts`

- tour voyage log > uses the ship clock order instead of chapter order and accepts database ids

## `apps/web/src/lib/server/voyage.test.ts`

- Black Whale voyage dossiers > covers departure through the latest chapter in both languages and keeps every scene translatable

## `apps/web/src/lib/server/voyageQuestions.test.ts`

- Black Whale search targets > maps every question to an existing voyage source or a site feature

## `apps/web/src/lib/server/voyageReader.test.ts`

- voyage reader > uses the chapter cap and suppresses a dossier whose identity is revealed later

## `apps/web/src/lib/server/warDossiers.test.ts`

- Mystery desk > lets the reader revisit earlier versions without disclosing later testimony, suspects or verdicts

## `apps/web/src/lib/server/worldInformation.test.ts`

- information in the sourced reading guides > distinguishes a report from a deduction and keeps the reader-only condition private

## `apps/web/src/lib/server/worldPositions.test.ts`

- ship reconstruction at the first Nen class > distinguishes a witness from the two guards whose previous sightings are too distant
- projecting qualified trajectory evidence > respects delayed disclosures for both selected scenes and supporting observations

## `apps/web/src/lib/strategy/aiIntent.test.ts`

- strategy AI intent > pursues only hostile locations that entered faction memory

## `apps/web/src/lib/strategy/balance.test.ts`

- complete strategy campaign balance > makes every doctrine achievable by a three-unit faction

## `apps/web/src/lib/strategy/campaign/autonomy.test.ts`

- autonomous campaign threads > advances several off-screen plots after the same player scenario

## `apps/web/src/lib/strategy/campaign/engine.test.ts`

- Strategy campaign V3 > progresses deterministically through three scenarios

## `apps/web/src/lib/strategy/campaign/persistence.test.ts`

- Strategy campaign persistence V3 > round-trips a checksummed campaign

## `apps/web/src/lib/strategy/chapterGate.test.ts`

- Strategy chapter gate > does not expose abilities before their canonical reveal

## `apps/web/src/lib/strategy/conflict.test.ts`

- strategy conflicts > turns wounds into eliminations

## `apps/web/src/lib/strategy/diplomacy.test.ts`

- strategy diplomacy > accepts the store’s reactive relationships, which structuredClone refuses

## `apps/web/src/lib/strategy/hatsu.test.ts`

- Strategy Hatsu adapters > provides individual adapters for every V3 roster Hatsu

## `apps/web/src/lib/strategy/hatsuPresentation.test.ts`

- Strategy Hatsu audiovisual presentation > gives every playable Hatsu a manifestation, sound and lifetime

## `apps/web/src/lib/strategy/intrigue.test.ts`

- strategy intrigue > scores the faction secret objective independently of its public objective

## `apps/web/src/lib/strategy/logistics.test.ts`

- strategy logistics > lets ship incidents damage persistent infrastructure

## `apps/web/src/lib/strategy/movement.test.ts`

- strategy movement routes > finds a deterministic route and respects closed passages

## `apps/web/src/lib/strategy/rules.test.ts`

- strategy rules > prices a mixed plan against the command budget

## `apps/web/src/lib/strategy/scenario.test.ts`

- strategy scenario > builds a closed three-faction roster around the player

## `apps/web/src/lib/strategy/scenario/scenario-v2.test.ts`

- StrategyScenarioV2 > registers the versioned guards scenario

## `apps/web/src/lib/strategy/simultaneous.test.ts`

- simultaneous strategy orders > reveals both plans before a conditional guard reacts

## `apps/web/src/lib/strategy/tacticalAI.test.ts`

- strategy AI personalities > assigns a stable personality to every faction

## `apps/web/src/lib/tour/ApparitionView.test.ts`

- prepared apparitions > keeps a prepared actor out of the scene until its matching appearance is used

## `apps/web/src/lib/tour/HanzoContactScene.test.ts`

- Hanzo’s room 1013 exercise > only recalls the double once Biscuit reaches the sleeping body

## `apps/web/src/lib/tour/LaplaceDevilEffect.test.ts`

- Laplace Devil in the Tour > returns the visitor to the activation instant and removes the dream from world time

## `apps/web/src/lib/tour/StairNavigator.test.ts`

- automatic stair landings > covers both ends of every stair link that uses automatic landings

## `apps/web/src/lib/tour/TourAtmosphereView.test.ts`

- TourAtmosphereView > starts on the reference hour the palette holds, and not on a copy of it

## `apps/web/src/lib/tour/abilitySurface.test.ts`

- the tour ability surface > routes all eight families to the existing ship and body reducers
- complete body-family journeys > shows Needle People resistance and never executes through raised Ren

## `apps/web/src/lib/tour/ambientOcclusion.test.ts`

- the occlusion pass > measures its disc in metres of ship, not in pixels

## `apps/web/src/lib/tour/apparitionLsdfView.test.ts`

- the LSDF manga model > builds a numbered formation with Yokotani’s uniform design

## `apps/web/src/lib/tour/apparitions.effects.test.ts`

- the two that happen rather than stand > blows the gust from the visitor to the room the blast was aimed at
- Air Blow > leaves all three existing manifestations intact

## `apps/web/src/lib/tour/apparitions.test.ts`

- what a quiet ship shows > shows nothing at all
- Silent Majority in the tour > uses the shared ritual human instead of the legacy puppet
- the book > is held open in front of whoever is carrying the bookmark
- the chains > puts one on the hand for every one of the five, each with its own end
- the owl > perches in the room Secret Window was cast on, and nowhere else
- the cards > lays one card per stage of the tribunal, in the stage’s own colour
- the curse > marks the victim openly and hides the sacrifice until the ship is laid open
- the baton > leaves a star over the room whose Hatsu it took, and nothing over a living one
- the double > stands in the room it was left in
- the fish > swims a shoal in the room it was loosed in, spread over the room itself
- the paper dolls > sticks one to everything standing in the room, and throws a few more besides
- the relay > shows the cargo only while the relay is the aura being held

## `apps/web/src/lib/tour/atmosphere.test.ts`

- the air of a room > thickens as the room shrinks
- settling from one room into the next > closes about 95% of the gap over the settling time
- how long a room rings > follows Sabine on the volume and surface the blueprint gives
- the first reflection off the nearest wall > is the round trip at the speed of sound
- the impulse response a room is convolved with > is as long as the tail is worth convolving
- the pace the ship is walked at > walks at a human speed, so the published measurements mean something
- the rumble of the hull > gives each deck the level and the cutoff it is written for

## `apps/web/src/lib/tour/auraRefraction.test.ts`

- how much aura is out > bends nothing when there is no scene to read
- the shell an aura is seen as from outside > gives a body in Zetsu nothing to wear

## `apps/web/src/lib/tour/auraReserve.test.ts`

- what each state does to the reserve > rests fastest in Zetsu, keeps in Ten, spends in Ren
- one beat > never goes past the ceiling or below zero
- an emptied body > drops to Ten and lets go of every shaping that spends
- what the reserve refuses > refuses nothing above the threshold

## `apps/web/src/lib/tour/auraSight.test.ts`

- the level of sight a visitor has > is only pressure before the nodes are open, Gyo or not

## `apps/web/src/lib/tour/auraTouch.test.ts`

- what a touch of aura does to a solid > pushes hardest under On, even though On weights the hands and feet

## `apps/web/src/lib/tour/awakening.test.ts`

- opening the nodes > is done by Ten or Ren, and by nothing else

## `apps/web/src/lib/tour/banquetSurroundings.test.ts`

- the banquet walls and mezzanines > places every wall face inside its room and bounds panel frames to the doorway-cut run

## `apps/web/src/lib/tour/banquetView.test.ts`

- the inaugural banquet reconstruction > keeps round tables within the reshaped hall, clear of one another and of the central aisle

## `apps/web/src/lib/tour/benjaminApartmentView.test.ts`

- the programme-type rooms of Benjamin’s apartment > labels the seven rooms and their furniture as map-based reconstructions

## `apps/web/src/lib/tour/benjaminRoomView.test.ts`

- the room of Prince Benjamin reconstructed from chapters 363 and 366 > satisfies the shared blueprint invariants for Benjamin’s room

## `apps/web/src/lib/tour/blackVoice.test.ts`

- Black Voice self-cast > lets the antenna reach the arm before the automatic walk starts

## `apps/web/src/lib/tour/blackWhaleAppearances.test.ts`

- Black Whale chapter-specific appearances > renders Bonolenov’s disguises without replacing Hisoka’s appearance

## `apps/web/src/lib/tour/blueprint.locations.test.ts`

- the link back to the catalogue > only points at locations that exist
- walking there from the map > finds a space for every location the map can select
- placing the visitor > spawns inside the space it was asked for
- ceilings > falls back to the tier when a space does not set one
- spawnFacing > looks down the long axis of a hall, away from the near end

## `apps/web/src/lib/tour/blueprint.structures.test.ts`

- what stands in the rooms > stands everything it draws in a room that exists

## `apps/web/src/lib/tour/blueprint.test.ts`

- the ship blueprint > satisfies every reconstruction invariant
- interiors > draws an interior for every prince, at its own scale
- the cells > opens the whole front of every cell, and stands a grille in it

## `apps/web/src/lib/tour/burialChamberView.test.ts`

- the princes burial chamber reconstructed from chapter 371 > satisfies the shared blueprint invariants for the burial rotunda

## `apps/web/src/lib/tour/cameraSight.test.ts`

- camera sight > drops both visibility and aim behind cover and restores them when it moves

## `apps/web/src/lib/tour/camillaApartmentView.test.ts`

- Camilla’s programme-type rooms and source-panel staging > lights the salon from its chandelier without generic ceiling panels

## `apps/web/src/lib/tour/camillaRoom1002View.test.ts`

- Camilla’s actual apartment, distinct from her VVIP detention room > satisfies the shared plan and keeps the floor furniture clear of each other

## `apps/web/src/lib/tour/canonAudit.test.ts`

- source atlas > retains the independent evidence of each object even when the room is inferred

## `apps/web/src/lib/tour/casinoView.test.ts`

- the chapter 420 casino reconstruction > aligns the grand staircase doorway with the walkable surface on both sides

## `apps/web/src/lib/tour/cast/address.test.ts`

- the six questions > asks every one of them, in the order they are asked
- the route as an answer > reads the steps in order, named in the visitor’s own language
- what Body and Soul takes > gives the two undated lines when the reader was sent them

## `apps/web/src/lib/tour/cast/askRouting.test.ts`

- foldQuestion > drops accents, case and punctuation
- worthRouting > needs letters and a bounded length
- parseTopic > keeps a topic out of the list
- readTopic > accepts only a listed word

## `apps/web/src/lib/tour/cast/auraPlacement.test.ts`

- aura source placement > uses an authored structure as an exact three-dimensional anchor

## `apps/web/src/lib/tour/cast/auraSources.test.ts`

- dated aura sources > keeps only active declared traces visible at the selected chapter

## `apps/web/src/lib/tour/cast/bodies.test.ts`

- what the walk is holding on whom > lays a hold that already carries its own end
- nothing survives its own end > drops a hold the moment its clock runs out

## `apps/web/src/lib/tour/cast/conduite.test.ts`

- the conduct > casts nothing while the visitor is nowhere near

## `apps/web/src/lib/tour/cast/dialogue.test.ts`

- contextual character dialogue > dates and identifies every bilingual line as a paraphrase

## `apps/web/src/lib/tour/cast/distribution.test.ts`

- the distribution > stands a named body in the room the catalogue puts it in
- what the scene is handed > draws one avatar per body, keyed on the character
- the guardian beasts > stands a declared beast in its owner’s room, and nowhere else

## `apps/web/src/lib/tour/cast/dossier.test.ts`

- what one body can be asked > reads the role, the faction and the declared category out of the catalogue
- the route, cut at the reader’s chapter > travels whole to a reader who has set no cap

## `apps/web/src/lib/tour/cast/eventHatsu.test.ts`

- event-attested Hatsu > allows an activation explicitly attached to the selected event

## `apps/web/src/lib/tour/cast/hearing.test.ts`

- what the ear picks up in the room > counts the hearts in the room and nobody else’s

## `apps/web/src/lib/tour/cast/hostility.test.ts`

- which rooms are dangerous to stand in > finds none in a ship nothing has been done to

## `apps/web/src/lib/tour/cast/mangaBeastStage.test.ts`

- source-panel guardian blocking > locates an existing guardian behind Zhang Lei, without changing its height or visibility

## `apps/web/src/lib/tour/cast/mangaStage.test.ts`

- manga panel cast staging > preserves Bonolenov’s identity and changes his disguise from the concourse to the cinema

## `apps/web/src/lib/tour/cast/nen.test.ts`

- who carries an aura > gives nothing at all to a body the catalogue does not call a user
- the conduct at a post > holds Ten and nothing else where nothing has happened
- the conduct when something happens > raises Ren, looks with Gyo and covers with Ryu when the visitor casts here
- an ordinary body under aura pressure > braces without ever gaining an aura state

## `apps/web/src/lib/tour/cast/pace.test.ts`

- a beat > stands at the post, walks out, stands, and walks back

## `apps/web/src/lib/tour/cast/pain.test.ts`

- physical injuries in the tour > survive Zetsu while Pain Packer aura and its committed charge disappear

## `apps/web/src/lib/tour/cast/provenance.test.ts`

- the provenance of a body > answers who, since when, and in what role

## `apps/web/src/lib/tour/cast/reach.test.ts`

- the list of what reaches a body is closed > holds the five that had nowhere to land until the walk was peopled
- the refusals, which are canon conditions and not budgets > holds Kurapika to his vow: the Troupe, and nobody else
- the three that ask rather than hold > reports a Zetsu that held under the shot, and an aura that did not
- what a hold looks like > draws the thread, the order and the mark by what they do
- the two newly reachable succession uses > lends Stand By Me to Benjamin’s allied soldier and nobody else
- the flock, which carries rather than holds > puts what a bird carried into a Zodiac’s hand, and holds nobody
- the blow that comes out of the deck, aimed at a person > takes a man off his feet through the bulkhead between you

## `apps/web/src/lib/tour/cast/reading.test.ts`

- what an aura tells you about a body > still reads a body for a visitor in Zetsu
- whether the body can tell it is being read > is felt from a raised aura, and from the two that impose one

## `apps/web/src/lib/tour/cast/residue.test.ts`

- aura left where a technique forced a seam > leaves one trace, hidden from all but Gyo, for a cut wall

## `apps/web/src/lib/tour/cast/roster.test.ts`

- the roster > reads a body out of the world state, with its room and its chapter

## `apps/web/src/lib/tour/cast/sensing.test.ts`

- what a sweep finds > feels an aura in Ten inside the radius
- the key a reactive caller stops at > round-trips and does not depend on order
- how far the visitor reaches a body > is felt when an aura is in the sweep, even with nothing raised
- the conduct it produces > raises Ren and alarms the body that feels an aura

## `apps/web/src/lib/tour/cast/wardrobe.test.ts`

- the wardrobe > dresses every role the catalogue uses

## `apps/web/src/lib/tour/cast/worldState.test.ts`

- the world state, in slug space > turns a body’s owner into the id the catalogue files them under

## `apps/web/src/lib/tour/centralCourthouseFidelity.test.ts`

- the Central Courthouse plan > keeps only the six fixtures named by the courtroom plan

## `apps/web/src/lib/tour/chaROfficeView.test.ts`

- the Cha-R family office reconstructed from chapters 379 and 380 > satisfies blueprint invariants for all rooms of the office

## `apps/web/src/lib/tour/cineplexView.test.ts`

- the Tier 3 Cineplex concourse reconstructed from chapter 393 > satisfies the shared blueprint invariants for interior-cineplex

## `apps/web/src/lib/tour/comfort.test.ts`

- comfortDefaults > starts the walk wide and continuous by default
- readComfort > falls back to the defaults with nothing stored
- the live system preference > keeps the requested movement after changing only the night-light under the ceiling

## `apps/web/src/lib/tour/concertLandscape.test.ts`

- the three-minute flowered listening landscape > supports Melody and the audience, then offers a bounded walk beyond the physical hall

## `apps/web/src/lib/tour/contactShadow.test.ts`

- contact shadow > multiplies the floor rather than painting over it

## `apps/web/src/lib/tour/contagionSurface.test.ts`

- the live Contagion surface > opens the encounter outside the table and asks the next live question at it

## `apps/web/src/lib/tour/convertHands.test.ts`

- Convert Hands on a character > exchanges the player and character appearances while keeping the latter in place

## `apps/web/src/lib/tour/corridorWallArchitecture.test.ts`

- corridorWallLayout > correctly identifies tier from space id or fallback
- isCorridorSpace > identifies corridor spaces and excludes specialized gates/approaches
- Tier-specific corridor wall builders > dresses Tier 1 wall with wainscoting and sconces
- buildCorridorWallDetails > generates 3D corridor wall groups on each deck of the ship

## `apps/web/src/lib/tour/crowd.test.ts`

- anonymous passengers > excludes the royal decks, interiors, the bulkhead and the dining routine

## `apps/web/src/lib/tour/decipher.test.ts`

- the three durations the archive gives, and no fourth > reads them off the ability module rather than restating them
- deciphering, which banks co-presence > advances a day for a day spent in the room
- fabrication, which walking out destroys > advances a day for a day spent at the bench
- the lock, which is the character rather than a gap > holds while a reading is unfinished

## `apps/web/src/lib/tour/deckCache.test.ts`

- progressive deck residency > shares the limit between original, reveal and altered views and releases each once

## `apps/web/src/lib/tour/deckMood.test.ts`

- deck atmosphere > uses the parent deck for apartments and intermediate decks

## `apps/web/src/lib/tour/describe.test.ts`

- extentOf > reads the long and the short side off the footprint
- exitsFrom > counts the doorways and links the blueprint actually derives
- solidsIn > counts a long run rather than naming each of it
- describeSpace > says what a room is, where it is, how big and what is in it

## `apps/web/src/lib/tour/diningHallLighting.test.ts`

- refectory suspended lighting and open steelwork > uses the eighteen suspended fixtures for the bake, without duplicate ceiling quads

## `apps/web/src/lib/tour/diningHallSurfaces.test.ts`

- readable refectory furniture, service glass and wall openings > replaces the coarse furniture only in the drawing and keeps the physical plan intact

## `apps/web/src/lib/tour/diningHallView.test.ts`

- the central dining hall reconstructed from chapters 371, 377 and 379-380 > satisfies the shared blueprint invariants for the dining hall

## `apps/web/src/lib/tour/diningVisit.test.ts`

- the free visit between decks 4 and 5 > starts on deck 4 in Free Life and keeps frame diagnostics

## `apps/web/src/lib/tour/doorView.test.ts`

- doorView — resolveTier > correctly maps space ids and plan tier fallbacks to tiers 1 through 5
- doorView — computeDoorPlacement > computes exact metric coordinates and orientation for a doorway
- doorView — buildDoorDetails > builds faithful doors on each deck according to its tier

## `apps/web/src/lib/tour/dust.test.ts`

- which rooms hold dust > asks for height and room, not one or the other
- how the dust moves > rises, and puts a mote that reaches the deckhead back on the floor
- the dust registering that someone went through it > moves the motes a shove reaches and leaves the rest alone

## `apps/web/src/lib/tour/eiIOfficeFidelity.test.ts`

- the Ei-I office cutaway > keeps the plan-established volume empty

## `apps/web/src/lib/tour/emperor.test.ts`

- Emperor Time in Tour > charges actual elapsed time and keeps it across reactivation

## `apps/web/src/lib/tour/exhibit.test.ts`

- the exhibit for a solid > carries the badge, the chapter and the claim of its kind
- the exhibit for a room > says what a room asserts, and gives its ceiling as the third figure
- the exhibit for a tagged model detail > carries its own bilingual evidence without becoming a solid
- what the visitor is handed for asking > prefers the solid: aiming at a thing is how you say which you meant
- the claims table covers the ship > states what every kind of solid actually on board asserts

## `apps/web/src/lib/tour/expressions/catalogue.test.ts`

- complete expression catalogue > contains every announced family and gesture as a distinct authored pose

## `apps/web/src/lib/tour/expressions/eyeAperture.test.ts`

- expression pupils > limits diagonal gaze to the eye aperture

## `apps/web/src/lib/tour/firstClassResidentialFidelity.test.ts`

- the published first-class residential plan > keeps six cabins, six WC cells and only the drawn beds and storage

## `apps/web/src/lib/tour/fittingFlicker.test.ts`

- separate real-time fitting flicker > derives one phase/depth pair per fitting vertex and leaves most lamps steady

## `apps/web/src/lib/tour/floorPattern.test.ts`

- audited floor patterns > keeps Camilla’s continuous salon floor free of generic metal deck seams

## `apps/web/src/lib/tour/footing.test.ts`

- what the deck is made of > gives every category of room a floor

## `apps/web/src/lib/tour/frameBudget.test.ts`

- the ceilings > gives the light palier the looser interval and the tighter geometry
- reading a window against its budget > says nothing when every line is under
- the meter > says nothing until a window is up

## `apps/web/src/lib/tour/fugetsuView.test.ts`

- Fugetsu’s apartment against the bedroom panels > keeps a valid walked plan and distinguishes panel props from seven reconstructed rooms

## `apps/web/src/lib/tour/furnitureAccess.test.ts`

- furniture circulation throughout the ship > never separates two accesses unless the architecture explicitly seals them

## `apps/web/src/lib/tour/gangwayNavigation.test.ts`

- walking the royal gangways > walks all three routes continuously, uphill and back down, to their actual interiors

## `apps/web/src/lib/tour/gangwayView.test.ts`

- royal liner exterior > lets the film mount the same royal liner on the Black Whale hull

## `apps/web/src/lib/tour/geometry.grillebars.test.ts`

- grilleBars > fills the run with uprights at the spacing a cell is barred at
- interiorPoint > lands inside a concave room rather than in its notch
- ceilingLamps > lights two rooms of a shape alike wherever either of them stands
- the measurements the fog and the reverberation are read from > measures the perimeter a room presents to sound
- clipSegment > keeps the stretch that crosses the room and drops the rest
- plateSeams > lays a course about every stride, both ways across the deck
- subdivideTriangle > leaves a small triangle alone

## `apps/web/src/lib/tour/geometry.test.ts`

- polygon basics > measures area regardless of winding
- collinearOverlap > finds the shared stretch of two touching walls
- deriveDoorways > opens a doorway where two rooms share a wall
- wallSegments > leaves a sealed room with one wall per edge
- triangulate > covers a convex room exactly
- polygonsOverlap > accepts rooms that only share a wall
- structureFootprint > draws a rectangle the size it was given

## `apps/web/src/lib/tour/godRays.test.ts`

- where the light is taken to come from > anchors on the middle of the opening in plan
- which decks have shafts at all > finds every opening the manga draws
- how hard the shafts blow > keeps the actual window pane above the source threshold

## `apps/web/src/lib/tour/gum.test.ts`

- what a strand is holding > reads nothing until the visitor has moved off what they stuck
- where a thing comes to rest when the gum brings it in > stops it short of the visitor rather than inside them

## `apps/web/src/lib/tour/halkenburgView.test.ts`

- Halkenburg’s apartment against the reception and bedroom panels > keeps a valid walked plan and distinguishes panel props from six reconstructed rooms

## `apps/web/src/lib/tour/hangarEntranceView.test.ts`

- the Tier 5 Hangar Entrance reconstructed from chapters 358, 377, 390 and 400 > satisfies the shared blueprint invariants for the hangar entrance

## `apps/web/src/lib/tour/hatsu.arrow-cat-curse.test.ts`

- the arrow, the cat and the curse > exchanges the archer and what it fell on, and carries the archer there
- taking a technique off the ship > reads back exactly the hold the panel would list

## `apps/web/src/lib/tour/hatsu.copies-last-day.test.ts`

- the limb, which becomes the tool > transforms with nothing under the reticle, and does not let you pick

## `apps/web/src/lib/tour/hatsu.guardian-spirit-beasts-10.test.ts`

- what the walk draws for each of them > puts a body in the room for every beast that is up
- the barrage, aimed and swept > puts a burst into everything standing in the room

## `apps/web/src/lib/tour/hatsu.leaving-body-behind.test.ts`

- leaving the body behind > goes on without it, and comes back to it
- the music, the chain and the deduction > needs the prologue before it can take a shape, and gives it back

## `apps/web/src/lib/tour/hatsu.planwithout.test.ts`

- planWithout > takes both the solid and the faces the visitor would have walked around
- aiming down the reticle > reaches past the room underfoot to the one being faced
- aiming at a solid > routes the solid techniques to a solid and leaves the rest on the rooms
- what a technique does to a solid > crushes it flat without moving it

## `apps/web/src/lib/tour/hatsu.rules-solids-hold.test.ts`

- the rules solids hold each other to > holds a solid fast against every technique but the chain that undoes damage
- the solids as the walk has to draw and collide with them > lifts a touched solid out of the baked deck and hands it over on its own
- shutting a room > takes the doorway out of the geometry rather than drawing a lock on it

## `apps/web/src/lib/tour/hatsu.taking-technique-off.test.ts`

- taking a technique off the ship > Bungee Gum (elastic) > the filament on a solid > goes out of the wrist and remembers how far it reached

## `apps/web/src/lib/tour/hatsu.test.ts`

- the technique roster > names only kinds the archive actually holds
- the keys a technique answers to > gives every Hatsu carried by the tour at least one unambiguous interaction
- casting reaches the whole ship > takes a room on another deck without asking where the visitor stands
- the hideout doors > arms one frame, then pairs the second
- Blinky and what refuses to be swallowed > empties a room of what stands in it
- the isolated room > is cast from anywhere and leaves you inside it, with the beast in the doorway
- Air Blow > keeps isolation and surveillance intact after the interrupted gesture
- the senses > seals sight, then hearing, then speech, and the fourth releases
- what the aura draws through the hull > starts Emperor Time without revealing the ship or concealed aura

## `apps/web/src/lib/tour/hatsu.waits-threshold.test.ts`

- what waits at a threshold > expels an intruder back where they came from, and does not injure them
- Silent Majority > takes the ten rooms nearest the visitor, and remembers whether it fed
- what the techniques make of the visitor > buys speed and reach with the aura committed, and stops buying
- the wrapping and the sun > turns a physical injury into a single-use packet without healing it

## `apps/web/src/lib/tour/hatsu.walk-remembers-itself.test.ts`

- what the walk remembers of itself > keeps the trail whether or not anything is watching, and never counts it as a hold
- the three birds of Secret Window > walks R round the three and back to the first

## `apps/web/src/lib/tour/hatsuManifestations.test.ts`

- physical Nen manifestations > does not present an unknown Predator counter as the Salé-salé design

## `apps/web/src/lib/tour/hatsuSound.test.ts`

- tour Hatsu sound > gives every Hatsu carried by the tour its own voice and its result accent

## `apps/web/src/lib/tour/hatsuTechniqueGuide.test.ts`

- the stable Hatsu guide > stays absent for a one-step technique

## `apps/web/src/lib/tour/heillyDisposalView.test.ts`

- the chapter 394 Heil-Ly disposal room > uses the supplied panel composition instead of invented laundry machines

## `apps/web/src/lib/tour/heillyHideoutView.test.ts`

- the Heil-Ly secret hideout reconstructed from chapters 394, 398, 399 and 407 > satisfies blueprint invariants for all rooms of the hideout

## `apps/web/src/lib/tour/heillyOfficeFidelity.test.ts`

- the registered Heil-Ly office > keeps the published office and entrance sparse

## `apps/web/src/lib/tour/hospitalView.test.ts`

- the Central Hospital and Medical Ward reconstructed from chapters 358 and 391 > satisfies blueprint invariants for all rooms of the hospital

## `apps/web/src/lib/tour/hour.test.ts`

- shipHourOf > takes the hour canon states

## `apps/web/src/lib/tour/hullSuspensionView.test.ts`

- the chapter 406 hull suspension bay > replaces every coarse spring with a complete batched mounting

## `apps/web/src/lib/tour/humanAnimation.test.ts`

- humanAnimation > runs generic authored channels around the shared pose clock

## `apps/web/src/lib/tour/humanAuraLook.test.ts`

- the aura as a skin on the body > keeps the body opaque underneath a transparent Zetsu trace
- a visitor whose nodes are still shut > bends the air around a raised aura without drawing any of it
- Ko > leaves the rest of the body bare, with no skin and no bending volume
- En > keeps the rings on the floor and raises a dome over them

## `apps/web/src/lib/tour/humanExtremityAnchors.test.ts`

- semantic human extremity anchors > mounts stable hand, grip, effect and ground contacts on both sides

## `apps/web/src/lib/tour/humanExtremityFamily.test.ts`

- roster extremity families > maps body plans to bounded family scales

## `apps/web/src/lib/tour/humanExtremityLod.test.ts`

- extremity distance LOD > uses skinned detail near and procedural geometry at mid distance

## `apps/web/src/lib/tour/humanFaceMotion.test.ts`

- Tour facial animation > changes the actual face with the pose and restores it without cumulative deformation

## `apps/web/src/lib/tour/humanFootContact.test.ts`

- semantic sole contact > uses the lower endpoint while retaining the authored sole centre

## `apps/web/src/lib/tour/humanHair.test.ts`

- the hair, which is what the reader recognises first > draws a shape for every style in the closed vocabulary
- the three gabarits > gives a baby a head that is a quarter of it and an adult one a seventh
- the second tone > bakes exactly two values into every mass, in the geometry

## `apps/web/src/lib/tour/humanLocomotion.test.ts`

- the rendered Tour walk > eases guard-to-walk shoulders instead of jumping by 57 degrees in one frame

## `apps/web/src/lib/tour/humanModelDetails.test.ts`

- shared model detail integration > keeps build and hairstyle identity in the three-mass far LOD

## `apps/web/src/lib/tour/humanModelFinish.test.ts`

- shared close-up finish in Tour and its game modes > keeps Benjamin’s cheek and brow folds clear of the moving lips

## `apps/web/src/lib/tour/humanPresence.test.ts`

- Free life acting > uses four role styles with a stable individual clock

## `apps/web/src/lib/tour/humanProfiles.test.ts`

- shared human profiles > keeps one identity visually stable

## `apps/web/src/lib/tour/humanSignature.test.ts`

- the signature pieces > draws something for every piece of the closed vocabulary

## `apps/web/src/lib/tour/justiceBureauView.test.ts`

- the Justice Bureau reconstructed from chapter 400 > satisfies the shared blueprint invariants for interior-justice-bureau

## `apps/web/src/lib/tour/kachoView.test.ts`

- Kacho’s apartment against the study, dining and kitchen panels > keeps a valid walked plan and distinguishes panel props from five reconstructed rooms

## `apps/web/src/lib/tour/kurapikaLikeness.test.ts`

- Kurapika likeness from the supplied manga reference > uses a dark suit and tie, with a white shirt and the declared blond bob

## `apps/web/src/lib/tour/lampAir.test.ts`

- air made visible around existing lamps > builds nothing for the low palier

## `apps/web/src/lib/tour/laplaceAmbush.test.ts`

- Laplace Devil ambush > lets the visitor sidestep three attacks whose original target is still occupied by the double

## `apps/web/src/lib/tour/laplaceReplay.test.ts`

- Laplace Devil replay > restores the origin before applying events and replays exactly the captured duration

## `apps/web/src/lib/tour/light.test.ts`

- the class grid > lights the royal deck closer, warmer and harder than the hold

## `apps/web/src/lib/tour/lightRig.test.ts`

- the ambient is an exposure and not a light > keeps every hour of the day at unit luminance, so a hue cannot dim the ship
- the visitor is not a lamp > keeps the night-light an order below the headlamp it replaced
- an unlit floor is unlit in the picture and not only in the bake > has floor to read on both ends of the ship

## `apps/web/src/lib/tour/likenessGrid.test.ts`

- the reference grid > draws every declared likeness the way it drew it last time

## `apps/web/src/lib/tour/looseSearch.test.ts`

- vocabularyOf > holds the words rooms are named with, and none of the hollow ones
- worthAsking > asks about a question, not about one mistyped word
- groundKeywords > drops what the ship does not have and restores the accents it does
- findByKeywords > finds nothing without keywords

## `apps/web/src/lib/tour/luzurusView.test.ts`

- Luzurus’s apartment against the salon panels > keeps a valid walked plan and distinguishes panel props from seven reconstructed rooms

## `apps/web/src/lib/tour/mangaCast.manga-cast-shared-2.test.ts`

- manga cast shared by the visit and Fighting > draws Vergei with a high forehead, groomed dark hair, gaunt cheekbones and black suit

## `apps/web/src/lib/tour/mangaCast.manga-cast-shared-3.test.ts`

- manga cast shared by the visit and Fighting > draws Sarahell’s imposing guardian persona from the supplied references

## `apps/web/src/lib/tour/mangaCast.manga-cast-shared-4.test.ts`

- manga cast shared by the visit and Fighting > shares Salé-salé’s round face, smile, right-ear rings and light robe with Clash

## `apps/web/src/lib/tour/mangaCast.manga-cast-shared-5.test.ts`

- manga cast shared by the visit and Fighting > reserves Hanzo’s tapered silhouette for the transition into Skill 4

## `apps/web/src/lib/tour/mangaCast.test.ts`

- manga cast shared by the visit and Fighting > draws Saquelle tall and long-faced with small eyes, thick lips, stubble and temple veins

## `apps/web/src/lib/tour/mangaEvent.test.ts`

- manga event selection > selects the exact sequence named by a populated panel

## `apps/web/src/lib/tour/mangaViews.test.ts`

- manga photo viewpoints > has a unique, bilingual, traceable entry for every panel view

## `apps/web/src/lib/tour/marayamView.test.ts`

- Marayam’s apartment against the reception and bedroom panels > keeps a valid walked plan and distinguishes panel props from four reconstructed rooms

## `apps/web/src/lib/tour/melodyConcert.test.ts`

- Melody’s requested concert and the visitor’s performance > keeps the playing flute inside the first-person frame at every heading

## `apps/web/src/lib/tour/mesh.fittings.test.ts`

- the ceiling fittings > draws fallback fittings on the light grid and leaves modelled fixtures to their room

## `apps/web/src/lib/tour/mesh.openings.test.ts`

- the deck plating > lays a course under every room with a floor
- the depth of a doorway > gives every opening two cheeks, in the list collision reads

## `apps/web/src/lib/tour/mesh.surfaces.test.ts`

- which way the surfaces face > faces every wall of a room into the room it belongs to

## `apps/web/src/lib/tour/mesh.test.ts`

- the reveal > changes what every level says and not one triangle of it
- buildTierMesh > builds a mesh for every deck
- the solids standing in the rooms > raises the springs to their own height, not the room floor

## `apps/web/src/lib/tour/mesh.windows.test.ts`

- the ship windows > types every panel-sourced opening

## `apps/web/src/lib/tour/momozeView.test.ts`

- Momoze’s apartment against the reception and bedroom panels > keeps a valid walked plan and distinguishes panel props from six reconstructed rooms

## `apps/web/src/lib/tour/morena.play.test.ts`

- reading her hand > turns the fan face up, and the table draws it face up
- hiding your own > suspends an exchange without it counting as walking out
- making stakes > takes a card back out of the graveyard without the kiss
- changing what the answer is worth > binds the verdict rather than changing it
- not being the person sitting > caps the game at a draw and keeps the answer off you
- the room, which is the thing that catches you > watches by default, because LSDF is standing in it
- the five seats the table opened last > empties her chair rather than yours, and does not narrow you for it

## `apps/web/src/lib/tour/morena.table.test.ts`

- what the walk lays on the table > stands the room, striped desk, carved chair and sofa where the game needs them
- the woman opposite > deals, leans in for the kiss, and sits back when it is played out

## `apps/web/src/lib/tour/morena.techniques.test.ts`

- the roster of what can be played across the table > names an ability that exists for every one of them
- Lovely Ghostwriter, which nobody plays > sits the beast at the guest’s elbow from the deal
- Parallel Future, which is ten seconds twice > has nothing to take back before anything has happened
- the Manipulation, which is the only sanction the game has > takes Back, Joker and X off the table and leaves Yes and No

## `apps/web/src/lib/tour/morena.test.ts`

- the deal > puts seven questions on her side and five answers on yours
- spending a question > answers it first and takes a card afterwards
- the card she marked > hands her the answer the moment you reach for it
- a whole hand, played the way ch. 410 plays it > ends on the card she marked, with a Yes that was not given

## `apps/web/src/lib/tour/morenaChallenge.test.ts`

- Morena shared challenges > round-trips a compact, language-neutral invitation

## `apps/web/src/lib/tour/morenaCommands.test.ts`

- Morena commands > uses the same deterministic reducer path for DOM and 3D questions

## `apps/web/src/lib/tour/morenaHands.test.ts`

- what the hands can reach > offers her seven questions while there are questions to spend
- playing by hand > spends the question the card in her fan is
- the table, marked for a pair of hands > marks exactly the cards the rules say are moves

## `apps/web/src/lib/tour/morenaHatsuAdapter.test.ts`

- canonical Morena dock loadout > carries a compatible active Hatsu into the canonical deal

## `apps/web/src/lib/tour/morenaPersistence.test.ts`

- Morena save codec > round-trips a resumable deterministic hand

## `apps/web/src/lib/tour/morenaSession.test.ts`

- Morena session > owns the menu, setup choice and live game

## `apps/web/src/lib/tour/navigation.test.ts`

- resolveMovement > lets the visitor walk where nothing is in the way
- wallsNear > keeps the walls within reach and drops the rest
- linkUnderfoot > offers the other end when the visitor stands on it
- wayOutOfInterior > offers the way out from every room of an interior, not only its vestibule
- crossingsOn > places a stairwell on both of the levels it joins
- the on-screen stick > reads the middle of its base as standing still
- walkInput > stands still with nothing held and no finger on the stick

## `apps/web/src/lib/tour/navigation.walking-reconstruction-itself.test.ts`

- walking the reconstruction itself > keeps the visitor inside the ship from every spawn point
- leaning into a walk > does not reach the pace in the frame the key goes down
- the breath at a stand > lifts the eye by millimetres and comes back

## `apps/web/src/lib/tour/nenCreatureFigure.test.ts`

- Nen creature figure > covers beasts used by the tour and Morena without styling props or people

## `apps/web/src/lib/tour/nenFeedback.test.ts`

- Nen cause log > keeps only the four latest typed causes

## `apps/web/src/lib/tour/nenField.test.ts`

- spatial Nen > excludes projections and contacts above the sphere
- persistent room traces > keeps the trace across saves but within the event, room and lifetime

## `apps/web/src/lib/tour/nenPress.test.ts`

- controlled Nen feedback > keeps arena and hunt refusals distinct from success or no verdict
- Ten before and after awakening > requests awakening even when the starting state already holds Ten

## `apps/web/src/lib/tour/npcEncounter.test.ts`

- Visitor encounters > requires a shared room even at an open threshold

## `apps/web/src/lib/tour/outputPass.test.ts`

- the colour management flag > is off unless this visit asked for it

## `apps/web/src/lib/tour/pageBodyReadout.test.ts`

- the one line a cast at a body comes back with > names the body and what is now on it

## `apps/web/src/lib/tour/pageKeyboard.test.ts`

- tour shortcuts > maps unmodified navigation keys

## `apps/web/src/lib/tour/pageWorldSteps.test.ts`

- the reading, which counts the room rather than the person > banks a day for a day in the room the reading was opened in
- the bench, which walking out destroys > advances in the room it was started in

## `apps/web/src/lib/tour/pageWorldTicker.test.ts`

- Emperor Time on the beat > spends the hour without touching the read-out

## `apps/web/src/lib/tour/passage.test.ts`

- virtual lift > starts on the existing public stair and offers both directions only there
- door interaction > targets the closest visible doorway facing the visitor on the same floor

## `apps/web/src/lib/tour/passengerLife.test.ts`

- life between decks > uses the same watch as the light, including midnight and unknown hours

## `apps/web/src/lib/tour/podCabinView.test.ts`

- the Tier 1 escape pod cabin reconstructed from chapter 383 > satisfies blueprint invariants for the pod cabin space

## `apps/web/src/lib/tour/policeDormFidelity.test.ts`

- the Central Police dorm room > does not invent an interior for the catalogue-only room

## `apps/web/src/lib/tour/policeStationView.test.ts`

- the central police station reconstructed from chapters 349, 378 and 393 > satisfies the shared blueprint invariants for the police spaces

## `apps/web/src/lib/tour/postcardStamps.test.ts`

- postcard stamp legibility > keeps every ink readable against the scene-independent paper backing

## `apps/web/src/lib/tour/princeApartmentEnvelope.test.ts`

- the shared manga envelope of the princely apartments > covers every internal room of all fourteen princes

## `apps/web/src/lib/tour/princeApartmentPlans.test.ts`

- the fourteen chapter 363 prince-apartment transcriptions > keeps one explicit partition record and one distinct plan per prince

## `apps/web/src/lib/tour/princeBedroomDetails.test.ts`

- the royal bedrooms of the fourteen princes > builds rich, finite and room-bounded geometry for every prince

## `apps/web/src/lib/tour/princeRoomDetails.test.ts`

- manga details in every prince apartment > gives every princely wall picture an intentional material colour

## `apps/web/src/lib/tour/prisonCast.test.ts`

- the chapter 359 prison cast > keeps Beyond on his mattress and the three Zodiacs on the watch side of the grille

## `apps/web/src/lib/tour/prisonView.test.ts`

- Beyond’s prison, chapter 359 > fits a swinging barred gate between the fixed runs and keeps sightlines clear

## `apps/web/src/lib/tour/punch.test.ts`

- the line the blow takes through the matter > runs the whole way when there is deck the whole way

## `apps/web/src/lib/tour/quality.test.ts`

- detecting the palier > puts a coarse pointer on the light palier whatever its GPU says
- the visitor overruling the detection > defers to the detection on auto
- what a palier switches on > turns off everything that costs a second pass over the frame, on low

## `apps/web/src/lib/tour/queenApartmentView.test.ts`

- the other queens share a reconstructed residential programme > keeps the common programme separate from Camilla’s published dining scene and Unma’s nursery

## `apps/web/src/lib/tour/queenUnmaView.test.ts`

- the room of Queen Unma reconstructed from chapter 403 > satisfies the shared blueprint invariants for Queen Unma’s room

## `apps/web/src/lib/tour/reachSound.test.ts`

- what a cast at a person sounds like > gives Bungee Gum on a body the same voice it has on a cabinet

## `apps/web/src/lib/tour/recyclingFacilitiesFidelity.test.ts`

- the recycling and sewage facilities > keeps both plan volumes free of invented machinery

## `apps/web/src/lib/tour/regime.test.ts`

- regimeOf > lands exactly on the four hours the panel offers

## `apps/web/src/lib/tour/reporting.test.ts`

- what the loop bothers to report > says nothing until the visitor has walked a step

## `apps/web/src/lib/tour/ripper.test.ts`

- the one figure ch. 226 gives > carries fifteen, which is what the blow that killed an ant was wound to
- the calibration, which its own bearer calls the weak point > has nothing to let go of before the arm has turned

## `apps/web/src/lib/tour/room3101View.test.ts`

- Room 3101 manga fidelity > keeps panel furniture separate from inferred bathroom fixtures

## `apps/web/src/lib/tour/roomAudioKey.test.ts`

- room audio live-input key > is stable when the same active doors arrive in another order

## `apps/web/src/lib/tour/roomCondition.test.ts`

- room condition > answers every finish in the closed vocabulary

## `apps/web/src/lib/tour/roomFinish.test.ts`

- room lighting and finishes > bakes ceiling pools and removes occlusion when furniture disappears

## `apps/web/src/lib/tour/roomSound.test.ts`

- room sound signatures > reads functions already named by the blueprint

## `apps/web/src/lib/tour/roomUpgrade.test.ts`

- room coverage > keeps the reveal layer clear and confines sliding shutters to passenger cabins

## `apps/web/src/lib/tour/royalArmyConferenceView.test.ts`

- Army Conference Floor corrected against chapter 380, pages 1–6 > satisfies the blueprint invariants and distinguishes the committee and audience groups

## `apps/web/src/lib/tour/royalPrecinct.test.ts`

- Royal Precinct, compared with chapters 417–420 > keeps all fourteen apartments clear of the unnamed aft block

## `apps/web/src/lib/tour/royalSalonView.test.ts`

- the royal salon reconstructed from chapter 382 > satisfies the shared blueprint invariants for the royal salon

## `apps/web/src/lib/tour/salesaleView.test.ts`

- Salé-salé’s apartment against the bedroom panels > keeps a valid walked plan and distinguishes panel props from seven reconstructed rooms

## `apps/web/src/lib/tour/sceneInput.test.ts`

- entering the walk after using page controls > hands the keyboard from the deck selector to the canvas before the mouse handler runs

## `apps/web/src/lib/tour/screeningRoomView.test.ts`

- Screening Room (Tier 2) reconstructed from Chapter 359 > satisfies blueprint invariants for the screening room space

## `apps/web/src/lib/tour/sea.test.ts`

- where the water is > stands at the elevation of Tier 4, which is the first deck the canon leaves dry
- what is left of the sea at each deck > gives each deck of the table exactly what the table says

## `apps/web/src/lib/tour/search.test.ts`

- searchTerms > cuts a query into lowercase terms
- matchesTerms > matches when every term appears, in any order
- placeOf > gives the deck for a space on a deck
- filterSpaces > keeps everything when nothing is asked
- findPlaces > offers every space and every interior when nothing is typed

## `apps/web/src/lib/tour/sheen.test.ts`

- applySheen > reads the eye and the normal the material already carries

## `apps/web/src/lib/tour/simulation/categoryAbilities.test.ts`

- Tour category abilities > offers only actions compatible with the selected target

## `apps/web/src/lib/tour/simulation/categoryJourney.test.ts`

- Nen category pilot journey > keeps an ordinary solution and makes affinity materially change an action

## `apps/web/src/lib/tour/simulation/dialogue.test.ts`

- contextual NPC dialogue boundary > sends only the actor memory and current objective to the model

## `apps/web/src/lib/tour/simulation/events.test.ts`

- dynamic Tour events > lets an incident trigger an off-screen security response later

## `apps/web/src/lib/tour/simulation/executeCategoryAction.test.ts`

- category action consequences > separates a witnessed fact from the persistent incident

## `apps/web/src/lib/tour/simulation/mode.test.ts`

- Tour world modes > keeps the canonical reconstruction immutable

## `apps/web/src/lib/tour/simulation/nenEnvironment.test.ts`

- Nen-compatible Tour environment > seeds the pilot zone once with a non-Nen route

## `apps/web/src/lib/tour/simulation/nenSession.test.ts`

- Nen simulation mode session > creates no simulation for the canonical visit

## `apps/web/src/lib/tour/simulation/nenWitnesses.test.ts`

- hostile Nen witnesses > does not let In create visual testimony by itself

## `apps/web/src/lib/tour/simulation/persistence.test.ts`

- persistent Tour simulation > round-trips a versioned world with its consequences

## `apps/web/src/lib/tour/simulation/routines.test.ts`

- autonomous Tour NPC routines > finds and walks inter-room routes one step at a time

## `apps/web/src/lib/tour/simulation/shipSystems.test.ts`

- simulated Black Whale systems > turns a blackout and lockdown into visibility and access constraints

## `apps/web/src/lib/tour/simulation/social.test.ts`

- Tour social simulation > tracks faction-specific reputation and rival reactions

## `apps/web/src/lib/tour/simulation/systemicNen.test.ts`

- systemic Nen in Free Tour > lets Gyo reveal an In-hidden aura trace without revealing unrelated facts

## `apps/web/src/lib/tour/simulation/tier5Loop.test.ts`

- playable Tier 5 free-life loop > supports discovery, Nen investigation, a social choice and persistent return

## `apps/web/src/lib/tour/simulation/worldJourney.test.ts`

- complete Free Tour simulation journey > explores, reacts, changes activity and returns to an evolved persistent world

## `apps/web/src/lib/tour/sky.test.ts`

- skyOf > is the drawn state, to the digit, at overcast noon
- shipTimeOfDay > follows the projection when the visitor has not overruled it
- timeOfDayOf > puts the horn at noon and chapter 374 in the small hours

## `apps/web/src/lib/tour/soldiersQuartersFidelity.test.ts`

- the map reconstruction of the soldiers’ quarters > keeps eight mapped rooms and ninety-six bed symbols without published-plan claims

## `apps/web/src/lib/tour/soundPlace.test.ts`

- where a cast at a body happened > puts it down the reticle, in the room the visitor is in

## `apps/web/src/lib/tour/sourceBoundInteriorCertification.test.ts`

- source-bound interior certification > covers exactly the twelve declared programmes

## `apps/web/src/lib/tour/stairLandingWarmup.test.ts`

- deck 4–5 stair warmup > leaves the first frames clear, draws both landings incrementally, and restores the scene

## `apps/web/src/lib/tour/standardResidentialFidelity.test.ts`

- the Tier 3 standard-cabin plan > keeps twelve cabins with one plan bed and cupboard each

## `apps/web/src/lib/tour/supremeCourtView.test.ts`

- the Supreme Court reconstructed from chapters 349, 371, 376 and 379 > satisfies the shared blueprint invariants for the supreme court

## `apps/web/src/lib/tour/surfaceCondition.test.ts`

- room condition on structural steel > keeps its three per-room controls outside the deck buffers

## `apps/web/src/lib/tour/surfaceFinish.test.ts`

- surface finish by solid kind > keeps fabric and composite electronics matte

## `apps/web/src/lib/tour/texture.test.ts`

- the limit stated with the technique > refuses the round solids, which offer no flat face
- the plaque, which is a flat limited surface with writing on it > puts a neighbour’s number on the door

## `apps/web/src/lib/tour/tier5ClinicFidelity.test.ts`

- the Tier 5 medical clinic > keeps the plan-established clinic free of invented equipment

## `apps/web/src/lib/tour/tier5StandardCabinsFidelity.test.ts`

- the Tier 5 standard-cabin plan > keeps twelve forward cabins with one plan bed and cupboard each

## `apps/web/src/lib/tour/tierQualityIntegration.test.ts`

- deck condition quality integration > allocates no condition, halo or flicker buffers on low

## `apps/web/src/lib/tour/tierRoomDetails.test.ts`

- manga details outside the princely apartments > keeps Queen Unma’s crib, mobile and formal salon on Tier 1

## `apps/web/src/lib/tour/tierSignature.test.ts`

- the sensory signature of a deck > gets rougher, dirtier and more crowded towards the keel

## `apps/web/src/lib/tour/tierTransition.test.ts`

- the eye crossing a deck seam > flares while climbing into a brighter register and returns to neutral

## `apps/web/src/lib/tour/tourFoley.test.ts`

- Free life spatial cues > starts on a foot contact and stays quiet on held frames

## `apps/web/src/lib/tour/tourSecrets.test.ts`

- references veiled with In > validates every location, character and canon label in the authored registry

## `apps/web/src/lib/tour/tserriednichRoomView.test.ts`

- Tserriednich’s apartment against the training panels > keeps a valid walked plan and distinguishes panel props from seven reconstructed rooms

## `apps/web/src/lib/tour/tserriednichRoute.test.ts`

- the chapters 418–420 walk > only names spaces that exist in the walkable ship

## `apps/web/src/lib/tour/tubeppaView.test.ts`

- Tubeppa’s apartment against the workstation panels > keeps a valid walked plan and distinguishes panel props from seven reconstructed rooms

## `apps/web/src/lib/tour/tysonView.test.ts`

- Tyson’s apartment against the salon panels > keeps a valid walked plan and distinguishes panel props from seven reconstructed rooms

## `apps/web/src/lib/tour/visibility.test.ts`

- the door graph > is symmetric: a door is a door from either side
- what is drawn from where the visitor stands > always holds the room underfoot and everything it opens onto

## `apps/web/src/lib/tour/visitCinema.test.ts`

- wayfinding > lists walkable distances through the aisles and around the furniture
- camera links > keeps the lens on a shared link, drops stale magnification on reset
- panoramic tour > waits for the stage, pans over twelve seconds and stops on pause

## `apps/web/src/lib/tour/visitPreferences.test.ts`

- visit styles > lets an explicit arrow choice outlive a change of mode

## `apps/web/src/lib/tour/visitWalk.test.ts`

- walking by destination > routes around an obstacle and rejects a sealed destination
- camera link > keeps the active event, precise position and orientation after leaving a manga angle

## `apps/web/src/lib/tour/vvipRecreationView.test.ts`

- VVIP recreation hall reconstructed from chapter 419 > satisfies the shared blueprint invariants for VVIP recreation hall and gallery

## `apps/web/src/lib/tour/walkPose.test.ts`

- walk frame time > uses the full frame interval at normal frame rates

## `apps/web/src/lib/tour/walkPostEffects.test.ts`

- temporal sampling during the walk and Melody’s concert > resumes accumulation after the concert when the camera is still

## `apps/web/src/lib/tour/walkTargets.test.ts`

- where the walk opens for a location on the map > answers what spaceForLocation would have answered, for every slug it holds

## `apps/web/src/lib/tour/warehouseView.test.ts`

- the Tier 5 Cha-R Warehouse reconstructed from chapters 378, 379 and 380 > satisfies the shared blueprint invariants for the warehouse

## `apps/web/src/lib/tour/wobleFurniture.test.ts`

- Suite 1014 furniture > keeps the six chair frames inside their footprints and on the floor

## `apps/web/src/lib/tour/wobleSwaddle.test.ts`

- Woble carried in the Tour > uses the film head, blanket and pose in the Zhang Lei audience

## `apps/web/src/lib/tour/wobleView.test.ts`

- Woble’s apartment against the reception and bedroom panels > keeps a valid walked plan and distinguishes panel props from three reconstructed rooms

## `apps/web/src/lib/tour/xiYuOfficeFidelity.test.ts`

- the published Xi-Yu office plan > keeps its guarded entrance and sole plan table

## `apps/web/src/lib/tour/zhangLeiApartmentView.test.ts`

- Zhang Lei’s complete apartment > keeps every room’s furniture on a valid shared plan, with honest reconstruction provenance

## `apps/web/src/lib/tour/zhangLeiView.test.ts`

- state dining room of Prince Zhang Lei reconstructed from chapter 365 > satisfies the shared blueprint invariants for Room 1003 state dining

## `apps/web/src/lib/voyage/hatsu/baySimulation.test.ts`

- Free targeting in the launch bay > associates every generated profile with a scene and every authored action with an entity

## `apps/web/src/routes/abilities/[slug]/page.server.test.ts`

- ability detail publication boundary > withholds undated prose, aliases and ownership when opened from capped search

## `apps/web/src/routes/abilities/catalogue.test.ts`

- ability archive > finds a localized profile by accentless text, source and rule

## `apps/web/src/routes/abilities/page.server.test.ts`

- the abilities page and the reader who asked not to be spoiled > lists the whole catalogue when no cap is set

## `apps/web/src/routes/ar/black-whale/tour/atlas.test.ts`

- Arabic tier and landmark guides > exposes five tiers and 24 distinct editorial pages in all public indexes

## `apps/web/src/routes/ar/black-whale/tour/variants.test.ts`

- Arabic tour variants > exposes six alternative phrasings with one existing answer per question

## `apps/web/src/routes/black-whale/map/server.test.ts`

- International ship maps > exposes 13 canonical pages with reciprocal alternates and matching text documents

## `apps/web/src/routes/black-whale/server.test.ts`

- Black Whale editions > exposes just the translated pages in the sitemap and discovery documents

## `apps/web/src/routes/characters/Portrait.test.ts`

- personnages – portraits > keeps the original indicative Morrissey portrait on both surfaces

## `apps/web/src/routes/characters/directory.test.ts`

- character directory > renders the selected page and portraits before the browser restores preferences
- position on the Black Whale > ignores flashbacks and observations after the selected chapter

## `apps/web/src/routes/characters/model/clash.test.ts`

- character model sources > covers the fighters and assists by model identity, with palettes only on playable fighters
- character model sources > includes every visual edition with a costume in both modes and groups shared labels

## `apps/web/src/routes/characters/model/wardrobe.test.ts`

- character model wardrobe > groups matching editions and keeps Feitan’s armour as a distinct outfit

## `apps/web/src/routes/characters/page.server.test.ts`

- the character registry spoiler boundary > previews a search result only when its identity is readable

## `apps/web/src/routes/community/community.test.ts`

- community lounge > keeps projected room labels clear of the mobile title without dropping their anchors

## `apps/web/src/routes/compare/page.server.test.ts`

- /compare spoiler projection > distinguishes a ceiling of zero and validates query selections before reading any state

## `apps/web/src/routes/discover/feed/feed.test.ts`

- Discover > ignores malformed settings

## `apps/web/src/routes/investigation/[caseId]/page.server.test.ts`

- investigation case spoiler boundary > opens a case when the reader reached its required chapter

## `apps/web/src/routes/journeys/reader.test.ts`

- journey reader > keeps Ship and the Timeline on the same event, with a real location on the right tier

## `apps/web/src/routes/journeys/reading.test.ts`

- following a witness > resolves both kinds of choices to the announced scene and respects the cap

## `apps/web/src/routes/journeys/track.test.ts`

- guided journeys > uses the same room and event for the guide, the viewport and the full walk
- guided scene staging > distinguishes the class, the boundary and the two public answers
- journey continuity > uses the witness-specific still in the scene and resume preview

## `apps/web/src/routes/my-maps/advanced.test.ts`

- layer data > renames typed fields together with their conditional legend and validates all stored cells
- Ship investigation > syncs one layer, keeps user notes and manual pins and can be undone as a unit

## `apps/web/src/routes/my-maps/editing.test.ts`

- editing a personal map > coalesces typing but preserves the saved version on both sides of undo
- finding places > finds a room across decks, in either language, without accents
- chart camera > keeps the cursor over the same point during zoom

## `apps/web/src/routes/my-maps/evolution.test.ts`

- cartography > regroups nearby points according to their screen coordinates without losing coincident pins
- chronology and sharing > filters by occurrence only after enforcing the actual reveal
- table and narrative media > renames and removes fields across layers in one undoable edit

## `apps/web/src/routes/my-maps/layers.test.ts`

- Layered maps > migrates saved maps and map1 links, retaining visibility, notes and coordinates

## `apps/web/src/routes/my-maps/studio.test.ts`

- Investigations > serializes sources and evidence and preserves separate visibility thresholds
- Selection and local storage > moves a mixed selection as one undoable edit
- Pin CSV > round trips quotes, Unicode, multi-line notes and formula-like input

## `apps/web/src/routes/nen-academy/academy.test.ts`

- Nen Academy > preserves one native type at midpoint and independent proficiency

## `apps/web/src/routes/nen-archive/catalogue.test.ts`

- NenDex catalogue > keeps every model and entry, including the three archive categories

## `apps/web/src/routes/news/journal.test.ts`

- Hunter News > has dated, bilingual stories with distinct links, local artwork and named external sources

## `apps/web/src/routes/questions/model.test.ts`

- Questions catalogue > exposes every published question once, grouped and searchable by its editorial alias

## `apps/web/src/routes/relationships/advanced.test.ts`

- dated research > distinguishes an explicit gap in knowledge from missing testimony in either language

## `apps/web/src/routes/relationships/atlas/graph.test.ts`

- evidence graph > applies the same evidence and chapter limits on both sides of a waypoint

## `apps/web/src/routes/relationships/explorer.test.ts`

- faction explorer > only serializes people, identities and evidence known at the stricter reading limit

## `apps/web/src/routes/results/conversation/reader.test.ts`

- Sillage assistant > uses the last named subject and its date for a follow-up

## `apps/web/src/routes/results/page.server.test.ts`

- submitted home search > interprets a natural-language request without a question mark

## `apps/web/src/routes/results/room/motion.test.ts`

- bartender motion > keeps both limb lengths constant even beyond the reach of either hand

## `apps/web/src/routes/search/server.test.ts`

- global search boundary > takes the cap from the HttpOnly cookie, ignoring body and query claims

## `apps/web/src/routes/ship/shipDelta.test.ts`

- adjacent ship event delta > reports movement, appearance, disappearance and death without stable rows

## `apps/web/src/routes/ship/shipPage.server.test.ts`

- the event-specific ship loader > keeps the catalog in the layout and returns only event-specific data
- the localized ship page loader > merges inherited layout translations with translations derived from page data
- ship movement history > does not fetch positions for hidden bodies, even with a direct URL
- scene comparison and encounter evidence > filters both snapshots before naming movements

## `apps/web/src/routes/ship/shipUrlState.test.ts`

- ship URL state > reads valid spatial and filter state without accepting unknown values

## `apps/web/src/routes/shorts/programme.test.ts`

- Shorts programme > respects chapter limits in saved items, suggestions and search

## `apps/web/src/routes/sitemap.xml/server.test.ts`

- discovery documents > publishes each public analysis and the Greed Island demo once per language

## `apps/web/src/routes/spoiler-limit/spoiler-limit.test.ts`

- POST /spoiler-limit > returns to the localized guide if a new limit hides the open chapter

## `apps/web/src/routes/theories/gallery/gallery.test.ts`

- creator gallery > keeps the walker between profiles but resets on leaving the gallery

## `apps/web/src/routes/theories/scoreHistory.test.ts`

- Score history > retains zero, clips future changes and leaves unscored gaps

## `apps/web/src/routes/theories/workspace/library.test.ts`

- Theory workspace > only uses a character as a shortcut when it identifies a single visible theory

## `apps/web/src/routes/theories/workspace/panels.test.ts`

- Theory workspace panels > only opens a secondary view when requested

## `apps/web/src/routes/timeline/archiveReferences.test.ts`

- timeline source anchors > creates only missing anchors, including when a chapter also has ship events

## `apps/web/src/routes/timeline/explore.test.ts`

- scale of the voyage > restores the full date when the story jumps back or crosses an uncertain day
- comparison navigation > retains the nearest matching scene on the same day and traverses shared scenes
- illustrated timeline > only links simultaneous scenes with an explicitly stated instant

## `apps/web/src/routes/timeline/lanes.test.ts`

- parallel reading limits > does not include hidden lanes, titles or either end of a hidden crossing

## `apps/web/src/routes/timeline/navigation.test.ts`

- voyage navigation > uses the noon departure and the midnight rollover

## `apps/web/src/routes/timeline/scenePresence.test.ts`

- verified scenes from Ship > distinguishes callers in separate rooms and the group meeting Zhang Lei

## `apps/web/src/routes/timeline/timelineArt.test.ts`

- timeline illustration > emphasizes an identified event with a room and named cast only

## `apps/web/src/routes/timeline/tracks.test.ts`

- parallel journeys > validates a comparison against disclosed participants in the requested order

## `apps/web/src/routes/tour/meteor-city/thirdPerson.test.ts`

- child avatar > uses the physical state before ground speed

## `apps/web/src/routes/tour/meteor-city/walking.test.ts`

- Meteor City on foot > connects every model to the market street
- off-trail collisions on the actual models > walks ten metres into the trees and follows uneven ground

## `apps/web/src/routes/tour/modes/games.test.ts`

- game catalogue > filters a saved collection and its history through the current chapter
- private lobbies > preserves the Clash join fragment while translating only the route
- game saves > reads goals from existing game results and does not rewrite any save

## `apps/web/src/routes/tour/sources/indexer.test.ts`

- Sources shared catalogue > indexes real spaces and structures exactly once

## `apps/web/ui-tests/fighting-hisoka-machi-video/demo.test.ts`

- Hisoka versus Machi video choreography > records the confirmed routes used in the vertical edit

## `apps/web/ui-tests/fighting-motion/motionLab.test.ts`

- motion lab timeline > maps every frame to the authored combat phase

## `packages/ability-modules/test/action-matrix.spec.ts`

- each action in the catalogue, on canon and simulation branches > exercises all 85 modules

## `packages/ability-modules/test/bungee-gum.spec.ts`

- Bungee Gum ability contract > uses the same conditions to plan and execute an activation

## `packages/ability-modules/test/canon-limits.spec.ts`

- Bungee Gum, as the module enforces it > lets a detached filament hold at ten metres

## `packages/ability-modules/test/catalogue-canon.spec.ts`

- one canonical action per Hatsu > covers exactly the catalogue once

## `packages/ability-modules/test/chapter-variants.spec.ts`

- chapter-specific variants > ch. 406 — retries use the same number and spend the daily balance
- target continuity across variants > keeps the original scout and only records confirmed subjects in its room

## `packages/ability-modules/test/common-engine.spec.ts`

- active constraints and surveillance > prevents a bound actor from casting until released

## `packages/ability-modules/test/contagion-progression.spec.ts`

- Contagion progression after Morena’s table > requires the witnessed murder and creates the local member only once

## `packages/ability-modules/test/damage-sweet-home.spec.ts`

- Damage: Sweet Home > uses both hands at the moment of impact for damage dealt to another target

## `packages/ability-modules/test/every-module.spec.ts`

- every ability module, on every action it offers > offers more than one action to test

## `packages/ability-modules/test/identity-and-network.spec.ts`

- Grimmel the Dissonance > swaps two consciousnesses in a single indivisible activation
- Contagion > refuses an infection until the three canonical conditions are met

## `packages/ability-modules/test/kurapika-chain.spec.ts`

- Emperor Time > prices an activation in hours of life and accumulates them
- Holy Chain > soigne un garde blessé (ch. 380)

## `packages/ability-modules/test/morena-game.spec.ts`

- opening the negotiation > puts twelve cards on the table and says what the rules are
- one move, one event > spends a question and writes the whole hand back
- the branch, replayed > reduces a whole negotiation and leaves the hand readable in world state
- what the game hands back to the infection > ticks the first condition when the hand was won, and only then
- the game on the action wheel > offers every move the negotiation has

## `packages/ability-modules/test/p2-modules.spec.ts`

- Benjamin Baton > declares a roster the world engine inherits from without a further action
- Cross Game > will not restrain somebody who was never warned
- Sun and Moon > keeps its marks alive after their creator dies
- Guardian coins > resets the accrued value when the coin changes hands
- Love Dial 6700 > reports proximity without moving the target
- Silent Majority > says its user is unknown without blocking the ability

## `packages/ability-modules/test/p3-modules.spec.ts`

- catalogue coverage > gives every module a manifest, a UI key and an interaction contract
- Double Machine Gun > states the mutilation as a condition and a price
- Gallery Fake > creates a copy that dies with the day and with its creator
- Body and Soul > separates what the body answers from what the mouth claimed
- Saiyu — three monkeys > cuts one perception channel per monkey

## `packages/ability-modules/test/positiveTransitions.spec.ts`

- target continuity and cost of a successful variant > Phinks can release one full rotation once

## `packages/ability-modules/test/references.spec.ts`

- Chapter references and sequenced casts > 364 — Air Blow cannot dispel another effect

## `packages/ability-sdk/test/ability-sdk.spec.ts`

- condition builders > reports UNKNOWN rather than guessing when there is no world state
- effect builders > keeps the order and complete output of every combined effect

## `packages/ability-sdk/test/uses.spec.ts`

- grammaire d’emploi > preserves structured canon sources without parsing free text

## `packages/canon-compiler/test/arena-contracts.spec.ts`

- compiling the arena contracts > joins the module contract to the id the arena selects it by

## `packages/canon-compiler/test/coverage.spec.ts`

- appearances the map has to cover > accepts a passenger whose presence spans the chapter they appear in
- what the projection wrote > refuses a presence parked on a deck

## `packages/canon-compiler/test/decisions.spec.ts`

- chapter references > reads a bare chapter and a pinned event
- death > reads the chapter a character dies in
- how firmly a position may be drawn > marks a databook room as a deduction
- the shape of a record > grades importance by canon status
- resolving a room name > numbers the princes by their sector rooms

## `packages/canon-compiler/test/earth-atlas.spec.ts`

- Hunter Earth editorial atlas > retains unresolved places and never fabricates ship coordinates
- coastline regression checks > round trips the southern edge
- coastline regression checks > separates boundary from interior

## `packages/canon-compiler/test/geography.spec.ts`

- Hunter Earth editorial import > retains the original identifiers plus discoveries
- geography primitives > checks image dimensions and extent

## `packages/canon-compiler/test/hatsu-registry.spec.ts`

- compiling the hatsu registry > joins the catalogue, the owner and the module presentation

## `packages/canon-compiler/test/hatsu-skeleton.spec.ts`

- the locale skeleton > says nothing when the catalogue is complete

## `packages/canon-compiler/test/hunterpedia.spec.ts`

- reading the markup > strips links, refs and bold down to the sentence
- the post is not the employer > reads the prince someone is stationed with
- dating a debut > prefers a chapter the character is shown in over one they are named in
- a chapter cast list > reads one entry per bullet, ignoring everything else
- matching a name to a catalogue entry > ignores accents, punctuation and case
- adding the passengers the catalogue is missing > skips whoever is already known under any name
- enriching a template entry > files the employer and stations the body in the prince it guards

## `packages/canon-compiler/test/map-events.spec.ts`

- map event index > chooses the earliest ordinal when chapter sequences are tied

## `packages/canon-compiler/test/presence-choice.spec.ts`

- picking the presence a catalogue position means > has nothing to pick from an empty history

## `packages/canon-compiler/test/publication.spec.ts`

- canon publication > marks SQL unavailable while the compiler runs and commits readiness under the lock

## `packages/canon-compiler/test/recent-chapters.spec.ts`

- the 411–420 publication batch > keeps every released chapter in both the catalogue and the event log

## `packages/canon-compiler/test/trajectory-audit.spec.ts`

- trajectory evidence > does not turn a legacy handoff, explicit end or open leg into attested continuity

## `packages/canon-compiler/test/trajectory-map.spec.ts`

- legacy map projection > keeps handoffs, declared ends and unbounded last positions independent of sightings

## `packages/canon-compiler/test/voyage-chronology.spec.ts`

- French volumes 34–38, in voyage order > keeps printed times distinct from the events they help date
- Chapters 401–420, in voyage order > places the flashback and the morning class before the procession

## `packages/canon-compiler/test/voyage-concordance.spec.ts`

- voyage clock and chapter concordance > covers each chapter scene once, including undated scenes, and preserves its links

## `packages/canon-engine/src/timeline/affiliations.test.ts`

- activeFactionTypesAt > includes a membership already started and not yet ended

## `packages/canon-engine/src/timeline/presence.test.ts`

- latestPresencePerEntity > leaves one presence per entity untouched

## `packages/canon-engine/src/timeline/selection.test.ts`

- selectEvent > selects by event id
- readLegacySequence > reads an integer

## `packages/canon-engine/src/timeline/snapshot.test.ts`

- resolveVisibleBodyIds > keeps the bodies of visible characters
- filterPresencesByBodies > keeps only presences of visible bodies
- buildCanonicalPositions > keys a position by the owner of the occupied body

## `packages/canon-engine/src/timeline/snapshotStore.test.ts`

- the snapshot store > answers a point it has already been asked

## `packages/canon-engine/test/flashback.spec.ts`

- flashback chronology > orders an event by occurrence rather than its revealing chapter

## `packages/canon-engine/test/identity-engine.spec.ts`

- IdentityEngine.resolveIdentity > reports an empty body as perceived by its original owner
- IdentityEngine.findBodyOf > returns the body a consciousness currently occupies

## `packages/canon-engine/test/knowledge-engine.spec.ts`

- KnowledgeEngine.getKnowledgeOf > returns what the observer knows at that point
- KnowledgeEngine.getBeliefsOf > returns a belief that still holds, false or not
- KnowledgeEngine with a separate revelation horizon > keeps beliefs and acquisitions revealed later out of a capped perspective

## `packages/canon-engine/test/perspective-engine.spec.ts`

- PerspectiveEngine spoiler handling > refuses to build a perspective past the reader’s limit
- PerspectiveEngine subjective facts > hides a true fact the observer does not know
- PerspectiveEngine direct perception > sees the bodies sharing its location

## `packages/canon-engine/test/post-mortem.spec.ts`

- post-mortem invariant > ends the effects a dead source was sustaining
- effect state and counters > moves an effect from dormant to triggered and records the end
- ability revocation > takes an ability away from its owner
- Gyo and apparent identity > hides a masked effect from a character and shows it under Gyo

## `packages/canon-engine/test/spoiler.spec.ts`

- Spoiler Engine > filterVisible > should remove entities that appear after maxChapter
- filterTemporalRecords > should remove records originating from events after maxChapter
- maskFutureEnds > should mask the untilEvent if it occurs after maxChapter

## `packages/canon-engine/test/world-engine.spec.ts`

- world engine > builds a global cursor across chapter-local sequences

## `packages/canon-engine/test/world-state.spec.ts`

- TimelineEngine.getWorldState visibility > refuses a point it cannot resolve
- TimelineEngine.getWorldState temporal records > keeps an open-ended presence
- TimelineEngine.getWorldState query bounds > bounds every table it reads by the revealed chapter

## `packages/contracts/test/canon-lint.spec.ts`

- the archive as it stands > parses
- unique-ids > refuses two characters with the same id
- references-resolve > refuses an ability whose owner is not a character
- chapter-references-are-well-formed > accepts the explicit ch-unknown
- nen-conduct-is-coherent > refuses snapshots written out of chronological order
- events-are-ordered > refuses two events in the same place in the story
- ranked-claims-cite-a-source > refuses a panel-ranked space with no source
- structures-fit-their-space > refuses a structure that reaches through the ceiling
- links-join-real-spaces > refuses a door to nowhere
- positions-name-a-room > refuses a passenger standing on a bare deck
- spoiler-coverage > refuses an undated character that is not a databook entry
- trajectories-reach-the-ship > refuses a leg the blueprint has no room under
- placed-bodies-declare-a-role > refuses a placed body with no role to dress it in
- nen-claims-say-what > refuses an aura claimed with neither a category nor a confirmation
- guardian-beasts-are-sourced > refuses a beast sourced past the end of the arc
- what the schemas are allowed to drop > keeps the fields the voyage clock reads
- likeness-names-somebody-real > refuses a likeness for somebody the catalogue has never heard of
- likeness-covers-the-roster > refuses an annexe A id that is neither declared nor deferred
- what a likeness may and may not say > accepts bounded silhouette proportions and rejects invented posture names

## `packages/contracts/test/editorial.spec.ts`

- editorial consistency > rejects gaps inside the indexed range, including the negotiation

## `packages/domain/src/voyage-clock.test.ts`

- the voyage scale > counts the departure day as day 1, from noon
- bracketing > leaves a stated time exactly where canon puts it
- curated chronology > orders by chapter and sequence by default
- voyage membership > starts at the horn and skips the flashbacks

## `packages/domain/test/ordering.spec.ts`

- compareEventOrder > orders by chapter first when no ordinals are known
- isRevealed > reveals an event at or before the reader is
- isActiveAt > holds from the event that opens it
- isActiveAt with an explicit reveal limit > defaults to the target event’s own chapter

## `packages/nen-engine/test/categories.spec.ts`

- Nen category resolver > follows the hexagon without inventing abilities

## `packages/nen-engine/test/engine.spec.ts`

- NenEngine.getActiveAbilities > derives one activation per ability still standing
- NenEngine.buildActionWheel > merges every ability the actor owns, not only the one in context
- NenEngine.explainAction > explains a base action with the predicate that gates it

## `packages/nen-engine/test/guard.spec.ts`

- shared guard contract > accepts only readable blocked impacts inside the six-frame window

## `packages/nen-engine/test/presentation.spec.ts`

- shared Nen presentation > defines one complete audiovisual signature per technique

## `packages/nen-engine/test/runtime.spec.ts`

- parseNenActionRequest > accepts a well-formed action
- NenRuntime.listAbilities > exposes the catalogue with owner renamed for the UI
- NenRuntime context building > grants the actor the ability it canonically owns
- NenRuntime.execute > refuses an ability with no registered module

## `packages/nen-engine/test/techniques.spec.ts`

- standard Nen techniques > starts in Ten and Zetsu closes every aura-fed technique

## `packages/simulation-engine/test/ai.spec.ts`

- strategy AI > resolves a character membership to the body tracked on the map

## `packages/simulation-engine/test/selective-merge.spec.ts`

- Parallel Future — selective branch merge > replays the predicted window for everyone except the seer

## `packages/simulation-engine/test/store.spec.ts`

- parseCreateSimulationInput > accepts a canonical fork request
- parseSimulationActionInput > rejects an unsupported action type
- SimulationStore.applyAction > rejects a move targeting an entity absent from the branch
- SimulationStore bounds > counts the branch being created or restored towards the 24-resident limit
- simulation replay consistency > refuses a second use of an obsolete plan

## `packages/world-model/test/conflicts.spec.ts`

- resolveObservations for one body > keeps events separate and merges repeated accounts without weighting them

## `packages/world-model/test/encounters.spec.ts`

- physical co-presence > distinguishes co-presence from interaction and does not upgrade a hypothesis
- interventionWindow > reserves both travel legs and the intervention, allowing an exact fit

## `packages/world-model/test/identity.spec.ts`

- resolving character sightings to original bodies > accepts a natural face and the original occupant

## `packages/world-model/test/information.spec.ts`

- information available at a chapter > keeps actors, groups and the reader separate even for a shared fact

## `packages/world-model/test/nen.spec.ts`

- scene-scoped Nen transit > distinguishes launch, passage, and the later proxy without assuming that both twins cross

## `packages/world-model/test/positions.spec.ts`

- positionAt > uses the maximum elapsed voyage time, inclusive, and preserves both references

## `packages/world-model/test/routes.spec.ts`

- ship routes > accepts the exact deadline, reverses ordinary passages and cites a route

## `packages/world-model/test/states.spec.ts`

- statesAt > distinguishes instantaneous evidence from durable hypotheses across all fourteen kinds

## `packages/world-model/test/temporal.spec.ts`

- reader-bounded voyage clock > recomputes bounds before projecting a scene, without exposing future rows or fields

## `packages/world-model/test/topology.spec.ts`

- Black Whale topology > distinguishes the outside, apartment shell and entrance at chapter 363

## `scripts/check-ratchet.test.ts`

- Architecture > keeps applications independent of one another and outside shared packages
- Architecture > requires declared workspace dependencies and their public entry points

## `scripts/combat-reference-compare.test.ts`

- combat reference comparison > accepts identical behavior and reports a separate source change

## `scripts/command-qualification-metrics.test.ts`

- qualification acceptance uses all requested observations > keeps a same-frame RAF timestamp before setup in the first segment

## `scripts/doc-lint.test.ts`

- doc-lint > passes on the real docs tree

## `scripts/doc-stage-pages.test.ts`

- documentation checkout boundaries > visits the current checkout, including hidden docs, but excludes nested repositories

## `scripts/likeness.test.ts`

- every declared likeness is drawable > uses no hairstyle, attire or piece the walk cannot draw

## `scripts/silhouettes.test.ts`

- the Nen creature silhouettes > are the same shapes in the contracts and in the walk

## `scripts/tour-lazy-boundary.test.ts`

- the tour loading boundary > keeps the blueprint-bearing experience out of the route entry

