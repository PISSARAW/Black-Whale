<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { page } from '$app/stores'
  import {
    settings,
    temporary,
    results,
    save,
    messages,
    unread,
    chapter,
    refresh,
    loading,
    unavailable,
  } from '$lib/alerts/client'
  import {
    key,
    markRead,
    matches,
    maxRules,
    scopes,
    valid,
    type Rule,
    type Scope,
    type Item,
  } from '$lib/alerts/model'
  import './alerts.css'
  let query = ''
  let scope: Scope = $page.url.searchParams.get('scope') === 'news' ? 'news' : 'all'
  let all = false
  let warning = ''
  $: fr = $locale === 'fr'
  $: names = fr
    ? {
        all: 'Tout',
        chapter: 'Chapitres',
        film: 'Cinéma',
        theory: 'Théories',
        news: 'Hunter News',
        following: 'Abonnements',
      }
    : {
        all: 'Everything',
        chapter: 'Chapters',
        film: 'Cinema',
        theory: 'Theories',
        news: 'Hunter News',
        following: 'Following',
      }
  $: draft = { scope, query: query.trim() }
  $: duplicate = $settings.rules.some((r) => key(r) === key(draft))
  $: existing = valid(draft) ? $results.filter((i) => matches(i, draft)) : []
  $: rows = all ? $messages : $unread
  function create() {
    if (!valid(draft) || duplicate || $settings.rules.length >= maxRules || $chapter === null)
      return
    const rule = { ...draft, paused: false, read: existing.map((i) => i.token) }
    save({ ...$settings, rules: [...$settings.rules, rule] })
    query = ''
    scope = 'all'
    all = true
  }
  function change(rule: Rule, remove = false) {
    const rules = $settings.rules.filter((r) => r !== rule)
    if (!remove) rules.push({ ...rule, paused: !rule.paused })
    save({ ...$settings, rules })
  }
  function read(items: Item[]) {
    save({ ...$settings, rules: markRead($settings.rules, items) })
  }
  async function toggleDesktop() {
    warning = ''
    if ($settings.desktop) {
      save({ ...$settings, desktop: false })
      return
    }
    try {
      if (!('Notification' in window) || (await Notification.requestPermission()) !== 'granted')
        throw Error()
      save({ ...$settings, desktop: true, notified: $unread.map((i) => i.token) })
    } catch {
      warning = fr
        ? 'Notifications indisponibles ou refusées. Les alertes restent visibles ici.'
        : 'Notifications unavailable or denied. Alerts remain available here.'
    }
  }
</script>

<svelte:head
  ><title>Hunter Alerts · Explore Black Whale</title><meta
    name="robots"
    content="noindex,nofollow"
  /></svelte:head
>
<main class="hunter-alerts">
  <a href={$link('/discover/feed')}>← Discover</a>
  <h1>Hunter Alerts</h1>
  <a href={$link('/news')}>Hunter News →</a>
  {#if $chapter !== null}<small>CH. {$chapter}</small>{/if}
  <p>
    {fr
      ? 'Surveille les nouvelles publications de Discover jusqu’à ton chapitre. Les règles restent dans ce navigateur.'
      : 'Track Discover releases up to your chapter. Rules stay in this browser.'}
  </p>
  <form on:submit|preventDefault={create}>
    <label
      >{fr ? 'Mots-clés ou auteur' : 'Keywords or author'}<input
        disabled={$chapter === null}
        maxlength="80"
        bind:value={query}
        placeholder="Kurapika"
      /></label
    >
    <label
      >{fr ? 'Rubrique' : 'Section'}<select disabled={$chapter === null} bind:value={scope}>
        {#each scopes as k (k)}<option value={k}>{names[k]}</option>{/each}
      </select></label
    >
    <button
      class="create"
      disabled={!valid(draft) ||
        duplicate ||
        $settings.rules.length >= maxRules ||
        $chapter === null}>{fr ? 'Créer une alerte' : 'Create alert'}</button
    >
  </form>
  <p aria-live="polite">
    {#if duplicate}{fr ? 'Cette alerte existe déjà.' : 'This alert already exists.'}
    {:else if $settings.rules.length >= maxRules}{fr
        ? 'Limite de 25 alertes atteinte.'
        : 'Limit of 25 alerts reached.'}
    {:else if valid(draft)}{existing.length}
      {fr
        ? 'résultat(s) actuel(s), classés comme lus à la création.'
        : 'existing result(s), marked read on creation.'}
    {:else}{fr
        ? 'Saisis un mot ou sélectionne une rubrique entière.'
        : 'Enter a keyword or select an entire section.'}{/if}
  </p>
  {#if $temporary}<p role="status">
      {fr
        ? 'Stockage indisponible. Modifications temporaires.'
        : 'Storage unavailable. Changes are temporary.'}
    </p>{/if}
  {#if $unavailable}<p role="status">
      {fr ? 'Certaines sources sont indisponibles.' : 'Some sources are unavailable.'}
    </p>{/if}
  <div class="columns">
    <aside>
      <h2>{fr ? 'Mes alertes' : 'My alerts'} · {$settings.rules.length}</h2>
      {#each $settings.rules as rule (key(rule))}
        <section>
          <strong>{rule.query || names[rule.scope]}</strong>
          {#if rule.query}<small>{names[rule.scope]}</small>{/if}
          <div class="actions">
            <button on:click={() => change(rule)}
              >{rule.paused ? (fr ? 'Reprendre' : 'Resume') : 'Pause'}</button
            >
            <button on:click={() => change(rule, true)}>{fr ? 'Supprimer' : 'Delete'}</button>
          </div>
        </section>
      {/each}
      <p>
        {fr
          ? 'Vérification toutes les cinq minutes quand le site est visible. Les notifications ne contiennent aucun titre.'
          : 'Checks every five minutes while the site is visible. Notifications contain no titles.'}
      </p>
      <button aria-pressed={$settings.desktop} on:click={toggleDesktop}
        >{$settings.desktop
          ? fr
            ? 'Désactiver les notifications'
            : 'Disable notifications'
          : fr
            ? 'Activer les notifications'
            : 'Enable notifications'}</button
      >
      <p role="status">{warning}</p>
    </aside>
    <div>
      <h2>{fr ? 'Nouveautés' : 'New items'} · {$unread.length}</h2>
      <div class="actions">
        <button aria-pressed={!all} on:click={() => (all = false)}
          >{fr ? 'Non lus' : 'Unread'}</button
        >
        <button aria-pressed={all} on:click={() => (all = true)}>{fr ? 'Tous' : 'All'}</button>
        <button disabled={!$unread.length} on:click={() => read($unread)}
          >{fr ? 'Tout marquer comme lu' : 'Mark all read'}</button
        >
        <button disabled={$loading} on:click={() => refresh($locale, true)}
          >{fr ? 'Actualiser' : 'Refresh'}</button
        >
      </div>
      {#each rows as row (row.path)}
        <article>
          <small
            >{row.unread ? '● ' : ''}{names[row.kind]}
            {row.chapter !== null ? ' · Ch. ' + row.chapter : ''}
            {row.author ?? ''}</small
          >
          <h3><a href={$link(row.path)} on:click={() => read([row])}>{row.title}</a></h3>
          <p>{row.reasons.map((r) => r.query || names[r.scope]).join(' · ')}</p>
          {#if row.unread}<button on:click={() => read([row])}
              >{fr ? 'Marquer comme lu' : 'Mark read'}</button
            >{/if}
        </article>
      {:else}
        <p>
          {$loading
            ? '…'
            : fr
              ? 'Aucun résultat à afficher pour tes alertes actives.'
              : 'No results for your active alerts.'}
        </p>
      {/each}
    </div>
  </div>
</main>
