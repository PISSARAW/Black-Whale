import { goto } from '$app/navigation'
import { get } from 'svelte/store'
import { link } from '$lib/i18n'
import type { club } from '$lib/games/client.svelte'
import type { Thread } from '$lib/games/platform'
import { pvpSessionKey as arenaKey, type ArenaPvpSession } from '$lib/arena/pvp/transport'
import { pvpSessionKey as clashKey, type PvpSession } from '$lib/fighting/pvp/types'
export async function challenge(model: ReturnType<typeof club>, target: Thread, game: string) {
  const action = 'room' in target ? 'offer' : 'invite'
  const session = await model.run<ArenaPvpSession | PvpSession>({ action, ...target, game })
  if (!session) return
  try {
    if ('playerToken' in session)
      sessionStorage.setItem(arenaKey(session.matchId), session.playerToken)
    else {
      sessionStorage.setItem(clashKey(session.matchId), session.token)
      if (session.watchHref)
        sessionStorage.setItem('clash:watch:' + session.matchId, session.watchHref)
    }
    await goto(get(link)(session.inviteHref))
  } catch (e) {
    model.fail(e)
  }
}
