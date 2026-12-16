import { contracts, objectiveId } from '$lib/arena/objectives'
import { arcadeStage } from '$lib/arena/arcade'
import { readableFighter } from '$lib/fighting/readableRoster'
import { arenaTerrainId } from '$lib/arena/terrain'
import { ARENA_CHALLENGES } from '$lib/arena/challenges/catalogue'
import type { ArenaDifficulty, OpponentDoctrine } from '$lib/arena/ai'
import type { ArenaFormatId } from '$lib/arena/formats'
import type { ArenaOpponentId } from '$lib/arena/experience'
import { ARENA_CAMPAIGN, arenaMissionSearch } from '$lib/arena/campaign'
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
  const stage = arcadeStage(url.searchParams.get('arcade'))
  const mission = ARENA_CAMPAIGN.find((m) => m.id === url.searchParams.get('mission'))
  const objective = stage ? undefined : objectiveId(url.searchParams.get('objective'))
  const params = objective
    ? new URLSearchParams({ terrain: contracts[objective].terrain, difficulty: 'initiate' })
    : mission
      ? new URLSearchParams(arenaMissionSearch(mission))
      : url.searchParams
  const fighterId = readableFighter(
    playable.fighters,
    arenaFighterId(url.searchParams.get('fighter')),
  )
  if (stage)
    return {
      quickPlay: false,
      openMatch: true,
      objective: undefined,
      arcade: stage.arcade,
      terrainId: stage.terrainId,
      challengeId: null,
      missionId: null,
      doctrine: stage.doctrine,
      difficulty: stage.difficulty,
      opponentId: stage.opponentId,
      formatId: 'first-to-three' as const,
      fighterId,
      opponentFighterId: readableFighter(playable.fighters, stage.enemy),
    }
  return {
    objective,
    arcade: undefined,
    quickPlay: params.get('quick') === '1' && params.get('play') === '1',
    openMatch: MATCH_PARAMETERS.some((parameter) => params.has(parameter)),
    terrainId: arenaTerrainId(params.get('terrain')),
    challengeId: ARENA_CHALLENGES.some(({ id }) => id === params.get('challenge'))
      ? params.get('challenge')
      : null,
    doctrine: option(
      params.get('doctrine'),
      ['counter', 'binder', 'artillery', 'deceiver'],
      'counter',
    ) as OpponentDoctrine,
    difficulty: option(
      params.get('difficulty'),
      ['initiate', 'fighter', 'master'],
      'fighter',
    ) as ArenaDifficulty,
    formatId: option(
      params.get('format'),
      ['first-to-three', 'survival', 'forced-mastery', 'sudden-death'],
      'first-to-three',
    ) as ArenaFormatId,
    opponentId: option(
      params.get('opponent'),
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
    missionId: objective ? null : (mission?.id ?? null),
    fighterId,
    opponentFighterId: readableFighter(
      playable.fighters,
      arenaFighterId(params.get('enemy'), DEFAULT_ARENA_OPPONENT),
    ),
  }
}

function option(value: string | null, allowed: string[], fallback: string): string {
  return value && allowed.includes(value) ? value : fallback
}
