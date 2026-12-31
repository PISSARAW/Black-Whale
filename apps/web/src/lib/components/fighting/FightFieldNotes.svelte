<script lang="ts">
  import { conditionLabel } from '$lib/fighting/perception/opponentDossierText'
  import { rivalSide } from '$lib/fighting/perception/hudLayout'
  import { likelyZone } from '@black-whale/clash/perception/fieldNotes'
  import { ZONE_NAMES } from '@black-whale/clash/nenCombat/reading'
  import type { FightSide, FightState } from '@black-whale/clash/types'

  export let state: FightState
  export let language: 'fr' | 'en'
  export let side: FightSide
  const categories = {
    enhancer: ['Renforcement', 'Enhancement'],
    emitter: ['Émission', 'Emission'],
    specialist: ['Spécialisation', 'Specialization'],
    conjurer: ['Matérialisation', 'Conjuration'],
    manipulator: ['Manipulation', 'Manipulation'],
    transmuter: ['Transformation', 'Transmutation'],
  }
  const restrictions = {
    speed: ['Ken interdit', 'No Ken'],
    aggression: ['Retraite interdite', 'No retreat'],
    blind: ['Gyo interdit', 'No Gyo'],
  }
  $: fr = language === 'fr'
  $: index = fr ? 0 : 1
  $: intel = state.opponentIntel?.[rivalSide(side)]
  $: notes = intel?.notes
  $: trend = likelyZone(notes?.recent)
</script>

{#if !state.spectatorView && state.mode !== 'versus-local'}
  <div class="notes">
    <strong>{fr ? 'Carnet d’observation' : 'Field notes'}</strong>
    <span
      >{fr ? 'Manifestations observées' : 'Observed effects'} · {intel?.revealedConditions
        .map((c) => conditionLabel(c, language))
        .join(' · ') || (fr ? 'Aucune' : 'None')}</span
    >
    {#if notes?.trapSeen}<span
        >{fr ? 'Piège de fil déjà repéré' : 'Thread trap previously spotted'}</span
      >{/if}
    {#each notes?.restrictions ?? [] as vow (vow)}
      <span>{fr ? 'Serment rompu' : 'Broken vow'} · {restrictions[vow][index]}</span>
    {/each}
    <span
      >{fr ? 'Catégorie possible du Hatsu' : 'Possible Hatsu category'} · {notes?.categories
        ?.map((c) => categories[c][index])
        .join(' / ') || '?'}</span
    >
    <span
      >{fr ? 'Zones visées' : 'Targeted zones'} · {notes?.recent
        ?.map((zone) => ZONE_NAMES[language][zone])
        .join(' → ') || '—'}</span
    >
    {#if trend}
      <b
        >{fr ? 'Cible probable' : 'Likely target'} · {ZONE_NAMES[language][trend.zone]} ({trend.count}/{trend.total})</b
      >
    {:else}
      <small>{fr ? 'Aucune tendance nette' : 'No clear pattern'}</small>
    {/if}
    <small
      >{fr
        ? 'Utilise Gyo pour examiner les techniques et les pièges. Une feinte peut fausser tes déductions.'
        : 'Use Gyo to inspect techniques and traps. Feints can mislead you.'}</small
    >
  </div>
{:else}
  <span>{fr ? 'Observations privées masquées' : 'Private notes hidden'}</span>
{/if}

<style>
  .notes {
    display: grid;
    gap: 0.4rem;
    overflow-wrap: anywhere;
  }
  strong {
    color: #a9e3ed;
  }
  b {
    color: #f4d18c;
  }
  small {
    font-size: 0.95em;
    color: #b7c8d2;
  }
</style>
