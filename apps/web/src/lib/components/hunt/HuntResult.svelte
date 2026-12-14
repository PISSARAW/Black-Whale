<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import type { ObjectiveProgress } from '$lib/hunt/contracts/progress'
  import type { HuntContractV3 } from '$lib/hunt/contracts/types'
  import type { HuntState } from '$lib/hunt/state'
  import { buildArena, huntTerrain } from '$lib/hunt/arena'
  import { debriefMessages } from '$lib/hunt/debriefMessages'
  import { huntVerdict } from '$lib/hunt/presentation'
  import { diversionConfirmed } from '$lib/hunt/royalCrossing'
  import Debrief from './Debrief.svelte'

  interface Props {
    game: HuntState
    contract: HuntContractV3
    stage: number
    objectives: ObjectiveProgress[]
    roomName: (id: string | null) => string
    onAgain: () => void
    onBriefing: () => void
  }

  let { game, contract, stage, objectives, roomName, onAgain, onBriefing }: Props = $props()
</script>

<div class="absolute inset-0 overflow-y-auto bg-black/95">
  <Debrief
    report={{
      outcome: game.outcome,
      clock: game.clock,
      log: game.log,
      spent: game.auraSpent ?? { player: 0, hunter: 0 },
      falseTrails: game.misdirections?.length ?? 0,
      playerPool: game.duel?.player.pool ?? game.ledger.pool,
      hunterPool: game.duel?.hunter.pool ?? game.hunter.pool,
      laid: game.ledger.placements.length,
      sprung: game.ledger.placements.filter((placement) => placement.state === 'sprung').length,
      recovered: game.ledger.placements.filter((placement) => placement.state === 'recovered')
        .length,
      roomName,
      stages: contract.terrainSequence.slice(0, stage + 1).map((id, index) => ({
        index,
        arena: buildArena(id),
        title: huntTerrain(id).name[$locale],
      })),
      progress: {
        completed: objectives.filter((item) => item.complete).length,
        total: objectives.length,
        label: $locale === 'fr' ? 'Objectifs accomplis' : 'Objectives completed',
      },
    }}
    labels={$t.hunt.debrief}
    trajectoryLabels={debriefMessages($locale)}
    outcomeLabel={huntVerdict(game.outcome, $locale === 'fr')}
  />
  {#if game.diversionAt !== undefined}
    <p class="mx-auto mb-4 max-w-2xl px-4 text-center text-sm text-sky-200">
      {diversionConfirmed(game)
        ? $locale === 'fr'
          ? 'Le chasseur a fouillé le vestibule après le bruit.'
          : 'The hunter searched the entrance after the noise.'
        : $locale === 'fr'
          ? 'Le bruit du vestibule n’a donné lieu à aucune fouille confirmée.'
          : 'The entrance noise produced no confirmed search.'}
    </p>
  {/if}
  <div class="flex flex-wrap justify-center gap-3 pb-16">
    <button
      class="rounded border border-white/25 px-6 py-2 text-sm uppercase tracking-widest text-white/80 transition hover:border-white/60 hover:text-white"
      onclick={onAgain}
    >
      {$t.hunt.debrief.again}
    </button>
    <button
      class="rounded border border-white/25 px-6 py-2 text-sm text-white/80"
      onclick={onBriefing}
    >
      {$locale === 'fr' ? 'Changer de contrat' : 'Change contract'}
    </button>
  </div>
</div>
