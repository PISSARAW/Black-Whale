import type { Chapter } from './youtube'

// Only attach editorial titles to the exact cut and cue boundaries we reviewed.
const french: Record<string, Record<number, string>> = {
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
