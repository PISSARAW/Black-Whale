import type { Locale } from '$lib/i18n/config'

export interface Deck {
  id: string
  elevation: number
  hull: [number, number][]
}
export interface Pin {
  deck: string
  x?: number
  z?: number
}
export interface Evidence {
  chapter: number
  href: string
  text: string
  sources?: string[]
  pin?: Pin
}
export interface Context {
  subject?: string
  chapter?: number
  kind?: string
}
export type Drink = 'amber' | 'mint' | 'berry'
export type Gesture = 'welcome' | 'polish' | 'adjust' | 'toast' | 'reply'
export interface Reply {
  gesture?: Gesture
  text: string
  evidence: Evidence[]
  prompts: string[]
  context: Context
  drink?: Drink
  query?: string
}
export interface Turn {
  question: string
  reply: Reply
}
export interface Thread {
  id: string
  turns: Turn[]
  saved: boolean
}
export function suggestions(locale: Locale, limit: number) {
  const fr = locale === 'fr'
  return [
    limit >= 360
      ? fr
        ? 'Tu as vu Kurapika ?'
        : 'Have you seen Kurapika?'
      : (fr ? 'Résume le chapitre ' : 'Recap chapter ') + limit,
    fr ? 'Je prendrais bien un verre.' : 'I could use a drink.',
    fr ? 'Et toi, tu es qui ?' : 'Who are you?',
  ]
}
export function welcome(locale: Locale, limit: number): Reply {
  return {
    text:
      locale === 'fr'
        ? 'Bienvenue à bord. Assieds-toi, la place est libre. Alors, qu’est-ce qui t’amène au Sillage ?'
        : 'Welcome aboard. Pull up a chair, this seat’s free. What brings you to The Wake?',
    prompts: suggestions(locale, limit),
    context: {},
    evidence: [],
  }
}
export function followUps(locale: Locale, context: Context, limit: number) {
  const fr = locale === 'fr'
  if (!context.subject) return suggestions(locale, limit)
  const rows = [
    ['position', fr ? 'Où se trouve ce personnage ?' : 'Where are they?'],
    ['power', fr ? 'Et ses pouvoirs ?' : 'And their powers?'],
    ['knowledge', fr ? 'Que sait-il ?' : 'What do they know?'],
    ['allies', fr ? 'Et ses relations ?' : 'What about their allies?'],
  ]
  return rows
    .filter(([key]) => key !== context.kind)
    .slice(0, 3)
    .map(([, label]) => label)
}
export function reconstruction(c: Evidence) {
  const match = c.href.match(/^\/events\/([^/?#]+)$/)
  return match ? '/reconstruction?view=scene&event=' + match[1] : null
}
