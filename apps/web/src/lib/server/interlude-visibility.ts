import type { AbilityVisibilityIndex } from './ability-visibility'

// A portrait alone is not enough. Each of these clips also shows the named
// technique. Keep scenes with undated events or transformations out of capped
// sessions until all of their reveals can be checked.
const performances: Record<string, string> = {
  kurapika: 'emperor-time',
  hisoka: 'texture-surprise',
  illumi: 'illumi-needle-people',
  melody: 'melody-enchanting-music',
  'prince-kacho': 'without-you',
  'without-you': 'without-you',
  'shizuku-murasaki': 'blinky',
  'phinks-magcub': 'ripper-cyclotron',
  'prince-camilla': 'cats-name',
  bill: 'erigeron',
  'rising-sun': 'rising-sun',
  'prince-tserriednich': 'parallel-future',
  'machi-komacine': 'nen-stitches',
  'leorio-paradinight': 'leorio-remote-punch',
  'kalluto-zoldyck': 'dance-of-the-serpents-bite',
  'franklin-bordeau': 'double-machine-gun',
  hanzo: 'hanzo-skill-4',
  'mizaistom-nana': 'cross-game',
  'biscuit-krueger': 'biscuit-body-transformation',
  'prince-halkenburg': 'grimmel-the-dissonance',
  'prince-fugetsu': 'magical-worm',
  'hinrigh-biganduffno': 'biohazard-hinrigh',
  basho: 'great-haiku',
  gel: 'snake-arm',
  'zakuro-custard': 'bloody-mary',
  'prince-zhanglei': 'zhanglei-guardian-coins',
  'prince-benjamin': 'benjamin-baton',
  'morena-prudo': 'contagion',
  saiyu: 'saiyu-priest-staff',
  theta: 'theta-aura-projectile',
  rihan: 'rihan-predator',
  luini: 'luini-spatial-teleportation',
  padaille: 'padaille-weapon-transformation',
  'prince-tyson': 'tyson-guardian-eye-wogs',
  cluck: 'bird-manipulation',
  musse: 'secret-window',
  sayird: 'little-eye',
  longhi: 'moonlight-act',
  'prince-momoze': 'momoze-guardian-solicitation',
  'prince-luzurus': 'luzurus-guardian-desire-trap',
  'prince-salesale': 'salesale-guardian-smoke',
  'lynch-fullbokko': 'body-and-soul',
  furykov: 'combo-master',
  'prince-tubeppa': 'tubeppa-guardian-synthesis',
  yokotani: 'lsdf',
  terebellum: 'damage-sweet-home',
  voconte: 'voconte-hideout-doors',
  kurton: 'kurton-vehicle-transformation',
  'prince-marayam': 'marayam-guardian-isolation',
  tokarine: 'transport-portals',
}

export function visibleInterludes(
  cap: number,
  characters: ReadonlyMap<string, number>,
  abilities: AbilityVisibilityIndex,
) {
  return Object.keys(performances).filter((slug) => {
    const actor =
      slug === 'without-you' ? 'prince-kacho' : slug === 'rising-sun' ? 'feitan-portor' : slug
    return (
      (characters.get(actor) ?? Infinity) <= cap && abilities.isVisible(performances[slug], cap)
    )
  })
}
