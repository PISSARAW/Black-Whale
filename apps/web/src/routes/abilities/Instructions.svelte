<script lang="ts">
  import { locale, t, link } from '$lib/i18n'
  import AbilityActionWheel from '$lib/nen/AbilityActionWheel.svelte'
  import AbilityViewHost from '$lib/nen/AbilityViewHost.svelte'
  import NenWhyPanel from '$lib/nen/NenWhyPanel.svelte'
  import { previewViewModel } from '$lib/nen/abilityPresentation'
  import type { Power } from './catalogue'
  import type { PageData } from './$types'
  let {
    power,
    presentation,
    full = false,
  }: { power: Power; full?: boolean; presentation?: PageData['presentations'][number] } = $props()
  let choice = $state('')
  const selected = $derived(
    presentation?.actions.find((a) => a.entry.id === choice) ??
      presentation?.actions.find((a) => a.entry.visibility !== 'hidden'),
  )
  const model = $derived(
    presentation && selected
      ? previewViewModel({
          name: power.name,
          owner: power.owner,
          presentation,
          actionId: selected.entry.id,
        })
      : null,
  )
  const fr = $derived($locale === 'fr')
</script>

<details class="instructions">
  <summary>{$t.abilities.instructions}</summary>
  <div class="manual bw-detail">
    {#if power.profile}
      <p>{power.profile.instruction}</p>
      <p>{$t.abilities.cost(power.profile.cost)}</p>
      <nav>
        {#if !full}<a href={$link('/abilities/' + power.id)}
            >{fr ? 'Dossier complet' : 'Full dossier'} →</a
          >{/if}
        <a href={$link(power.id === 'contagion' ? '/tour/morena' : '/tour?hatsu=' + power.id)}
          >{$t.abilities.tryTour} →</a
        >
      </nav>
      {#if presentation && selected}
        <h3>{$t.abilities.uses}</h3>
        <AbilityActionWheel
          {presentation}
          selected={selected.entry.id}
          onSelect={(id) => (choice = id)}
        />
        <NenWhyPanel plan={selected.plan} text={selected.text[$locale]} compact />
        {#if model}<AbilityViewHost {model} />{/if}
      {/if}
    {/if}
    <a href={$link('/nen-simulator')}>{fr ? 'Simulateur de Nen' : 'Nen simulator'} →</a>
  </div>
</details>
