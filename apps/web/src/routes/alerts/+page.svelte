<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { locale, link } from '$lib/i18n'
  import { settings, unread, chapter, temporary, unavailable } from '$lib/alerts/client'
  import { mentions, type Rule } from '$lib/alerts/model'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import Icon from '../community/Icon.svelte'
  import Lookout from './sea/Lookout.svelte'
  import Composer from './Composer.svelte'
  import Journal from './Journal.svelte'
  import Delivery from './Delivery.svelte'
  import Signal from './Signal.svelte'
  import type { Station, Stats } from './watch'
  import type { PageData } from './$types'
  import type { start } from './bridge/scene'
  import './alerts.css'
  import './desk.css'
  import './console.css'
  import './mobile.css'
  let { data }: { data: PageData } = $props()
  const fs = new Fullscreen()
  const fr = $derived($locale === 'fr')
  let panel = $state<Station>(),
    roam = $state(false),
    deck = $state(0),
    inboxDeck = $state(0),
    all = $state(false)
  let mode = $state<'loading' | 'ready' | 'fallback'>('loading')
  let scene = $state.raw<ReturnType<typeof start>>(),
    canvas = $state<HTMLCanvasElement>()
  let bridge = $state(false),
    query = $state('')
  let lookout = $state<Lookout>()
  function switchView() {
    if (roam) home()
    bridge = !bridge
    mode = 'loading'
  }
  let composer = $state<Composer>()
  let stick = $state({ x: 0, y: 0 })
  const count = $derived($settings.rules.length)
  const stats: Stats = $derived({
    fr,
    unread: $unread.length,
    active: $settings.rules.filter((r) => !r.paused).length,
    chapter: $chapter,
    prioritized: $unread.filter((m) => m.priority).length,
    decks: data.decks.map((d) => $unread.filter((i) => mentions(i, d.number)).length),
    selected: deck,
    offline: $unavailable,
  })
  const label = $derived({
    journal: fr ? 'Journal' : 'Inbox',
    rules: fr ? 'Mes alertes' : 'My alerts',
    settings: 'Notifications',
  })
  const full = $derived(
    fs.immersive ? (fr ? 'Réduire' : 'Restore') : fr ? 'Plein écran' : 'Full screen',
  )
  let first = true
  $effect(() => fs.watch())
  $effect(() => scene?.update(stats))
  $effect(() => scene?.lock(!!panel))
  $effect(() => {
    if ($chapter === null || !first) return
    first = false
    if (count) panel = 'journal'
  })
  function open(station: Station) {
    inboxDeck = 0
    if (roam) home()
    panel = station
    if (station === 'journal') all = false
  }
  function home() {
    scene?.home()
    roam = false
    stick = { x: 0, y: 0 }
  }
  function compose() {
    panel = undefined
    if (roam) home()
  }
  async function edit(rule: Rule) {
    compose()
    await tick()
    composer?.edit(rule)
  }
  async function pick(n: number) {
    if ($unread.some((item) => mentions(item, n))) {
      open('journal')
      inboxDeck = n
      return
    }
    compose()
    await tick()
    composer?.pick(n)
  }
  function done() {
    inboxDeck = 0
    all = true
    panel = 'journal'
  }
  function walk() {
    panel = undefined
    scene?.explore()
    canvas?.focus({ preventScroll: true })
  }
  function move(e: PointerEvent) {
    const node = e.currentTarget as HTMLElement
    if (e.type === 'pointerdown') node.setPointerCapture(e.pointerId)
    if (!node.hasPointerCapture(e.pointerId)) return
    const b = node.getBoundingClientRect()
    const x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2
    const r = Math.max(b.width * 0.32, Math.hypot(x, y))
    stick = { x: x / r, y: y / r }
    scene?.steer(stick.x, stick.y)
  }
  function release() {
    stick = { x: 0, y: 0 }
    scene?.steer(0, 0)
  }
  function fallback() {
    scene?.dispose()
    scene = undefined
    roam = false
    mode = 'fallback'
  }
  function escape() {
    if (panel) panel = undefined
    else if (roam) home()
    else if (composer?.dismiss()) return
    else if (bridge) switchView()
    else if (!lookout?.back() && fs.immersive) void fs.toggle()
  }
  function shortcut(e: KeyboardEvent) {
    if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey) return
    if (e.key === 'Escape') return escape()
    moveByKey(e)
  }
  function moveByKey(e: KeyboardEvent) {
    if (panel || !canvas || e.target === canvas) return
    if (
      e.target instanceof HTMLElement &&
      e.target.closest('input,select,textarea,[contenteditable=true]')
    )
      return
    if (/^[zqsdwa]$/i.test(e.key)) {
      canvas.focus({ preventScroll: true })
      canvas.dispatchEvent(new KeyboardEvent('keydown', { key: e.key }))
    }
  }
  onMount(() => () => {
    if (fs.immersive) fs.leave()
  })
  $effect(() => {
    if (!bridge || !canvas) return
    let gone = false
    const surface = canvas!
    surface.addEventListener('webglcontextlost', fallback)
    async function load() {
      try {
        const { start } = await import('./bridge/scene')
        if (gone) return
        scene = start(surface, data.decks, { open, pick, roam: (active) => (roam = active) })
        mode = 'ready'
      } catch (error) {
        if (!gone) {
          console.warn('Hunter Alerts', error)
          fallback()
        }
      }
    }
    void load()
    return () => {
      gone = true
      scene?.dispose()
      surface.removeEventListener('webglcontextlost', fallback)
      scene = undefined
    }
  })
</script>

<svelte:head
  ><title>Hunter Alerts · Explore Black Whale</title><meta
    name="robots"
    content="noindex,nofollow"
  /></svelte:head
>
<svelte:window onkeydown={shortcut} />
<main
  class="hunter-alerts"
  class:expanded={fs.immersive}
  class:bridge
  class:roam
  data-hatsu-pass
  data-mode={mode}
  data-walk={roam}
>
  {#if mode !== 'fallback' && !bridge}
    <Lookout
      bind:this={lookout}
      {stats}
      {query}
      decks={data.decks}
      paused={!!panel}
      {pick}
      watch={(name) => composer?.watch(name)}
      fail={fallback}
      ready={() => (mode = 'ready')}
    />
  {:else if mode !== 'fallback'}
    <canvas
      inert={!!panel}
      bind:this={canvas}
      tabindex="0"
      aria-label={fr
        ? 'Passerelle 3D. ZQSD pour marcher, glisse pour regarder autour de toi.'
        : '3D bridge. Move with WASD, drag to look around.'}
    ></canvas>
  {/if}
  {#if mode !== 'ready'}
    <div class="standby" inert={!!panel}>
      <Signal name="radar" size={60} />
      {#if mode === 'loading'}<p role="status">
          {fr ? 'Chargement du navire…' : 'Loading ship…'}
        </p>
      {:else}
        <p>{fr ? 'Vue 2D · WebGL indisponible' : '2D view · WebGL unavailable'}</p>
        <div>
          {#each data.decks as d (d.number)}<button onclick={() => pick(d.number)}
              >{fr ? 'Pont' : 'Deck'} {d.number}</button
            >{/each}
        </div>
      {/if}
    </div>
  {/if}
  <header class="masthead" inert={!!panel}>
    <h1><a href={$link('/discover/feed')}>Hunter Alerts</a></h1>
    {#if $chapter !== null}<small>/ &nbsp; Ch. {$chapter}</small>{/if}
    <div class="commands">
      {#if mode !== 'fallback'}
        <button class="bridge-toggle" aria-pressed={bridge} onclick={switchView}>
          <Signal name="radar" size={17} />{bridge
            ? fr
              ? 'En mer'
              : 'At sea'
            : fr
              ? 'Passerelle'
              : 'Bridge'}
        </button>
      {/if}
      {#if scene}
        <button
          class="explore"
          aria-label={roam ? (fr ? 'Recentrer' : 'Recenter') : fr ? 'Explorer' : 'Explore'}
          onclick={() => (roam ? home() : walk())}
          ><Icon name={roam ? 'reset' : 'compass'} size={18} />{roam
            ? fr
              ? 'Recentrer'
              : 'Recenter'
            : fr
              ? 'Explorer'
              : 'Explore'}</button
        >
      {/if}
      <button
        class="tool"
        title="Notifications"
        aria-label="Notifications"
        aria-pressed={panel === 'settings'}
        onclick={() => (panel === 'settings' ? compose() : open('settings'))}
        ><Signal name="bell" />{#if stats.unread}<i></i>{/if}</button
      >
      <button class="tool" title={full} aria-label={full} onclick={() => fs.toggle()}
        ><Icon name={fs.immersive ? 'shrink' : 'expand'} size={20} /></button
      >
    </div>
  </header>
  {#if $temporary}<p class="storage" role="status">
      {fr
        ? 'Stockage indisponible. Modifications temporaires.'
        : 'Storage unavailable. Changes are temporary.'}
    </p>{/if}
  <div class="dock" class:quiet={!!panel || roam}>
    <nav aria-label="Hunter Alerts">
      <button
        aria-label={label.journal}
        aria-pressed={panel === 'journal'}
        onclick={() => open('journal')}
        ><Signal name="journal" size={18} /><span>{label.journal}</span>
        <b aria-hidden="true" class:hot={stats.unread > 0}
          >{String(stats.unread).padStart(2, '0')}</b
        ></button
      >
      <button
        aria-label={label.rules}
        aria-pressed={panel === 'rules'}
        onclick={() => open('rules')}
        ><Signal name="flag" size={17} /><span>{label.rules}</span>
        <b aria-hidden="true">{String(count).padStart(2, '0')}</b></button
      >
    </nav>
    <Composer bind:this={composer} {done} bind:deck bind:query />
  </div>
  {#if roam}
    <div class="guide">
      <p>
        {fr
          ? 'ZQSD ou clic au sol pour marcher · Glisse pour tourner'
          : 'WASD or click the floor to walk · Drag to turn'}
      </p>
      <button
        class="joystick"
        aria-label={fr ? 'Marcher' : 'Walk'}
        onpointerdown={move}
        onpointermove={move}
        onlostpointercapture={release}
        onclick={(e) => {
          if (!e.detail) canvas?.focus()
        }}
        ><i style:transform={'translate(' + stick.x * 74 + '%,' + stick.y * 74 + '%)'}></i></button
      >
    </div>
  {/if}
  {#if panel}
    <button
      class="veil"
      aria-label={fr ? 'Retour à la passerelle' : 'Back to bridge'}
      onclick={compose}
      tabindex="-1"
    ></button>
    <aside class="ledger" aria-label={label[panel]}>
      <header>
        <Signal name={panel === 'journal' ? 'journal' : panel === 'rules' ? 'flag' : 'bell'} />
        <h2>{label[panel]}</h2>
        {#if panel !== 'settings'}<button
            class="new"
            aria-label={fr ? 'Créer une autre alerte' : 'Create another alert'}
            onclick={compose}><Icon name="plus" /></button
          >{/if}
        <button class="tool" aria-label={fr ? 'Fermer' : 'Close'} onclick={compose}
          ><Icon name="close" /></button
        >
      </header>
      {#if panel === 'settings'}<Delivery />{:else}
        <Journal
          locate={(subject) => lookout?.locate(subject)}
          {edit}
          {compose}
          bind:inboxDeck
          bind:all
          rulesOnly={panel === 'rules'}
          showJournal={() => {
            panel = 'journal'
          }}
        />
      {/if}
    </aside>
  {/if}
</main>
