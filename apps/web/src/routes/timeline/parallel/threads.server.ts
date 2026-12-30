import type { Entry } from '../../war/journal/entries'

// Editorial membership by source chapter and sequence, never by translated text.
// A single scene may belong to several threads. This does not imply a meeting.
const topics = [
  [
    'royal',
    'Guerre de succession',
    'Succession War',
    '#d6ae5d',
    'prince-benjamin',
    '348 349.1 349.2 350 358.2 359.4 362 363 364.2 365 366.1 366.3 368.1 369.3 371.3 372 373 375.2 376.1 376.2 380.1 381 382 386 389 390.1 390.2 401 402 403 404 406.3 410.3 411.1 411.2 412.2 413 414 415 416 417 418.2 419.4',
  ],
  [
    'woble',
    'Chambre 1014',
    'Room 1014',
    '#81c9c4',
    'queen-oito',
    '350 358.3 358.4 359.3 359.5 360 361 363.4 364.1 365 366.4 367 368.2 369.1 369.2 401 411.3 412.1 412.2 414.4 415.1 415.6',
  ],
  [
    'sailing',
    'La traversée',
    'The voyage',
    '#8fb6da',
    '',
    '340 342 358.1 359.2 359.4 366.4 374.1 380.3 382.3 383.0 419.4 420.4',
  ],
  [
    'nen-classes',
    'Cours de Nen',
    'Nen classes',
    '#72ccc0',
    'kurapika',
    '368.3 369.3 369.4 369.5 369.6 370 371.1 375.1 376.3 376.4 388 401 411.3 412.1',
  ],
  [
    'mafia-war',
    'Guerre des mafias',
    'Mafia war',
    '#d88d79',
    'hinrigh-biganduffno',
    '371.2 378 379 380.2 384 390.2 390.3 391 392 393 394 395 398 399 400 405.2 406.1 407.0 410.2 417.4',
  ],
  [
    'morena-borksen',
    'Morena et Borksen',
    'Morena and Borksen',
    '#d9b469',
    'morena-prudo',
    '407.1 408 409 410.1',
  ],
  [
    'spiders',
    'Brigade fantôme',
    'Phantom Troupe',
    '#a3a6d8',
    'chrollo-lucilfer',
    '351 352 353 354 355 356 357 366.2 371.2 377 380.2 384 393 395 396 397 399 400 406',
  ],
  [
    'hisoka',
    'Hisoka',
    'Hisoka',
    '#d7889f',
    'hisoka',
    '351 352 353 354 355 356 357 366.2 377 392 393.1 405.1 420.2 420.3',
  ],
  [
    'prince',
    'Tserriednich',
    'Tserriednich',
    '#9cb0dd',
    'prince-tserriednich',
    '344 345 348 368.3 385 387 407.0 410.2 416.3 416.4 417.1 418 419 420',
  ],
  [
    'beyond',
    'Beyond Netero',
    'Beyond Netero',
    '#9fc899',
    'beyond-netero',
    '340 341 349.3 401 412.3',
  ],
  [
    'zodiacs',
    'Association des Hunters',
    'Hunter Association',
    '#85bbd1',
    'mizaistom-nana',
    '341 342 343 346 347 349.3 350 379.2 380.1 380.3 410.3 412.3 417.5',
  ],
  [
    'twins',
    'Kacho et Fugetsu',
    'Kacho and Fugetsu',
    '#d99fa6',
    'prince-fugetsu',
    '374.2 380.4 383 402 415.4',
  ],
  [
    'halkenburg',
    'Halkenburg',
    'Halkenburg',
    '#a2c997',
    'prince-halkenburg',
    '362.3 382.1 386 403 404 406.2 411.1 413.1 413.2',
  ],
] as const
const mapped = topics.map(([id, fr, en, color, actor, keys]) => ({
  id,
  fr,
  en,
  color,
  actor,
  keys: new Set(keys.split(' ')),
}))
export const codeOf = (e: Pick<Entry, 'number' | 'sequence'>) => e.number + '.' + e.sequence
export function threads(e: Entry) {
  return mapped
    .filter((t) => t.keys.has(codeOf(e)) || t.keys.has(String(e.number)) || e.story === t.id)
    .map((t) => t.id)
}
export function legend(fr: boolean, available: Set<string>, actors: Set<string>) {
  return mapped
    .filter((t) => available.has(t.id))
    .map((t) => ({
      id: t.id,
      label: fr ? t.fr : t.en,
      color: t.color,
      actor: actors.has(t.actor) ? t.actor : '',
    }))
}

type Link = [string, string, string, string]
// A causal annotation needs an explicit reason, not just occursAfterTitle.
const causes: Link[] = [
  [
    '356.1',
    '357.1',
    'Le Nen post mortem relance le cœur et les poumons de Hisoka.',
    'Post-mortem Nen restarts Hisoka’s heart and lungs.',
  ],
  [
    '357.1',
    '366.2',
    'Après la mort de deux Araignées, Chrollo ordonne la traque de Hisoka.',
    'After two Spiders die, Chrollo orders the hunt for Hisoka.',
  ],
  [
    '366.2',
    '377.1',
    'La Brigade se sépare pour fouiller les ponts.',
    'The Troupe splits up to search the tiers.',
  ],
  [
    '368.2',
    '369.1',
    'Kurapika perd connaissance à la fin d’Emperor Time. Il se réveille neuf heures plus tard.',
    'Kurapika collapses as Emperor Time ends. He wakes nine hours later.',
  ],
  [
    '368.3',
    '369.3',
    'Les princes envoient des gardes au cours proposé par Kurapika.',
    'The princes send guards to the class proposed by Kurapika.',
  ],
  [
    '376.3',
    '376.4',
    'La mort de Myuhan retourne les élèves contre Kurapika.',
    'Myuhan’s death turns the class against Kurapika.',
  ],
  [
    '383.0',
    '383.1',
    'Le solo de Melody détourne l’attention pendant la fuite des deux sœurs.',
    'Melody’s solo distracts the audience during the twins’ escape.',
  ],
  [
    '383.1',
    '383.2',
    'Kacho meurt en tentant de quitter le navire.',
    'Kacho dies trying to leave the ship.',
  ],
  [
    '383.2',
    '383.3',
    'La mort de Kacho déclenche le pouvoir de sa bête gardienne.',
    'Kacho’s death activates her Guardian Spirit Beast.',
  ],
  [
    '404.1',
    '411.1',
    'Halkenburg peut appeler Benjamin en se faisant passer pour Balsamilco.',
    'Halkenburg can call Benjamin posing as Balsamilco.',
  ],
  [
    '407.1',
    '408.1',
    'Les règles du jeu obligent Morena à expliquer Contagion.',
    'The rules force Morena to explain Contagion.',
  ],
  [
    '407.1',
    '410.1',
    'Le jeu restreint le choix de Borksen à deux réponses.',
    'The game limits Borksen to two answers.',
  ],
  [
    '411.3',
    '412.1',
    'Les objections des gardes poussent Kurapika à reporter le cours.',
    'The guards’ objections lead Kurapika to postpone the class.',
  ],
  [
    '413.4',
    '415.2',
    'L’ordre de Benjamin atteint les appartements des princes.',
    'Benjamin’s order reaches the princes’ quarters.',
  ],
  [
    '419.4',
    '419.5',
    'Le retrait des passerelles coupe la route du prince.',
    'The retracted bridges block the prince’s route.',
  ],
  [
    '420.2',
    '420.3',
    'Sa vision permet à Tserriednich de modifier ses gestes pour survivre.',
    'His vision lets Tserriednich change his movements to survive.',
  ],
]
export function consequences(index: Map<string, string>, fr: boolean) {
  return causes.flatMap(([a, b, f, e]) => {
    const from = index.get(a),
      to = index.get(b)
    return from && to ? [{ from, to, reason: fr ? f : e, kind: 'cause' as const }] : []
  })
}
