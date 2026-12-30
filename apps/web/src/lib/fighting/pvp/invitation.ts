import { goto } from '$app/navigation'
import { get } from 'svelte/store'
import { link } from '$lib/i18n'
import { rankingToken } from '../career/ranking'
import { PVP_RULESET, pvpSessionKey, type PvpSession, type PvpSetup } from './types'

export async function inviteDuel(setup: PvpSetup) {
  const localize = get(link)
  const response = await fetch(localize('/fighting/pvp/api/matches'), {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-clash-profile': rankingToken() },
    body: JSON.stringify({ ruleset: PVP_RULESET, setup }),
  })
  const value = await response.json()
  if (!response.ok) throw Error(value.error ?? 'CREATE_FAILED')
  const session = value as PvpSession
  sessionStorage.setItem(pvpSessionKey(session.matchId), session.token)
  if (session.watchHref) sessionStorage.setItem('clash:watch:' + session.matchId, session.watchHref)
  await goto(localize(session.inviteHref))
}
