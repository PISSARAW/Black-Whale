// Tiles in specimens.webp are renders of the original NenDex models.
// Use stable IDs so a reordered catalogue cannot show the wrong model.
const tiles = [
  'nasubi-guardian-spirit-beast',
  'bandits-secret',
  'black-voice',
  'lovely-ghostwriter',
  'rihan-predator',
  'benjamin-guardian-spirit-beast',
  'halkenburg-guardian-spirit-beast',
  'tserriednich-guardian-spirit-beast',
  'tserriednich-parallel-future-beast',
  'camilla-guardian-spirit-beast',
  'tubeppa-guardian-spirit-beast',
  'zhang-lei-guardian-spirit-beast',
  'tyson-guardian-spirit-beast',
  'luzurus-guardian-spirit-beast',
  'sale-sale-guardian-spirit-beast',
  'momoze-guardian-spirit-beast',
  'marayam-guardian-spirit-beast',
  'cats-name',
  'stealth-dolphin',
  'cookie-chan',
  'silent-majority-blood-snakes',
  'momoze-nen-spider',
  'blinky',
  'dowsing-chain',
  'judgment-chain',
  'melody-flute',
  'moonlight-act-contract',
  'magical-worm',
  'fun-fun-cloth',
  'pain-packer-armour',
  'bonolenov-jupiter',
  'indoor-fish',
  'secret-window',
  'without-you',
  'biohazard-animal-object',
  'lsdf',
]

export function specimenPosition(id: string) {
  const slot = tiles.indexOf(id)
  return slot < 0 ? undefined : (slot % 6) * 20 + '% ' + Math.floor(slot / 6) * 20 + '%'
}
