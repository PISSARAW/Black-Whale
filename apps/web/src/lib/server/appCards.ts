import { tiktok } from '$lib/seo/social'
import { readableFilms } from '$lib/cinema/catalog'
import { FIGHTING_ROSTER, fighterDefinition } from '@black-whale/clash/roster'
import type { Locale } from '$lib/i18n/config'
import { resultCard } from '$lib/seo/appCard'

export type Cover = {
  label: string
  title: string
  detail: string
  poster?: string
  graphic?: 'vertical' | 'network' | 'lab'
}
type Context = { locale: Locale; limit?: number; url: URL }

function fighting(app: 'greed-island' | 'fighting', ctx: Context): Cover {
  const island = app === 'greed-island'
  const fr = ctx.locale === 'fr'
  const label = island ? 'GREED ISLAND' : 'BLACK WHALE CLASH'
  const poster = island ? 'greed-island' : 'hisoka-chrollo-2d'
  const base = {
    label,
    poster,
    title: island ? 'Antokiba · Masadora' : fr ? 'Duel en arène' : 'Arena duel',
    detail: fr ? 'À vous de jouer' : 'Your turn to play',
  }
  const result = resultCard(app, ctx.url).result
  if (!result || ctx.limit !== undefined) return base
  return scoreCover(base, result, fr)
}
function scoreCover(base: Cover, result: string, fr: boolean) {
  const { label, poster } = base
  const [a, b, x, y, total] = result.split('.')
  const fighter = (id: string) =>
    id === 'gon' ? fighterDefinition('gon').name : FIGHTING_ROSTER.find((f) => f.id === id)?.name
  const opponent = fighter(b)
  if (!opponent) return base
  if (a === 'solo' && total && Number(y) <= Number(total)) {
    return {
      label,
      poster,
      title: opponent + ' · Solo',
      detail: x + ' points   /   ' + y + '/' + total + (fr ? ' objectifs' : ' objectives'),
    }
  }
  const player = fighter(a)
  return player
    ? {
        label,
        poster,
        title: player + ' vs ' + opponent,
        detail: (fr ? 'Score partagé' : 'Shared score') + '    ' + x + ' – ' + y,
      }
    : base
}

function cinema(ctx: Context): Cover {
  const fr = ctx.locale === 'fr'
  const film = readableFilms(ctx.limit).find((f) => f.slug === ctx.url.searchParams.get('result'))
  const copy = film?.copy[ctx.locale]
  return {
    label: fr ? 'CINÉMA' : 'CINEMA',
    title: copy?.title ?? 'Hunter × Hunter',
    poster: film?.slug,
    detail: copy?.genre ?? (fr ? 'Films et bandes-annonces' : 'Films and trailers'),
  }
}

function simulation(app: 'scenarios' | 'simulations', ctx: Context): Cover {
  const fr = ctx.locale === 'fr'
  const political = app === 'scenarios'
  const base = simulationBase(political, fr)
  const result = resultCard('simulations', ctx.url).result
  const [chapter, a, b] = result ? result.split('.').map(Number) : []
  if (chapter === undefined || chapter > (ctx.limit ?? Infinity) || (political && a > b)) {
    return {
      ...base,
      title: fr ? 'Et si… ?' : 'What if…?',
      detail: fr ? 'Explorer une hypothèse' : 'Explore a hypothesis',
    }
  }
  return {
    ...base,
    title: (fr ? 'Chapitre ' : 'Chapter ') + chapter,
    detail: simulationDetail(political, fr, [a, b]),
  }
}

function simulationBase(political: boolean, fr: boolean): Pick<Cover, 'label' | 'graphic'> {
  const label = political
    ? fr
      ? 'SCÉNARIO POLITIQUE'
      : 'POLITICAL SCENARIO'
    : fr
      ? 'LABORATOIRE'
      : 'LABORATORY'
  return { label, graphic: political ? 'network' : 'lab' }
}
function simulationDetail(political: boolean, fr: boolean, [a, b]: number[]) {
  return political
    ? (fr ? 'Positions modifiées' : 'Changed positions') + '   ' + a + ' / ' + b
    : (fr ? 'Entités ' : 'Entities ') +
        a +
        '   ·   ' +
        (fr ? 'Effets actifs ' : 'Active effects ') +
        b
}

function morena(ctx: Context): Cover {
  const fr = ctx.locale === 'fr'
  const result = ctx.url.searchParams.get('result') ?? ''
  const [streak, rounds] = result.split('.')
  const detail = /^[1-9]\d{0,2}\.[1-9]\d?$/.test(result)
    ? (fr ? 'Série ' : 'Streak ') + streak + '   ·   ' + (fr ? 'Tours ' : 'Rounds ') + rounds
    : fr
      ? 'Accepter le défi'
      : 'Take the challenge'
  return {
    label: fr ? 'DÉFI' : 'CHALLENGE',
    title: fr ? 'Le jeu de Morena' : 'Morena’s Game',
    detail,
    poster: 'morenas-game',
  }
}

export function appCover(app: string, ctx: Context): Cover | null {
  switch (app) {
    case 'tiktok':
      return {
        label: 'TIKTOK',
        graphic: 'vertical',
        title: tiktok.handle,
        detail:
          ctx.locale === 'fr' ? 'Hunter × Hunter en vertical' : 'Vertical Hunter × Hunter videos',
      }
    case 'cinema':
      return cinema(ctx)
    case 'simulations':
    case 'scenarios':
      return simulation(app, ctx)
    case 'morena':
      return morena(ctx)
    case 'greed-island':
    case 'fighting':
      return fighting(app, ctx)
    default:
      return null
  }
}
