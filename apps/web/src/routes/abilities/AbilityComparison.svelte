<script lang="ts">
  import { link, locale, t } from '$lib/i18n'

  type Entry = {
    id: string
    name: string
    owner: string
    category: string
    sources: number[]
    description: string
  }

  let { abilities, capped }: { abilities: Entry[]; capped: boolean } = $props()
  let ids = $state(['', ''])
  const fr = $derived($locale === 'fr')
</script>

<section id="compare" aria-labelledby="compare-title">
  <h2 id="compare-title">{fr ? 'Comparer deux pouvoirs de Nen' : 'Compare two Nen abilities'}</h2>
  {#if abilities.length < 2}
    <p>
      {fr
        ? 'Moins de deux pouvoirs sont disponibles à ce chapitre.'
        : 'Fewer than two abilities are available at this chapter.'}
    </p>
  {:else}
    {#if capped}<p>{$t.discovery.ability.capped}</p>{/if}
    <div class="pair">
      {#each [0, 1] as index (index)}
        {@const entry = abilities.find((item) => item.id === ids[index])}
        <div>
          <label>
            {fr ? 'Pouvoir' : 'Ability'}
            {index + 1}
            <select bind:value={ids[index]}>
              <option value="">{fr ? 'Choisir un pouvoir' : 'Choose an ability'}</option>
              {#each abilities as ability (ability.id)}
                <option value={ability.id} disabled={ability.id === ids[1 - index]}
                  >{ability.name}</option
                >
              {/each}
            </select>
          </label>
          {#if entry}
            <h3><a href={$link('/abilities/' + entry.id)}>{entry.name}</a></h3>
            {#if !capped}
              <p>
                {entry.owner} · {entry.category === 'unknown'
                  ? $t.abilities.unknownCategory
                  : entry.category}
              </p>
              <p>{entry.description}</p>
            {/if}
            <strong>{$t.abilities.sources}</strong>
            <p>{entry.sources.map((n) => 'ch. ' + n).join(' · ') || '—'}</p>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</section>

<style>
  section {
    scroll-margin-top: 6rem;
    padding: 1.2rem;
    margin-block: 1.5rem;
    border: 1px solid var(--line-default);
    border-radius: 0.6rem;
  }
  h2 {
    font-size: 1.1rem;
    margin: 0 0 1rem;
  }
  .pair {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: 1.4rem;
    overflow-wrap: anywhere;
  }
  select {
    display: block;
    width: 100%;
    padding: 0.7rem;
    margin-top: 0.4rem;
    color: inherit;
    background: #101923;
    border: 1px solid var(--line-default);
    border-radius: 0.35rem;
    font: inherit;
  }
  a {
    color: var(--accent-gold-bright);
  }
  p {
    line-height: 1.55;
  }
</style>
