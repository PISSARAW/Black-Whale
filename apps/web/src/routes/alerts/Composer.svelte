<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import {
    results,
    settings,
    save,
    chapter,
    loading,
    refresh,
    unavailable,
  } from '$lib/alerts/client'
  import { key, valid, matches, maxRules, scopes, type Rule } from '$lib/alerts/model'
  import { blank, createRule, scopesText, type Draft } from './watch'
  import Icon from '../community/Icon.svelte'
  import Signal from './Signal.svelte'
  let {
    done,
    deck = $bindable(0),
    query = $bindable(''),
  }: { done: () => void; deck: number; query: string } = $props()
  const fr = $derived($locale === 'fr')
  let draft = $state<Draft>(blank()),
    editing = $state<string>(),
    advanced = $state(false)
  $effect(() => {
    query = draft.query.trim()
  })
  let field: HTMLInputElement
  let width = $state(1200)
  const filter = $derived({ ...draft, deck: deck || undefined })
  const previous = $derived($settings.rules.find((r) => key(r) === editing))
  const duplicate = $derived(
    $settings.rules.some((r) => key(r) !== editing && key(r) === key(filter)),
  )
  const blocked = $derived(!previous && $settings.rules.length >= maxRules)
  const options = $derived(scopesText(fr))
  const good = $derived(valid(filter) && (!filter.chapter || filter.chapter <= ($chapter ?? 0)))
  const preview = $derived(good ? $results.filter((i) => matches(i, filter)) : [])
  const action = $derived(
    previous ? (fr ? 'Enregistrer' : 'Save') : fr ? 'Créer une alerte' : 'Create alert',
  )
  const ready = $derived(!blocked && !duplicate && good && $chapter !== null && !$loading)
  function reset() {
    draft = blank()
    editing = undefined
    advanced = false
    deck = 0
  }
  export function edit(rule: Rule) {
    editing = key(rule)
    draft = { ...rule, exclude: rule.exclude ?? '' }
    deck = rule.deck ?? 0
    advanced = true
    field.focus({ preventScroll: true })
  }
  export function pick(number: number) {
    deck = number
    advanced = true
  }
  export function watch(name: string) {
    reset()
    draft = { ...blank(), scope: 'movement', query: name }
    advanced = true
  }
  export function dismiss() {
    if (!advanced) return false
    advanced = false
    return true
  }
  function submit(e: SubmitEvent) {
    e.preventDefault()
    if (!ready) return
    const read = previous && editing === key(filter) ? previous.read : preview.map((i) => i.token)
    const rule = createRule(filter, read, previous)
    const rules = previous
      ? $settings.rules.map((r) => (r === previous ? rule : r))
      : [rule, ...$settings.rules]
    save({ ...$settings, rules })
    reset()
    done()
  }
</script>

<form class="composer" onsubmit={submit} bind:clientWidth={width}>
  {#if advanced}
    <div class="options">
      <header>
        <h2>{previous ? (fr ? 'Modifier l’alerte' : 'Edit alert') : fr ? 'Filtres' : 'Filters'}</h2>
        <button type="button" class="text-btn" onclick={reset}
          >{fr ? 'Réinitialiser' : 'Reset'}</button
        >
        <button
          type="button"
          class="tool"
          aria-label={fr ? 'Fermer les filtres' : 'Close filters'}
          onclick={() => (advanced = false)}><Icon name="close" /></button
        >
      </header>
      <div class="levels">
        <Signal name="decks" size={18} />{fr ? 'Pont' : 'Deck'}
        {#each [0, 1, 2, 3, 4, 5] as n (n)}<button
            type="button"
            aria-pressed={deck === n}
            onclick={() => (deck = n)}>{n || (fr ? 'Tous' : 'All')}</button
          >{/each}
        {#if deck}<a
            title={fr ? 'Ouvrir dans Ship' : 'Open in Ship'}
            href={$link('/ship') + '?tier=tier-' + deck}>Ship ↗</a
          >{/if}
      </div>
      {#if deck}<p>
          {fr
            ? 'Seules les mentions explicites de ce pont sont retenues.'
            : 'Only explicit references to this deck will match.'}
        </p>{/if}
      <div class="filter-grid">
        <label
          >{fr
            ? 'Exclure ces mots, séparés par des virgules'
            : 'Exclude words, separated by commas'}<input
            type="text"
            bind:value={draft.exclude}
            maxlength="120"
            placeholder={fr ? 'Bande-annonce, duel' : 'Trailer, duel'}
          /></label
        >
        <label
          >{fr ? 'Chapitre précis' : 'Exact chapter'}<input
            type="number"
            min="1"
            max={$chapter ?? undefined}
            bind:value={draft.chapter}
            placeholder={fr ? 'Tous' : 'All'}
          /></label
        >
      </div>
      <label class="switch"
        ><input type="checkbox" bind:checked={draft.priority} /><Signal name="flag" size={16} />{fr
          ? 'Prioritaire'
          : 'Priority'}</label
      >
    </div>
  {/if}
  <div class="entry">
    <label class="topic"
      ><Icon name="search" size={18} /><span>{fr ? 'Sujet de la veille' : 'Watch subject'}</span
      ><input
        aria-label={fr ? 'Mots-clés ou auteur' : 'Keywords or author'}
        bind:this={field}
        bind:value={draft.query}
        maxlength="80"
        autocomplete="off"
        placeholder={width < 283
          ? fr
            ? 'Mot-clé'
            : 'Keyword'
          : fr
            ? 'Mot-clé ou auteur'
            : 'Keyword or author'}
      /></label
    >
    <label class="scope"
      ><span>{fr ? 'Rubrique' : 'Section'}</span><select
        bind:value={draft.scope}
        aria-label={fr ? 'Rubrique' : 'Section'}
        >{#each scopes as value (value)}<option {value}>{options[value]}</option>{/each}</select
      ></label
    >
    <button
      type="button"
      class="filters tool"
      class:enabled={!!deck || !!draft.priority || !!draft.chapter || !!draft.exclude}
      aria-expanded={advanced}
      title={fr ? 'Filtres' : 'Filters'}
      aria-label={fr ? 'Filtres' : 'Filters'}
      onclick={() => (advanced = !advanced)}
      ><Signal name="rules" size={17} /><span>{fr ? 'Filtres' : 'Filters'}</span></button
    >
    <button class="create" aria-label={action} disabled={!ready} title={action}
      ><Icon name="plus" size={17} /><span>{action}</span></button
    >
  </div>
  <div
    class="preview"
    class:visible={$unavailable ||
      duplicate ||
      blocked ||
      good ||
      !!draft.chapter ||
      !!draft.exclude ||
      !!draft.priority ||
      !!previous}
    aria-live="polite"
  >
    {#if deck}<strong>{fr ? 'Pont' : 'Deck'} {deck}</strong>{/if}
    {#if $unavailable}<span>{fr ? 'Sources indisponibles' : 'Sources unavailable'}</span>
      <button type="button" disabled={$loading} onclick={() => refresh($locale, true)}
        >{fr ? 'Réessayer' : 'Retry'}</button
      >
    {:else if duplicate}{fr ? 'Cette alerte existe déjà.' : 'This alert already exists.'}
    {:else if blocked}{fr ? 'Limite de 25 alertes atteinte.' : 'Limit of 25 alerts reached.'}
    {:else if good}<span
        >{preview.length}
        {fr
          ? preview.length === 1
            ? 'résultat'
            : 'résultats'
          : preview.length === 1
            ? 'current match'
            : 'current matches'}{!previous
          ? fr
            ? ' · Seules les nouveautés seront signalées.'
            : ' · Only new matches will notify you.'
          : ''}</span
      >
    {:else if $loading}{fr ? 'Synchronisation…' : 'Syncing…'}
    {:else if draft.chapter}{fr ? 'Vérifie ta limite de lecture.' : 'Check your reading limit.'}
    {/if}
    {#if !advanced && (deck || draft.exclude || draft.chapter || draft.priority || previous)}
      <button type="button" onclick={reset}>{fr ? 'Effacer les filtres' : 'Clear filters'}</button
      >{/if}
  </div>
</form>
