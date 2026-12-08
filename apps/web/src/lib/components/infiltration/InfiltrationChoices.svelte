<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { InfiltrationAction, InfiltrationState } from '$lib/infiltration/state'
  import { intelligenceReports, witnessTrustProofs } from '$lib/infiltration/missions/decisions'

  let {
    game,
    objectiveId,
    spaceName,
    send,
  }: {
    game: InfiltrationState
    objectiveId?: string
    spaceName: (id: string) => string
    send: (action: InfiltrationAction) => void
  } = $props()

  const fr = $derived($locale === 'fr')
  const proofs = $derived(witnessTrustProofs(game))
  const reports = $derived(intelligenceReports(game))
</script>

{#if objectiveId === 'gain-trust'}
  <p class="w-full text-xs">
    {fr
      ? 'Le témoin demande une garantie avant de vous suivre.'
      : 'The witness wants proof before following you.'}
  </p>
  <button
    type="button"
    class="mode-hud-button"
    disabled={!proofs.includes('orders')}
    onclick={() => send({ type: 'CONVINCE_WITNESS', proof: 'orders' })}
  >
    {fr ? 'Montrer l’ordre authentique' : 'Show the genuine order'}
  </button>
  <button
    type="button"
    class="mode-hud-button"
    disabled={!proofs.includes('quiet-exit')}
    onclick={() => send({ type: 'CONVINCE_WITNESS', proof: 'quiet-exit' })}
  >
    {fr ? 'Montrer le Zetsu et proposer une sortie discrète' : 'Show Zetsu and offer a quiet exit'}
  </button>
{:else if objectiveId === 'assess-intelligence'}
  <p class="w-full text-xs">
    {fr
      ? 'Les sources divergent. Choisissez le renseignement à transmettre.'
      : 'The accounts disagree. Choose which intelligence to submit.'}
  </p>
  {#each reports as report, index (report.spaceId)}
    <button
      type="button"
      class="mode-hud-button"
      onclick={() => send({ type: 'SUBMIT_INTELLIGENCE', spaceId: report.spaceId })}
    >
      <span
        >Source {index + 1} · {spaceName(report.spaceId)}<small class="block">
          {report.signed
            ? fr
              ? 'Le convoi passe par l’entrée de service. Dépêche signée et contresignée.'
              : 'The convoy uses the service entrance. Signed and countersigned dispatch.'
            : fr
              ? 'Le convoi passe par l’entrée principale. Note anonyme sans signature.'
              : 'The convoy uses the main entrance. Anonymous, unsigned note.'}
        </small></span
      >
    </button>
  {/each}
{/if}
