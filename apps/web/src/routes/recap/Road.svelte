<script lang="ts">
  import { trackEvent } from '$lib/analytics/client'
  import { link, locale } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import type { PageData } from './$types'

  let { road }: { road: PageData['road'] } = $props()
  const fr = $derived($locale === 'fr')
  const copy = $derived(readingCopy[$locale])
</script>

<section aria-labelledby="road-title">
  <h2 id="road-title">Road to 421</h2>
  {#if road.chapters.length}
    <p>
      {fr
        ? 'Revisitez la traversée depuis le chapitre 359, sans dépasser votre lecture. Durées indicatives, sources comprises.'
        : 'Revisit the voyage from chapter 359 up to your last chapter. Times include a look at the sources.'}
    </p>
    {#key road}
      <form method="get" action={$link('/recap') + '#road-results'} onsubmit={() => trackEvent('road_start')}>
        <label>
          {copy.chapter}
          <select name="chapter" required value={road.chapter ?? ''}>
            <option value="" disabled>{fr ? 'Choisir' : 'Choose'}</option>
            {#each road.chapters as number (number)}
              <option value={number}>{number}</option>
            {/each}
          </select>
        </label>
        <label>
          {fr ? 'Temps disponible' : 'Time available'}
          <select name="minutes" value={road.minutes}>
            {#each road.budgets as budget (budget)}
              <option value={budget}>{budget} min</option>
            {/each}
          </select>
        </label>
        <label>
          {fr ? 'Parcours' : 'Reading path'}
          <select name="focus" value={road.track}>
            {#each road.tracks as track (track.id)}
              <option value={track.id}>{track.label}</option>
            {/each}
          </select>
        </label>
        <button type="submit">{fr ? 'Préparer ma reprise' : 'Build my recap'}</button>
      </form>
    {/key}
    {#if road.ready}
      <div id="road-results">
        <h3>{copy.chapterName} {road.chapter} · {road.minutes} min</h3>
        {#if road.steps.length}
          <ol>
            {#each road.steps as step (step.number)}
              <li>
                <a
                  href={$link(step.href)}
                  onclick={() => trackEvent('road_source', { minutes: road.minutes, focus: road.track })}
                >{copy.chapterName} {step.number}</a>
                {step.summary}
              </li>
            {/each}
          </ol>
        {:else}
          <p>
            {fr
              ? 'Aucune étape à ce chapitre. Choisissez « Toute la traversée ».'
              : 'No steps yet at this chapter. Choose “Whole voyage”.'}
          </p>
        {/if}
      </div>
    {/if}
  {:else}
    <p>{fr ? 'La traversée commence au chapitre 359.' : 'The voyage starts at chapter 359.'}</p>
  {/if}
</section>

<style>
  section {
    margin-block: 1.5rem;
    padding: clamp(0.75rem, 3vw, 1.5rem);
    border: 1px solid var(--line-default);
    background: var(--surface-void);
  }
  h2 {
    margin: 0;
  }
  h2, a, button {
    color: var(--accent-gold-bright);
  }
  form {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 1rem;
  }
  label {
    display: grid;
    gap: 0.4rem;
    flex: 1 1 11rem;
    min-width: 0;
  }
  select, button {
    font: inherit;
    min-height: 44px;
    min-width: 0;
    max-width: 100%;
    padding: 0.5rem;
    border: 1px solid var(--line-default);
    background: var(--surface-void);
    cursor: pointer;
  }
  select {
    color: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--accent-gold-bright);
    outline-offset: 3px;
  }
  #road-results {
    scroll-margin-top: 5rem;
  }
  ol {
    padding-inline-start: 1.5rem;
  }
  li {
    line-height: 1.6;
    margin-block: 1rem;
  }
  a {
    display: block;
    padding-block: 0.6rem;
  }
</style>
