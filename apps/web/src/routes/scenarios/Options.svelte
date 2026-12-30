<script module lang="ts">
  import type { Actor, Model, Row, Tie } from '$lib/scenarios/model'
  export type View =
    | { kind: 'settings' | 'stories' | 'info' }
    | { kind: 'relations'; camp?: string }
    | { kind: 'source'; tie: Tie }
    | { kind: 'steps'; row: Row }
</script>

<script lang="ts">
  import { onMount } from 'svelte'
  import { link, locale } from '$lib/i18n'
  import ResultShare from '$lib/components/ResultShare.svelte'
  import { settings, update } from '../theories/workspace/preferences'
  import Icon from '../theories/workspace/Icon.svelte'
  import { actorName, relationship, signed, storyText, tone } from './decisions'
  import { leader } from './people'
  import Face from './Face.svelte'

  let {
    view,
    open,
    close,
    stories,
    actors,
    chapter,
    max,
    path,
    summary,
    model,
    story,
    selectStory,
    change,
    names = $bindable(),
  }: {
    view: View
    open: (v: View) => void
    close: () => void
    stories: Tie[]
    actors: Actor[]
    chapter: number
    max: number
    path: string
    summary: string
    model: Model
    story: Tie
    selectStory: (t: Tie) => void
    change: (patch: Partial<Model>) => void
    names: boolean
  } = $props()
  let modal: HTMLDialogElement
  const fr = $derived($locale === 'fr')
  const heading = $derived({
    stories: fr ? 'Choisir une hypothèse' : 'Choose a hypothesis',
    settings: fr ? 'Réglages avancés' : 'Advanced settings',
    source: fr ? 'Source du scénario' : 'Scenario source',
    relations: fr ? 'Relations documentées' : 'Documented relationships',
    info: fr ? 'Comprendre les écarts' : 'Understanding changes',
    steps: fr ? 'Détail par étape' : 'Step breakdown',
  })
  const camp = $derived(view.kind === 'relations' ? view.camp : undefined)
  const list = $derived(stories.filter((t) => !camp || t.from === camp || t.to === camp))
  const actor = (id: string) => actors.find((a) => a.id === id)!
  onMount(() => {
    modal.showModal()
    return () => modal.close()
  })
  function omit(id: string) {
    change({ omitted: id })
  }
</script>

{#snippet source(t: Tie)}
  <div class="line idline">
    <Face id={leader(actor(t.from), fr).id} /><b>{relationship(t, actors)}</b><Face
      id={leader(actor(t.to), fr).id}
    />
  </div>
  <p>{t.evidence}</p>
  <a href={$link('/war?view=network&since=' + t.chapter + '&chapter=' + t.chapter)}
    >{fr ? 'Voir le réseau' : 'View network'} · Ch. {t.chapter} →</a
  >
{/snippet}
{#snippet sharing()}
  {#key path}<ResultShare {path} {summary} />{/key}
{/snippet}
<dialog
  bind:this={modal}
  aria-labelledby="scenario-options-title"
  oncancel={close}
  onclick={(e) => {
    if (e.target === modal) close()
  }}
>
  {#key view}
    <div class="sheet">
      <div class="line">
        <h2 id="scenario-options-title">{heading[view.kind]}</h2>
        <button class="mini push" onclick={close} aria-label={fr ? 'Fermer' : 'Close'}
          ><Icon name="close" /></button
        >
      </div>
      {#if view.kind === 'stories'}
        <p class="minor-copy">
          {fr ? 'Relations connues au chapitre' : 'Relationships known by chapter'}
          {chapter}
        </p>
        {#each stories as t (t.id)}
          <button
            class="fact option"
            aria-pressed={t.id === story.id}
            onclick={() => selectStory(t)}
          >
            <Face id={leader(actor(t.from), fr).id} />{storyText(t, fr).question}
            {#if story.id === t.id}<Icon name="check" />{/if}
          </button>
        {/each}
      {:else if view.kind === 'settings'}
        <form action={$link('/scenarios')} method="GET">
          <label
            >{fr ? 'Chapitre' : 'Chapter'}<input
              type="number"
              name="chapter"
              min="0"
              {max}
              value={chapter}
              required
            /></label
          >
          <button class="apply">{fr ? 'Explorer' : 'Explore'}</button>
        </form>
        <label
          >{fr ? 'Position initiale' : 'Initial stance'}
          <select
            value={model.stance}
            onchange={(e) => change({ stance: Number(e.currentTarget.value) })}
          >
            <option value={100}>{fr ? 'Pour' : 'For'} (+100)</option><option value={-100}
              >{fr ? 'Contre' : 'Against'} (−100)</option
            >
          </select>
        </label>
        <label
          >{fr ? 'Réaction du réseau' : 'Network response'}
          <select
            value={model.response}
            onchange={(e) => change({ response: Number(e.currentTarget.value) })}
          >
            {#each [0.25, 0.5, 0.75] as rate, i (rate)}
              <option value={rate}
                >{(fr ? ['Prudente', 'Modérée', 'Rapide'] : ['Cautious', 'Moderate', 'Rapid'])[i]} · {rate *
                  100}%</option
              >
            {/each}
          </select>
        </label>
        <label
          >{fr ? 'Lien à retirer du scénario' : 'Link to remove in scenario'}
          <select value={model.omitted} onchange={(e) => omit(e.currentTarget.value)}>
            <option value="">{fr ? 'Aucun' : 'None'}</option>
            {#each stories as t (t.id)}<option value={t.id}
                >{relationship(t, actors)} · Ch. {t.chapter}</option
              >{/each}
          </select>
        </label>
        <label class="toggle"
          ><input type="checkbox" bind:checked={names} />{fr
            ? 'Afficher les noms des membres'
            : 'Show member names'}</label
        >
        <div class="line mobile-only">
          <button class="apply" onclick={() => update((s) => ({ night: !s.night }))}
            >{$settings.night
              ? fr
                ? 'Mode clair'
                : 'Light mode'
              : fr
                ? 'Mode sombre'
                : 'Dark mode'}</button
          >
          <button
            class="apply"
            onclick={() => update((s) => ({ scene: s.scene === 'earth' ? 'sea' : 'earth' }))}
            >{$settings.scene === 'earth'
              ? fr
                ? 'La Traversée'
                : 'The Crossing'
              : 'Hunter Earth'}</button
          >
        </div>
        <button class="fact" onclick={() => open({ kind: 'relations' })}
          ><Icon name="book" />{heading.relations}<Icon name="right" /></button
        >
        {@render sharing()}
        <div class="line">
          <a data-sveltekit-reload href={$link('/scenarios')}>{fr ? 'Réinitialiser' : 'Reset'}</a>
          <button class="apply push" onclick={close}>{fr ? 'Voir la carte' : 'View map'}</button>
        </div>
      {:else if view.kind === 'source'}
        {@const tie = view.tie}
        <h3>Ch. {tie.chapter} · {tie.label}</h3>
        {@render source(tie)}
        <div class="divider"></div>
        {#if tie.id !== story.id}<button class="fact" onclick={() => selectStory(tie)}
            ><Icon name="branch" />{storyText(tie, fr).question}</button
          >{/if}
        <button class="fact" onclick={() => open({ kind: 'relations' })}
          ><Icon name="book" />{heading.relations}<Icon name="right" /></button
        >
      {:else if view.kind === 'relations'}
        {#each list as t (t.id)}
          <details class="record">
            <summary
              >{relationship(t, actors)} · Ch. {t.chapter}
              {#if t.id === model.omitted}<small
                  >{fr ? 'Retiré du scénario' : 'Removed from scenario'}</small
                >{/if}
            </summary>
            <h3>{t.label}</h3>
            {@render source(t)}
          </details>
        {/each}
        {#if camp}<button class="fact" onclick={() => open({ kind: 'relations' })}
            >{fr ? 'Toutes les relations' : 'All relationships'}<Icon name="right" /></button
          >{/if}
      {:else if view.kind === 'steps'}
        {@const row = view.row}
        <h3>{actorName(row)}</h3>
        <table>
          <thead
            ><tr
              ><th>{fr ? 'Étape' : 'Step'}</th><th>{fr ? 'Référence' : 'Baseline'}</th><th
                >{fr ? 'Scénario' : 'Scenario'}</th
              ><th>{fr ? 'Écart' : 'Change'}</th></tr
            ></thead
          >
          <tbody
            >{#each row.values as n, i (i)}
              {@const diff = n - row.baseline[i]}
              <tr class:current={model.steps === i}
                ><th>{i}</th><td>{signed(row.baseline[i])}</td><td>{signed(n)}</td><td
                  class={tone(diff)}>{signed(diff)}</td
                ></tr
              >
            {/each}</tbody
          >
        </table>
        <button class="fact" onclick={() => open({ kind: 'info' })}
          ><Icon name="info" />{heading.info}<Icon name="right" /></button
        >
      {:else}
        <h3>{fr ? 'Simulation hypothétique' : 'Hypothetical simulation'} · Ch. {chapter}</h3>
        <p>
          {fr
            ? 'Chaque score va de −100 (opposition) à +100 (soutien). L’écart compare le scénario à un réseau où tous les liens restent actifs avec une réaction de 50 %.'
            : 'Scores range from −100 (opposition) to +100 (support). Each change compares your scenario with all links active and a 50% response.'}
        </p>
        <p>
          {fr
            ? 'Le camp initial garde sa position. Les autres partent de zéro et se rapprochent à chaque étape de la moyenne des positions reçues à l’étape précédente, selon le taux choisi.'
            : 'The initiating camp holds its stance. The others start at zero and move toward the previous average of incoming positions at the selected rate.'}
        </p>
        <p>
          {fr
            ? 'Les conflits inversent le signe. Le contrôle et le patronage suivent la flèche. Les autres liens agissent dans les deux sens.'
            : 'Conflict reverses the sign. Control and patronage follow the arrow. Other links work in both directions.'}
        </p>
        <p class="minor-copy">
          {fr
            ? 'Les coefficients sont illustratifs. Ces écarts ne prédisent ni les intentions des personnages ni la probabilité d’un événement.'
            : 'The coefficients are illustrative. These changes do not predict characters’ intentions or the probability of events.'}
        </p>
        <button class="fact" onclick={() => open({ kind: 'settings' })}
          ><Icon name="settings" />{heading.settings}<Icon name="right" /></button
        >
        {@render sharing()}
      {/if}
    </div>
  {/key}
</dialog>

<style>
  dialog {
    background: var(--paper);
    color: var(--ink);
    border: 0;
    border-radius: 20px;
    margin: auto;
    padding: 0;
    width: min(402px, calc(100vw - 28px));
    max-height: calc(100dvh - 38px);
    overscroll-behavior: contain;
    box-shadow: 0 12px 52px #030e2430;
  }
  dialog::backdrop {
    background: #01081870;
  }
  .sheet {
    padding: 18px 22px 21px;
  }
  :global(#hs-influence) .sheet h3 {
    margin: 16px 0 12px;
    font-size: 15px;
    font-weight: 680;
  }
  :global(#hs-influence) .sheet p {
    margin: 10px 0 14px;
    line-height: 1.55;
  }
  form {
    display: flex;
    align-items: end;
    gap: 12px;
  }
  a {
    color: var(--blue);
    font-weight: 620;
    font-size: 13px;
  }
  form label {
    flex: 1;
  }
  label {
    font-size: 13px;
    display: grid;
    gap: 4px;
    margin-top: 12px;
    color: var(--sub);
  }
  :global(#hs-influence) .sheet :is(select, input:not([type='checkbox'])) {
    width: 100%;
    background: var(--wing);
    color: var(--ink);
    border-radius: 8px;
    border: 1px solid var(--line);
    font-size: 14px;
    padding: 8px;
    min-height: 40px;
  }
  :global(#hs-influence) .sheet .toggle {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
  }
  input[type='checkbox'] {
    accent-color: var(--blue);
    width: 16px;
    height: 16px;
  }
  :global(#hs-influence) .sheet .apply {
    font-size: 13px;
    min-height: 40px;
    padding: 0 16px;
    background: var(--active);
    color: var(--blue);
    font-weight: 620;
  }
  :global(#hs-influence) .sheet .apply:hover {
    filter: brightness(0.93);
  }
  :global(#hs-influence) .sheet .option {
    padding: 8px;
    min-height: 50px;
    color: var(--body);
    font-size: 13px;
  }
  :global(#hs-influence) .sheet .option[aria-pressed='true'] {
    background: var(--active);
    color: var(--blue);
  }
  .record {
    border-bottom: 1px solid var(--line);
    padding: 12px 0;
    font-size: 13px;
  }
  .record summary {
    cursor: pointer;
    font-weight: 620;
  }
  small {
    display: block;
    color: var(--loss);
  }
  table {
    width: 100%;
    text-align: right;
    font-size: 13px;
    border-collapse: collapse;
  }
  th,
  td {
    padding: 8px 4px;
    border-top: 1px solid var(--line);
  }
  th:first-child {
    text-align: left;
  }
  .current {
    background: var(--active);
    font-weight: 650;
  }
  .sheet :global(.result-share) {
    color: var(--body);
    background: var(--wing);
    border-color: var(--line);
    font: inherit;
    font-size: 13px;
  }
  .sheet :global(.result-share summary) {
    color: var(--blue);
  }
  :global(#hs-influence) .sheet :global(.result-share textarea) {
    background: var(--paper);
    font: inherit;
    color: var(--ink);
    border: 1px solid var(--line);
  }
  :global(#hs-influence) .sheet :global(.result-share :is(a, button)) {
    background: var(--active);
    padding: 7px 10px;
    color: var(--blue);
    border-radius: 16px;
    font-size: 13px;
  }
</style>
