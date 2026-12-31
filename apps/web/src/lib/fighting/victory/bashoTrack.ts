import { ease } from '@black-whale/clash/victory/resources'

import film from './bashoFilmTiming.json'

export const BASHO_DURATION = film.duration
export const BASHO_TIMING = film.timing
export const BASHO_LINE = film.line

export const BASHO_HAIKU = {
  fr: 'Dernier vent d’hiver\nMon poing fait naître un brasier\nLa nuit prend ton nom',
  en: 'Last winter wind\nMy fist gives birth to a blaze\nNight takes your name',
} as const
export function bashoBeat(age: number) {
  const delta = age - BASHO_TIMING.impact
  const extension = delta < 0 ? ease((delta + 19) / 19) : 1 - ease((delta - 4) / 27)
  return { delta, extension, impacts: Number(delta >= 0) }
}

export function bashoWriting(age: number) {
  return ease((age - BASHO_TIMING.writing) / (BASHO_TIMING.written - BASHO_TIMING.writing))
}

export function bashoPaperFlight(age: number) {
  return Math.max(0, (age - BASHO_TIMING.release) / 60)
}
