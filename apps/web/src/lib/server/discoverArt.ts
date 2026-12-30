import catalogue from '$lib/photos/catalogue.json'

// Editorial stills are tied to the chapter in which the scene is visible.
// Unillustrated entries use the ship, never a scene from a later chapter.
const passage = '/voyage/la-traversee-affiche.webp'
const timeline = (name: string) => '/photos/timeline/' + name + '.webp'
const journey = (name: string) => '/photos/journeys/' + name + '.webp'
const film = (name: string) => '/cinema-media/' + name + '.jpg'
const rooms: Record<number, string> = {
  360: 'woble-living-phone-wall',
  361: 'woble-floor',
  362: 'tyson-living-audience',
  363: 'benjamin-living-guards',
  364: 'benjamin-living-mural',
  365: 'tubeppa-living-workstation',
  366: 'vvip-corridor',
  367: 'woble-reverse',
  368: 'momoze-bedroom-canopy',
  371: 'central-dining-hall-troupe',
  372: 'jail-cell',
  374: 'kacho-living-homework',
  375: 'marayam-games',
  376: 'court-bench',
  377: 'central-dining-hall-troupe',
  378: 'cha-r-post',
  380: 'police-atrium-double-page',
  381: 'fugetsu-living-reconstruction',
  382: 'halkenburg-living-cleared',
  384: 'cha-r-cctv-monitor-room',
  386: 'vvip-corridor',
  389: 'camilla-untouchables-circle',
  390: 'zhanglei-living-reconstruction',
  391: 'standard-three',
  392: 'standard-three',
  393: 'cha-r-watch',
  394: 'room-3101',
  398: 'room-3101',
  400: 'court-bench',
  402: 'fugetsu-living-reconstruction',
  403: 'court-bench',
  404: 'halkenburg-living-cleared',
  406: 'cabins-five',
  407: 'heilly-table',
  408: 'heilly-table',
  409: 'heilly-table',
  411: 'benjamin-living-guards',
  412: 'court-bench',
  413: 'vvip-corridor',
  414: 'luzurus-living-sofa',
  415: 'woble-wide',
  416: 'benjamin-living-mural',
  417: 'hospital-central-clinic',
  418: 'tserriednich-salon-seating',
  419: 'casino-gaming-terraces',
}
const scenes: Record<number, string> = {
  369: 'nen-lessons-1',
  370: 'silent-majority-2',
  373: 'camilla-2',
  379: 'luini-1',
  383: 'melody-1',
  385: 'theta-1',
  387: 'theta-3',
  388: 'nen-lessons-4',
  399: 'heil-ly-2',
  401: 'longhi-2',
  405: 'hisoka-1',
  410: 'morena-3',
  420: 'casino-2',
}
export function chapterArt(chapter: number) {
  if (rooms[chapter]) return timeline(rooms[chapter])
  if (scenes[chapter]) return journey(scenes[chapter])
  if (chapter === 397) return film('meteor-city')
  return passage
}

const portraits = new Set(catalogue.portraits)
const subjects: [string, number, string][] = [
  ['morena-prudo', 410, film('morenas-game')],
  ['borksen', 410, journey('morena-3')],
  ['prince-halkenburg', 382, timeline('halkenburg-living-cleared')],
  ['sarasa', 397, film('meteor-city')],
  ['prince-tserriednich', 385, journey('theta-1')],
  ['prince-benjamin', 363, timeline('benjamin-living-guards')],
  ['kaiser', 383, journey('melody-1')],
  ['hisoka', 405, journey('hisoka-1')],
  ['chrollo-lucilfer', 397, film('meteor-city')],
  ['kurapika', 369, journey('nen-lessons-4')],
  ['prince-woble', 359, timeline('woble-wide')],
  ['longhi', 401, journey('longhi-2')],
  ['prince-fugetsu', 374, timeline('fugetsu-living-reconstruction')],
]
export function theoryArt(actors: string[], chapter: number) {
  const match = subjects.find(([id, min]) => chapter >= min && actors.includes(id))
  if (match) return match[2]
  const actor = actors.find((id) => portraits.has(id))
  return actor ? '/photos/portraits/' + actor + '.webp' : passage
}
