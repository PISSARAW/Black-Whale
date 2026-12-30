<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { page } from '$app/state'
  import { link } from '$lib/i18n'
  import { warPages } from '../pages'
  import {
    councilView,
    matches,
    shortName,
    type Layer,
    type Prince,
    type Royal,
    type View,
  } from './model'
  import Emblem from './Emblem.svelte'
  import Header from './Header.svelte'
  import Deck from './Deck.svelte'
  import Register from './Register.svelte'
  import Dossier from './Dossier.svelte'
  import './council.css'

  let {
    princes,
    chapter,
    max,
    since,
    fr,
  }: {
    princes: Prince[]
    chapter: number
    max: number
    since: number
    fr: boolean
  } = $props()
  const hasRooms = $derived(princes.some((prince) => prince.room))
  const view = $derived(councilView(page.url.searchParams.get('group'), hasRooms))
  const suffix = $derived(chapter < max ? '?chapter=' + chapter : '')
  let ready = $state(false)
  onMount(() => {
    ready = true
  })
  let query = $state('')
  const filtered = $derived(princes.filter((p) => matches(p, query)))
  let trail = $state<Royal[]>([])
  let layer = $state<Layer | null>(null)
  let open = $state(false)
  let ledger: HTMLElement | undefined = $state()
  const person = $derived(trail.at(-1) ?? princes[0])
  const previous = $derived(trail.at(-2))
  const registerView = $derived(
    layer === 'family' ? 'queens' : layer === 'politics' ? 'ties' : 'succession',
  )
  function destination(key: View) {
    return $link(
      warPages.council.path + '?chapter=' + chapter + (key === 'plan' ? '' : '&group=' + key),
    )
  }
  async function resetScroll(focus = false) {
    await tick()
    if (!ledger) return
    ledger.scrollTop = 0
    if (focus) ledger.querySelector('h2')?.focus({ preventScroll: true })
  }
  function changeView() {
    query = ''
    open = false
    void resetScroll()
  }
  function select(member: Royal) {
    trail = [member]
    if (view === 'plan') changeView()
    else {
      open = true
      void resetScroll(true)
    }
  }
  function jump(member: Prince, next: Layer | null) {
    trail = [member]
    layer = next
    changeView()
    // An institution has no cabin. Its evidence is in the prince’s dossier.
    if (!next) open = true
  }
  function visit(member: Royal) {
    trail = [...(trail.length ? trail : [person]), member]
    void resetScroll(true)
  }
  function back() {
    trail = trail.slice(0, -1)
    void resetScroll(true)
  }
  function toggleSheet() {
    open = !open
    void resetScroll()
  }
  function escape(event: KeyboardEvent) {
    if (
      event.key !== 'Escape' ||
      event.defaultPrevented ||
      event.target instanceof HTMLInputElement
    )
      return
    if (open) {
      toggleSheet()
      ledger?.querySelector<HTMLButtonElement>('.expand')?.focus({ preventScroll: true })
    } else layer = null
  }
  async function search() {
    if (view !== 'plan' || !filtered[0]) return
    select(filtered[0])
    await tick()
    const expand = ledger?.querySelector<HTMLButtonElement>('.expand')
    if (expand?.offsetWidth) expand.focus({ preventScroll: true })
    else ledger?.querySelector('h2')?.focus({ preventScroll: true })
  }
</script>

<svelte:window onkeydown={escape} />
<div class="royal-council" data-hatsu-pass data-ready={ready}>
  <Header
    {chapter}
    {max}
    {since}
    {fr}
    {view}
    {hasRooms}
    {ready}
    bind:query
    onsearch={search}
    href={destination(view === 'plan' ? registerView : 'plan')}
    {changeView}
  />
  <div class="desk" class:empty={!person}>
    {#if view === 'plan'}
      <Deck {princes} {person} {filtered} {fr} {select} bind:layer bind:query />
    {:else}
      <Register
        {princes}
        {person}
        {filtered}
        {fr}
        {chapter}
        {max}
        {suffix}
        {hasRooms}
        {view}
        {select}
        {jump}
        {destination}
        {changeView}
        bind:query
      />
    {/if}
    {#if person}
      <aside
        class="ledger"
        class:peek={!open}
        bind:this={ledger}
        id="royal-ledger"
        aria-label={fr ? 'Fiche du Conseil' : 'Council profile'}
      >
        {#if previous}
          <div class="profile-bar">
            <button type="button" class="back" onclick={back}
              ><Emblem name="back" />{shortName(previous)}</button
            >
          </div>
        {/if}
        <Dossier {person} {princes} {visit} {suffix} {fr} {open} {toggleSheet} />
      </aside>
    {/if}
  </div>
</div>
