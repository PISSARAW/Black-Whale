<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import { campaignConsequences } from '$lib/infiltration/campaign'
  import type { InfiltrationState } from '$lib/infiltration/state'
  import { INFILTRATION_HATSU } from '$lib/infiltration/hatsu'
  import { objectiveLabel } from './missionCopy'

  let { game, roomName }: { game: InfiltrationState; roomName: (id: string) => string } = $props()
  const fr = $derived($locale === 'fr')
  const consequence = $derived(campaignConsequences(game))
  const evidence = $derived(game.missionProgress?.evidence ?? [])
  const sources: Record<string, [string, string]> = {
    investigation: ['Vérification sur place', 'Verified on site'],
    'signed-dispatch': [
      'Dépêche contresignée · entrée de service',
      'Countersigned dispatch · service entrance',
    ],
    'unsigned-rumour': ['Note anonyme · entrée principale', 'Anonymous note · main entrance'],
    'trust-orders': ['Ordre authentique présenté', 'Genuine order presented'],
    'trust-quiet-exit': ['Sortie discrète convenue en Zetsu', 'Quiet exit agreed in Zetsu'],
    'screened-listening-post': [
      'Point abrité · écoute limitée, trace faible',
      'Screened site · limited intelligence, faint trace',
    ],
    'exposed-listening-post': [
      'Point exposé · écoute enrichie, trace plus visible',
      'Exposed site · richer intelligence, more visible trace',
    ],
  }
  function evidenceSource(id: string) {
    return (
      sources[id]?.[fr ? 0 : 1] ??
      INFILTRATION_HATSU.find((ability) => ability.id === id)?.name ??
      id
    )
  }
</script>

{#if evidence.length}
  <section class="mt-5 rounded border border-slate-800 p-3">
    <h2 class="font-semibold text-white">
      {fr ? 'Preuves et conclusions' : 'Evidence and findings'}
    </h2>
    <ul class="mt-2 space-y-2 text-sm text-slate-300">
      {#each evidence as item, index (index)}
        <li>
          <strong>{objectiveLabel(item.objectiveId, $locale)}</strong>
          {#if item.accepted === false}· {fr ? 'Conclusion réfutée' : 'Finding disproved'}{/if}
          <span class="block"
            >{evidenceSource(item.source)} · {roomName(item.spaceId)}{#if item.witnessId}
              · {$t.infiltration.witnesses[item.witnessId]}{/if}</span
          >
        </li>
      {/each}
    </ul>
  </section>
{/if}

<section class="mt-5 rounded border border-slate-800 p-3 text-sm text-slate-300">
  <h2 class="font-semibold text-white">{fr ? 'Suite de la campagne' : 'Campaign consequences'}</h2>
  {#if game.training}
    <p>
      {fr
        ? 'Partie d’entraînement. La campagne conserve son état précédent.'
        : 'Training run. Campaign progress is unchanged.'}
    </p>
  {:else}
    <ul class="mt-2 space-y-1">
      <li>
        {consequence.discoveredSpaces.length}
        {fr ? 'pièces visitées inscrites au dossier' : 'visited rooms recorded'}
      </li>
      {#if consequence.compromisedRole}<li>
          {fr
            ? 'Cette couverture commencera fragilisée lors de sa prochaine utilisation.'
            : 'This cover will start weaker the next time it is used.'}
        </li>{/if}
      {#if consequence.learnedProcedure === 'lockdown'}<li>
          {fr
            ? 'Les gardes commenceront la prochaine opération en recherche.'
            : 'Guards will start the next operation in search mode.'}
        </li>
      {:else if consequence.learnedProcedure === 'identified'}<li>
          {fr
            ? 'Les gardes commenceront la prochaine opération avec des soupçons.'
            : 'Guards will start the next operation suspicious.'}
        </li>{/if}
      {#if consequence.recruitedSource}<li>
          {fr
            ? 'L’intendant pourra ouvrir un accès couvert à une pièce secondaire déjà visitée.'
            : 'The steward can provide cover for a side room you have already visited.'}
        </li>{/if}
    </ul>
  {/if}
</section>
