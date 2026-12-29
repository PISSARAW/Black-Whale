import type { Chapter } from './youtube'

// Only attach editorial titles to the exact cut and cue boundaries we reviewed.
const french: Record<string, Record<number, string>> = {
  'r1-ta-Wqwwc': {
    0: 'Le départ',
    36: 'Les meurtres',
    87: 'Benjamin',
    152: 'Seize heures',
    209: 'Little Eye',
    224: 'La tombée de la nuit',
  },
  TjeQdVNb1PU: {
    0: 'Onze secondes',
    60: 'Le jour du départ',
    130: 'Le premier cours',
    198: 'BW-001 · Un mot de trop',
    275: 'BW-009 · Un visage dans le dessin',
    324: 'BW-005 · Le test du cercle',
    409: 'BW-002 · Dans les yeux de la poupée',
    477: 'BW-006 · Qui donne les ordres ?',
    548: 'BW-007 · Une voix familière',
    609: 'BW-008 · Le tir',
    660: 'OneEyedKing · Kurapika est-il suspect ?',
    736: 'La deuxième porte',
    777: 'BW-003 · Le cours était-il la cible ?',
    803: 'BW-076 · Qui avons-nous oublié ?',
    874: 'BW-138 · Un pouvoir pour quatre servantes ?',
    956: 'BW-077 · Une réponse sincère ?',
    986: 'BW-078 · Que s’est-il passé dans le couloir ?',
    1005: 'BW-004 · À qui profite le crime ?',
    1059: 'Les points de désaccord',
    1107: 'BW-127 · Une prédiction pour le prochain cours',
    1128: 'Qui a choisi qui ?',
    1219: 'Votre verdict',
    1256: 'Explorer le Black Whale',
    1272: 'Sources et générique',
  },
  uzu1ua9Agmo: {
    0: 'Chapitre 351 · Combat à mort',
    165: 'Chapitre 352 · Order Stamp',
    372: 'Chapitre 353 · Sang-froid',
    546: 'Chapitre 354 · La tête',
    705: 'Chapitre 355 · Détonation',
    864: 'Chapitre 356 · Trois sorties',
  },
  Hfsel45hJK4: {
    0: 'Le cortège',
    136: 'Après le X',
    256: 'Le Carnaval',
    376: 'L’histoire de Morena',
    511: 'Les Spécialistes',
    628: 'Une promesse',
    748: 'L’annonce',
    868: 'Le prix du X',
    991: 'La défausse',
    1110: 'Entre les ponts',
    1230: 'Le compte à rebours',
    1350: 'La dernière carte',
    1463: 'Après la partie',
  },
  fqjOb2QWu1g: {
    0: 'Départ du port',
    401: 'Au large, à la tombée de la nuit',
    802: 'L’arrivée et l’horizon',
  },
}
export function localizeChapters(id: string, en: Chapter[], fr: Chapter[] = []) {
  const names = french[id]
  if (fr.length) return { en, fr }
  if (!names || en.length !== Object.keys(names).length || !en.every((c) => names[c.start]))
    return { en, fr: en }
  return { en, fr: en.map((c) => ({ ...c, name: names[c.start] })) }
}
