<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import type { ObjectiveProgress } from '$lib/hunt/contracts/progress'
  import type { HuntContractV3 } from '$lib/hunt/contracts/types'
  import type { HuntState } from '$lib/hunt/state'
  import { huntHatsu } from '$lib/hunt/hatsu'
  import { liveOf } from '$lib/hunt/nen/placed'
  import { sweepMessage } from '$lib/hunt/feedback'
  import { tutorialStep } from '$lib/hunt/tutorial'
  import { tutorialMessages } from '$lib/hunt/tutorialMessages'
  import HuntContractStatus from './HuntContractStatus.svelte'
  import HuntHud from './HuntHud.svelte'
  import HuntTutorial from './HuntTutorial.svelte'
  import TubeppaCrossing from './TubeppaCrossing.svelte'

  interface Props {
    game: HuntState
    contract: HuntContractV3
    stage: number
    objectives: ObjectiveProgress[]
    markedRoom: string | null
    roomName: (id: string | null) => string
    onHelp: () => void
    onDiversion: () => void
  }

  let { game, contract, stage, objectives, markedRoom, roomName, onHelp, onDiversion }: Props =
    $props()
  const stageObjectives = $derived(
    objectives.filter(
      ({ objective }) =>
        objective.kind !== 'reach' ||
        (objective.stage ?? contract.terrainSequence.indexOf(objective.terrain)) === stage,
    ),
  )
  const warning = $derived(game.contactPressure ?? 0)
  let tutorialDismissed = $state(false)
  let lesson = $derived(tutorialStep(game))
  let equippedHatsu = $derived(huntHatsu(game.hatsu.id))
  function futureDeparture() {
    const { forecastAt } = game.hatsu
    if (!forecastAt || forecastAt <= game.clock) return ''
    return (
      ($locale === 'fr' ? 'Départ dans ' : 'Moves in ') +
      Math.ceil(forecastAt - game.clock) +
      ' s · '
    )
  }

  function dowsingBearingDetail() {
    if (!game.hunter.royal) return $t.hunt.hatsu.probable
    return $locale === 'fr' ? 'Direction de la dernière trace' : 'Direction of the last trace'
  }

  let hatsuReading = $derived.by(() => {
    if (game.hatsu.id === 'parallel-future' && game.hatsu.window > 0) {
      return {
        label: equippedHatsu.name,
        detail:
          futureDeparture() +
          $t.hunt.hatsu.future(roomName(game.hatsu.forecastSpaceId), Math.ceil(game.hatsu.window)),
      }
    }
    if (game.hatsu.id === 'dowsing-chain' && game.hatsu.probableBearing) {
      return {
        label: equippedHatsu.name,
        detail: dowsingBearingDetail(),
        bearing: game.hatsu.probableBearing,
      }
    }
    if (
      game.hatsu.id === 'dowsing-chain' &&
      game.hatsu.checkedAt !== undefined &&
      game.clock - game.hatsu.checkedAt < 1.5
    ) {
      return {
        label: equippedHatsu.name,
        detail: $locale === 'fr' ? 'Aucune trace exploitable' : 'No usable trace',
      }
    }
    return null
  })
</script>

<div
  class="pointer-events-none absolute right-3 top-14 z-10 grid w-[min(19rem,calc(100%-5.5rem))] gap-2"
>
  <HuntContractStatus
    fr={$locale === 'fr'}
    title={contract.title[$locale]}
    seconds={contract.durationSeconds - game.clock}
    {stage}
    stages={contract.terrainSequence.length}
    royalPatrol={contract.royalPatrol}
    objectives={stageObjectives}
    {roomName}
    {onHelp}
  />
  <HuntHud
    pool={game.ledger.pool}
    feedback={game.feedback}
    reading={{
      nen: game.player.nen,
      roomName: roomName(game.player.spaceId),
      targetName: roomName(markedRoom),
      entraves: liveOf(game.ledger.placements).length,
      heading: game.player.heading,
      hatsu: hatsuReading,
    }}
    labels={{ hud: $t.hunt.hud, feel: $t.hunt.feel }}
  />
  {#if contract.royalPatrol && game.terrain === 'tubeppa'}
    <TubeppaCrossing {game} fr={$locale === 'fr'} {onDiversion} />
  {/if}
  {#if warning > 0}
    <p
      class="mode-hud mode-hud-surface border border-rose-400 px-2 py-1 text-xs text-rose-100"
      role="status"
    >
      {$locale === 'fr'
        ? 'Le chasseur se rapproche. Reculez derrière une porte, posez une entrave ou préparez le contact.'
        : 'The hunter is closing in. Back through a doorway, set a trap, or prepare for contact.'}
    </p>
  {/if}
  {#if game.echoes.castResult}
    <p class="mode-hud mode-hud-surface px-2 py-1 text-xs" role="status">
      {sweepMessage(game.echoes.castResult, $locale === 'fr')}
    </p>
  {/if}
  {#if !tutorialDismissed && lesson !== 'done'}
    <HuntTutorial
      step={lesson}
      labels={tutorialMessages($locale)}
      onDismiss={() => (tutorialDismissed = true)}
    />
  {/if}
</div>
