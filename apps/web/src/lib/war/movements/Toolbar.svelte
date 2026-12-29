<script lang="ts">
  import { untrack, type Snippet } from 'svelte'
  import { link } from '$lib/i18n'
  import type { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import ControlIcon from './ControlIcon.svelte'
  import Picker from './Picker.svelte'
  import type { Person } from './model'
  let {
    fr,
    range,
    query,
    room,
    deck,
    ids,
    tab,
    search,
    choose,
    people,
    screen,
    children,
    pause,
  }: {
    fr: boolean
    range: { max: number; since: number; chapter: number }
    query: string
    room: string
    deck: string
    ids: string[]
    tab: string
    search: (text: string) => void
    choose: (ids: string[]) => void
    people: Person[]
    screen: Fullscreen
    children: Snippet
    pause: () => void
  } = $props()
  let from = $state<number | undefined>(untrack(() => range.since))
  let to = $state<number | undefined>(untrack(() => range.chapter))
  let min = $derived(Math.min(340, range.max, range.since))
  let menu = $state('')
  let root: HTMLDivElement
  let copied = $state(false)
  let fallback = $state('')
  let fullName = $derived(
    screen.immersive
      ? fr
        ? 'Quitter le plein écran'
        : 'Exit full screen'
      : fr
        ? 'Plein écran'
        : 'Full screen',
  )
  function toggle(which: string) {
    pause()
    menu = menu === which ? '' : which
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      copied = true
      setTimeout(() => (copied = false), 2000)
    } catch {
      fallback = window.location.href
      menu = 'share'
    }
  }
</script>

<svelte:window
  onpointerdown={(e) => {
    if (!root.contains(e.target as Node)) menu = ''
  }}
  onkeydown={(e) => {
    if (e.key === 'Escape') menu = ''
  }}
/>
<div class="mv-title" bind:this={root}>
  <div class="mv-search">
    <button
      onclick={() => toggle('menu')}
      aria-label={fr ? 'Analyses' : 'Analysis'}
      aria-expanded={menu === 'menu'}><ControlIcon name="menu" /></button
    >
    <input
      type="search"
      name="q"
      value={query}
      maxlength="120"
      onfocus={() => (menu = '')}
      oninput={(e) => search(e.currentTarget.value)}
      placeholder={fr ? 'Passager, chambre, lieu…' : 'Passenger, room, place…'}
      aria-label={fr ? 'Rechercher un passager ou un lieu' : 'Search for a passenger or place'}
    />
    <ShipIcon name="search" />
  </div>
  <div class="mv-actions">
    <button
      class="dates"
      onclick={() => toggle('date')}
      aria-expanded={menu === 'date'}
      aria-label={fr ? 'Choisir les chapitres' : 'Select chapters'}
    >
      <ControlIcon name="calendar" /><span>{range.since} – {range.chapter}</span>
    </button>
    <Picker
      {fr}
      {people}
      {ids}
      {choose}
      before={() => {
        menu = ''
        pause()
      }}
    />
    <button
      class="share"
      onclick={share}
      aria-label={fr ? 'Copier le lien' : 'Copy link'}
      title={fr ? 'Copier le lien' : 'Copy link'}
    >
      {#if copied}<ControlIcon name="check" /><span role="status"
          >{fr ? 'Lien copié' : 'Link copied'}</span
        >{:else}<ShipIcon name="share" />{/if}
    </button>
    <button onclick={() => screen.toggle()} aria-label={fullName} title={fullName}
      ><ControlIcon name={screen.immersive ? 'exit' : 'fit'} /></button
    >
  </div>
  <div class="mv-pop" hidden={menu !== 'menu'}>
    <h1>{fr ? 'Déplacements' : 'Movements'}</h1>
    {@render children()}
    <button onclick={share}
      ><ShipIcon name="share" />{copied
        ? fr
          ? 'Lien copié'
          : 'Link copied'
        : fr
          ? 'Copier le lien'
          : 'Copy link'}</button
    >
  </div>
  <form class="mv-pop" hidden={menu !== 'date'} method="get" action={$link('/war/movements')}>
    <input type="hidden" name="follow" value={ids.join(',') || 'all'} />
    {#if query}<input type="hidden" name="q" value={query} />{/if}
    {#if room}<input type="hidden" name="room" value={room} />{/if}
    {#if deck}<input type="hidden" name="deck" value={deck} />{/if}
    {#if tab === 'places'}<input type="hidden" name="list" value="places" />{/if}
    <label
      >{fr ? 'Du chapitre' : 'From chapter'}<input
        type="number"
        name="since"
        required
        {min}
        max={to ?? range.max}
        bind:value={from}
      /></label
    >
    <label
      >{fr ? 'Au chapitre' : 'Through chapter'}<input
        type="number"
        name="chapter"
        required
        min={from ?? min}
        max={range.max}
        bind:value={to}
      /></label
    >
    <a href={$link('/war/movements')}>{fr ? 'Réinitialiser' : 'Reset'}</a>
    <button type="submit">{fr ? 'Afficher' : 'Show'}</button>
  </form>
  {#if menu === 'share'}<div class="mv-pop">
      <input
        aria-label={fr ? 'Lien' : 'Link'}
        readonly
        value={fallback}
        onfocus={(e) => e.currentTarget.select()}
      />
    </div>{/if}
</div>
