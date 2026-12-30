<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import {
    settings,
    save,
    messages,
    unread,
    loading,
    refresh,
    checked,
    unavailable,
  } from '$lib/alerts/client'
  import { markRead, mentions, key, type Rule, type Item } from '$lib/alerts/model'
  import { scopesText, title } from './watch'
  import Icon from '../community/Icon.svelte'
  import Signal from './Signal.svelte'
  import Face from '$lib/war/movements/Face.svelte'
  let {
    edit,
    inboxDeck = $bindable(0),
    all = $bindable(false),
    rulesOnly = false,
    compose,
    showJournal,
    locate,
  }: {
    edit: (rule: Rule) => void
    inboxDeck: number
    all: boolean
    rulesOnly: boolean
    compose: () => void
    showJournal: () => void
    locate: (subject: NonNullable<Item['passenger']>) => (() => void) | undefined
  } = $props()
  const fr = $derived($locale === 'fr')
  const names = $derived(scopesText(fr))
  let focus = $state(''),
    priority = $state(false)
  const selected = $derived($settings.rules.find((rule) => key(rule) === focus))
  const items = $derived(
    (all ? $messages : $unread).filter(
      (i) =>
        (!inboxDeck || mentions(i, inboxDeck)) &&
        (!selected || i.reasons.includes(selected)) &&
        (!priority || i.priority),
    ),
  )
  const when = $derived(
    $checked
      ? new Date($checked).toLocaleTimeString($locale, { hour: '2-digit', minute: '2-digit' })
      : '',
  )
  function read(items: Item[]) {
    save({ ...$settings, rules: markRead($settings.rules, items) })
  }
  function toggle(rule: Rule, change: Partial<Rule>) {
    save({
      ...$settings,
      rules: $settings.rules.map((r) => (r === rule ? { ...r, ...change } : r)),
    })
  }
  function remove(rule: Rule) {
    if (selected === rule) focus = ''
    save({ ...$settings, rules: $settings.rules.filter((r) => r !== rule) })
  }
</script>

<div class="rule-list" class:complete={rulesOnly}>
  {#each $settings.rules as rule (key(rule))}
    <section class="rule" class:paused={rule.paused}>
      <button
        class="rule-title"
        class:chosen={selected === rule}
        onclick={() => {
          inboxDeck = 0
          focus = selected === rule ? '' : key(rule)
          all = true
          showJournal()
        }}
      >
        <i></i><strong>{title(rule, fr)}</strong>
        <b>{$unread.filter((i) => i.reasons.includes(rule)).length}</b>
      </button>
      {#if rule.exclude}<p>{fr ? 'Sans' : 'Excluding'} {rule.exclude}</p>{/if}
      <div class="rule-actions">
        <button onclick={() => toggle(rule, { paused: !rule.paused })}
          >{rule.paused ? (fr ? 'Reprendre' : 'Resume') : 'Pause'}</button
        >
        <button onclick={() => edit(rule)}>{fr ? 'Modifier' : 'Edit'}</button>
        <button onclick={() => remove(rule)}>{fr ? 'Supprimer' : 'Delete'}</button>
        <button
          class="flag"
          aria-label={fr ? 'Prioritaire' : 'Priority'}
          aria-pressed={!!rule.priority}
          onclick={() => toggle(rule, { priority: !rule.priority })}
          ><Signal name="flag" size={16} /></button
        >
      </div>
    </section>
  {:else}<p>
      {fr ? 'Aucune alerte enregistrée sur ce navigateur.' : 'No alerts saved in this browser.'}
    </p>{/each}
</div>
{#if rulesOnly || !$settings.rules.length}
  <button class="add" onclick={compose}
    ><Icon name="plus" />{fr ? 'Nouvelle alerte' : 'New alert'}</button
  >
{/if}
{#if !rulesOnly}
  <div class="sorting">
    <button aria-pressed={!all} onclick={() => (all = false)}
      >{fr ? 'Non lus' : 'Unread'} <b aria-hidden="true">{$unread.length}</b></button
    >
    <button aria-pressed={all} onclick={() => (all = true)}>{fr ? 'Tous' : 'All'}</button>
    <button
      aria-label={fr ? 'Prioritaires uniquement' : 'Priority only'}
      aria-pressed={priority}
      onclick={() => (priority = !priority)}><Signal name="flag" size={16} /></button
    >
    <button
      class="reload"
      disabled={$loading}
      aria-label={fr ? 'Actualiser' : 'Refresh'}
      title={fr ? 'Actualiser' : 'Refresh'}
      onclick={() => refresh($locale, true)}><Icon name="reset" size={19} /></button
    >
  </div>
  <div class="summary">
    <small>{when}</small>
    <button disabled={!items.some((i) => i.unread)} onclick={() => read(items)}
      >{fr ? 'Tout marquer comme lu' : 'Mark all read'}</button
    >
  </div>
  {#if inboxDeck}<button class="chosen text-btn" onclick={() => (inboxDeck = 0)}
      >{fr ? 'Pont' : 'Deck'} {inboxDeck}<Icon name="close" size={14} /></button
    >{/if}
  {#if selected}<button class="chosen text-btn" onclick={() => (focus = '')}
      >{title(selected, fr)} <Icon name="close" size={14} /></button
    >{/if}
  {#if $unavailable}<p role="status">
      {fr ? 'Certaines sources sont indisponibles.' : 'Some sources are unavailable.'}
    </p>{/if}
  <div class="bulletins">
    {#each items as item (item.token)}
      {@const visit = item.passenger && locate(item.passenger)}
      <article class:fresh={item.unread} class:has-face={!!item.passenger}>
        {#if item.passenger}<Face person={item.passenger} size={34} />{/if}
        <small
          >{#if item.priority}<Signal name="flag" size={13} />{/if}{names[item.kind]}{item.chapter
            ? ' · Ch. ' + item.chapter
            : ''}{item.author ? ' · ' + item.author : ''}</small
        >
        <h3><a href={$link(item.path)} onclick={() => read([item])}>{item.title}</a></h3>
        {#if visit}
          <button
            class="text-btn visit"
            onclick={() => {
              read([item])
              visit()
              compose()
            }}><Icon name="compass" size={15} />{fr ? 'Voir sur place' : 'See location'}</button
          >
        {:else}
          <p>{item.reasons.map((r) => title(r, fr)).join(' / ')}</p>
        {/if}
        {#if item.unread}<button class="text-btn" onclick={() => read([item])}
            ><Icon name="check" size={15} />{fr ? 'Marquer comme lu' : 'Mark read'}</button
          >{/if}
      </article>
    {:else}
      {#if $settings.rules.length}<p role="status">
          {$loading
            ? '…'
            : fr
              ? 'Aucune publication pour cette sélection.'
              : 'No publications for this selection.'}
        </p>{/if}
    {/each}
  </div>
{/if}
