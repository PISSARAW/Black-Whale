import { localizePath, type Locale } from '../i18n/config'
import { absoluteUrl } from './config'

export type AppCard = {
  app: 'fighting' | 'greed-island' | 'morena' | 'tiktok' | 'cinema' | 'simulations' | 'scenarios'
  result?: string
  query?: string
}

export function cardUrl(card: AppCard, locale: Locale) {
  const path = localizePath('/og/' + card.app + '/card.png', locale)
  return absoluteUrl(path + (card.result ? '?result=' + encodeURIComponent(card.result) : ''))
}

export function resultQuery(values: (string | number)[]) {
  return '?result=' + values.join('.')
}

const fighter = '[a-z0-9-]{1,60}'
const duel = new RegExp('^' + fighter + '\\.' + fighter + '\\.\\d{1,2}\\.\\d{1,2}$')
const solo = new RegExp('^solo\\.' + fighter + '\\.\\d{1,9}\\.\\d{1,3}\\.\\d{1,3}$')

export function resultCard(app: 'fighting' | 'greed-island' | 'simulations', url: URL): AppCard {
  const result = url.searchParams.get('result')
  if (!result) return { app }
  const valid =
    app === 'simulations'
      ? /^\d{1,4}\.\d{1,6}\.\d{1,6}$/.test(result)
      : duel.test(result) || (app === 'fighting' && solo.test(result))
  return valid ? { app, result, query: resultQuery([result]) } : { app }
}
