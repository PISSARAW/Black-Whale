import { readableFighter } from '$lib/fighting/readableRoster'
import { arenaTerrainId } from '$lib/arena/terrain'
import { ARENA_CHALLENGES } from '$lib/arena/challenges/catalogue'
import type { ArenaDifficulty, OpponentDoctrine } from '$lib/arena/ai'
import type { ArenaFormatId } from '$lib/arena/formats'
import type { ArenaOpponentId } from '$lib/arena/experience'
import { ARENA_CAMPAIGN } from '$lib/arena/campaign'
import { arenaFighterId, DEFAULT_ARENA_OPPONENT } from '$lib/arena/fighting'
import type { PageLoad } from './$types'

const MATCH_PARAMETERS = [
  'play',
  'terrain',
  'challenge',
  'doctrine',
  'difficulty',
  'format',
  'opponent',
  'mission',
  'fighter',
  'enemy',
]

export const load: PageLoad = async ({ url, parent }) => {
  const { playable } = await parent()
  return {
    quickPlay: url.searchParams.get('quick') === '1' && url.searchParams.get('play') === '1',
    openMatch: MATCH_PARAMETERS.some((parameter) => url.searchParams.has(parameter)),
    terrainId: arenaTerrainId(url.searchParams.get('terrain')),
    challengeId: ARENA_CHALLENGES.some(({ id }) => id === url.searchParams.get('challenge'))
      ? url.searchParams.get('challenge')
      : null,
    doctrine: option(
      url.searchParams.get('doctrine'),
      ['counter', 'binder', 'artillery', 'deceiver'],
      'counter',
    ) as OpponentDoctrine,
    difficulty: option(
      url.searchParams.get('difficulty'),
      ['initiate', 'fighter', 'master'],
      'fighter',
    ) as ArenaDifficulty,
    formatId: option(
      url.searchParams.get('format'),
      ['first-to-three', 'survival', 'forced-mastery', 'sudden-death'],
      'first-to-three',
    ) as ArenaFormatId,
    opponentId: option(
      url.searchParams.get('opponent'),
      [
        'custom',
        'adaptive',
        'counter-student',
        'gum-jailer',
        'silent-gunner',
        'in-examiner',
        'aura-auditor',
      ],
      'custom',
    ) as ArenaOpponentId,
    missionId: ARENA_CAMPAIGN.some(({ id }) => id === url.searchParams.get('mission'))
      ? url.searchParams.get('mission')
      : null,
    fighterId: readableFighter(playable.fighters, arenaFighterId(url.searchParams.get('fighter'))),
    opponentFighterId: readableFighter(
      playable.fighters,
      arenaFighterId(url.searchParams.get('enemy'), DEFAULT_ARENA_OPPONENT),
    ),
  }
}

function option(value: string | null, allowed: string[], fallback: string): string {
  return value && allowed.includes(value) ? value : fallback
}
