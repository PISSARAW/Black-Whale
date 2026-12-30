<script lang="ts">
  import { locale, t, link } from '$lib/i18n'
  import type { PageData } from './$types'
  import type { Power } from './catalogue'
  import Artwork from './Artwork.svelte'
  import Sources from './Sources.svelte'
  import Icon from '../theories/workspace/Icon.svelte'
  import type { Snippet } from 'svelte'
  let {
    abilities,
    first,
    chapters,
    close,
    bookmark,
    activate,
  }: {
    abilities: Power[]
    first: Power
    chapters: PageData['chapters']
    close: () => void
    bookmark: Snippet<[Power]>
    activate: (p: Power) => void
  } = $props()
  const fr = $derived($locale === 'fr')
  let picks = $state<string[]>([])
  const pair = $derived.by(() => {
    const a = abilities.find((p) => p.id === picks[0]) ?? first
    const b = abilities.find((p) => p.id === picks[1] && p !== a) ?? abilities.find((p) => p !== a)
    return [a, b]
  })
</script>

<section id="compare" class="bw-panel compare-sheet" aria-labelledby="compare-title">
  <div class="paper-heading">
    <h1 id="compare-title">{fr ? 'Comparer deux pouvoirs' : 'Compare two abilities'}</h1>
    <button
      class="bw-small"
      aria-label={fr ? 'Fermer la comparaison' : 'Close comparison'}
      onclick={close}><Icon name="close" /></button
    >
  </div>
  <div class="power-pair">
    {#each pair as p, i (i)}
      {#if p}
        <section>
          <select
            aria-label={(fr ? 'Pouvoir ' : 'Ability ') + (i + 1)}
            value={p.id}
            onchange={(e) => {
              picks = pair.map((q, j) => (i === j ? e.currentTarget.value : (q?.id ?? '')))
            }}
          >
            {#each abilities as candidate (candidate.id)}
              <option value={candidate.id} disabled={candidate === pair[1 - i]}
                >{candidate.name}</option
              >
            {/each}
          </select>
          {#key p.id}
            <Artwork power={p} />
            <p>{p.summary || $t.discovery.ability.capped}</p>
            {#if p.profile}
              {#if p.profile.rule !== p.summary}<p class="limit">{p.profile.rule}</p>{/if}
              <p class="limit">{$t.abilities.cost(p.profile.cost)}</p>
            {/if}
            <Sources power={p} {chapters} />
            <div class="compare-actions">
              {#if p.profile}<button class="bw-soft" onclick={() => activate(p)}
                  >{fr ? 'Essayer' : 'Try'}</button
                >{/if}
              <a href={$link('/abilities/' + p.id)}>Dossier →</a>
              {@render bookmark(p)}
            </div>
          {/key}
        </section>
      {/if}
    {/each}
  </div>
</section>
