export const continuation = process.argv.includes('--continuation')

export const confrontation = process.argv.includes('--confrontation')

export const bikeArrival = process.argv.includes('--bike-arrival')

export const secondTape = process.argv.includes('--second-tape')

export const rizole = process.argv.includes('--rizole')

export const oath = process.argv.includes('--meteor-oath')

export const playback = process.argv.includes('--first-playback')

export const rangers = process.argv.includes('--clean-rangers')

export const invitation = process.argv.includes('--sunday-invitation')

export const firstScript = process.argv.includes('--first-script')

export const cometReturn = process.argv.includes('--comet-return')

export const liveDub = process.argv.includes('--live-dub-start')

export const breakdown = process.argv.includes('--projection-breakdown')

export const projection = process.argv.includes('--projector-start')

export const intervention = process.argv.includes('--salassa-intervenes')

export const screening = process.argv.includes('--screening-day')

export const recording = process.argv.includes('--before-recording')

export const founding = process.argv.includes('--founding')

export const leadership = process.argv.includes('--leadership')

export const troupeDecision = process.argv.includes('--troupe-decision')

export const threeYears = process.argv.includes('--three-years')

export const vigil = process.argv.includes('--vigil')

export const discovery = process.argv.includes('--discovery')

export const forestSearch = process.argv.includes('--forest-search')

export const searchCall = process.argv.includes('--search-call')

export const absence = process.argv.includes('--salassa-absence')

export const dream = process.argv.includes('--troupe-dream')

export const beginnings = process.argv.includes('--troupe-beginnings')

export const courtyardAfter = process.argv.includes('--after-screening')

export const finale = process.argv.includes('--mission-finale')

export const reprise = process.argv.includes('--mission-live')

export const resumption = process.argv.includes('--mission-resumption')

const segments = [
  [founding, 970, '--founding'],
  [leadership, 920, '--leadership'],
  [troupeDecision, 870, '--troupe-decision'],
  [threeYears, 820, '--three-years'],
  [vigil, 770, '--vigil'],
  [discovery, 720, '--discovery'],
  [forestSearch, 670, '--forest-search'],
  [searchCall, 620, '--search-call'],
  [absence, 570, '--salassa-absence'],
  [dream, 520, '--troupe-dream'],
  [beginnings, 470, '--troupe-beginnings'],
  [courtyardAfter, 420, '--after-screening'],
  [finale, 400, '--mission-finale'],
  [reprise, 380, '--mission-live'],
  [resumption, 360, '--mission-resumption'],
  [liveDub, 340, '--live-dub-start'],
  [breakdown, 320, '--projection-breakdown'],
  [projection, 300, '--projector-start'],
  [intervention, 280, '--salassa-intervenes'],
  [screening, 260, '--screening-day'],
  [recording, 240, '--before-recording'],
  [cometReturn, 220, '--comet-return'],
  [firstScript, 200, '--first-script'],
  [invitation, 180, '--sunday-invitation'],
  [rangers, 160, '--clean-rangers'],
  [playback, 140, '--first-playback'],
  [oath, 120, '--meteor-oath'],
  [rizole, 100, '--rizole'],
  [secondTape, 80, '--second-tape'],
  [bikeArrival, 60, '--bike-arrival'],
  [confrontation, 40, '--confrontation'],
  [continuation, 20, '--continuation'],
]

export const segment = segments.find(([selected]) => selected)

export const flashback = segment || process.argv.includes('--flashback')

export const demo = flashback
  ? 'demos/sarasa/meteor-city/opening.html'
  : 'demos/sarasa/formation-395-tour.html'

const first = 'Meteor-City-La-Trouvaille-20s-Survol-Kokoro-EN'

const follow = 'Meteor-City-L-Arrivee-D-Uvo-20-40s-V5-Kokoro-EN'

const next = 'Meteor-City-Le-Face-A-Face-40-60s-V5-Kokoro-EN'

const bike = 'Meteor-City-La-Moto-De-Phinks-60-80s-V3-Kokoro-EN'

const church = 'Meteor-City-La-Seconde-Cassette-80-100s-V2-Kokoro-EN'

const priest = 'Meteor-City-Le-Pere-Rizole-100-120s-Kokoro-EN'

const pledge = 'Meteor-City-Le-Serment-120-140s-V2-Kokoro-EN'

export const stem = founding
  ? 'Meteor-City-Le-Poids-Du-Choix-970-1020s-Kokoro-EN'
  : leadership
    ? 'Meteor-City-Le-Premier-Chef-920-970s-Kokoro-EN'
    : troupeDecision
      ? 'Meteor-City-Le-Choix-De-La-Troupe-870-920s-Kokoro-EN'
      : threeYears
        ? 'Meteor-City-Trois-Ans-820-870s-Kokoro-EN'
        : vigil
          ? 'Meteor-City-La-Veillee-De-Salassa-770-820s-Kokoro-EN'
          : discovery
            ? 'Meteor-City-La-Decouverte-720-770s-Kokoro-EN'
            : forestSearch
              ? 'Meteor-City-La-Foret-Sous-La-Pluie-670-720s-Kokoro-EN'
              : searchCall
                ? 'Meteor-City-L-Appel-Aux-Recherches-620-670s-Kokoro-EN'
                : absence
                  ? 'Meteor-City-L-Absence-De-Salassa-570-620s-Kokoro-EN'
                  : dream
                    ? 'Meteor-City-Le-Reve-De-La-Troupe-520-570s-Kokoro-EN'
                    : beginnings
                      ? 'Meteor-City-Les-Debuts-De-La-Troupe-470-520s-Kokoro-EN'
                      : courtyardAfter
                        ? 'Meteor-City-Apres-La-Projection-420-470s-Kokoro-EN'
                        : finale
                          ? 'Meteor-City-Victoire-Des-Power-Cleaners-400-420s-Kokoro-EN'
                          : reprise
                            ? 'Meteor-City-La-Mission-En-Direct-380-400s-Kokoro-EN'
                            : resumption
                              ? 'Meteor-City-La-Reprise-De-La-Mission-360-380s-Kokoro-EN'
                              : liveDub
                                ? 'Meteor-City-Kuroro-Prend-Le-Micro-340-360s-V2-Kokoro-EN'
                                : breakdown
                                  ? 'Meteor-City-La-Panne-De-La-Projection-320-340s-Kokoro-EN'
                                  : projection
                                    ? 'Meteor-City-L-Allumage-Du-Projecteur-300-320s-Kokoro-EN'
                                    : intervention
                                      ? 'Meteor-City-Salassa-Prend-La-Main-280-300s-V2-Kokoro-EN'
                                      : screening
                                        ? 'Meteor-City-Le-Jour-De-La-Projection-260-280s-Kokoro-EN'
                                        : recording
                                          ? 'Meteor-City-Avant-Le-Premier-Enregistrement-240-260s-V2-Kokoro-EN'
                                          : cometReturn
                                            ? 'Meteor-City-Retour-A-La-Comete-220-240s-V2-Kokoro-EN'
                                            : firstScript
                                              ? 'Meteor-City-Le-Premier-Scenario-200-220s-V2-Kokoro-EN'
                                              : invitation
                                                ? 'Meteor-City-Le-Rendez-Vous-Du-Dimanche-180-200s-V2-Kokoro-EN'
                                                : rangers
                                                  ? 'Meteor-City-Les-Clean-Rangers-160-180s-V2-Kokoro-EN'
                                                  : playback
                                                    ? 'Meteor-City-La-Premiere-Lecture-140-160s-Kokoro-EN'
                                                    : oath
                                                      ? pledge
                                                      : rizole
                                                        ? priest
                                                        : secondTape
                                                          ? church
                                                          : bikeArrival
                                                            ? bike
                                                            : confrontation
                                                              ? next
                                                              : continuation
                                                                ? follow
                                                                : flashback
                                                                  ? first
                                                                  : 'Chapitre-395-Ouverture-Tour'
