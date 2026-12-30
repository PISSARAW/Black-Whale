<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { afterNavigate, beforeNavigate, replaceState } from '$app/navigation'
  import { page } from '$app/state'
  import { locale } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import Chart from './Chart.svelte'
  import Itinerary from './Itinerary.svelte'
  import ShareMap from './ShareMap.svelte'
  import Library from './Library.svelte'
  import TopBar from './TopBar.svelte'
  import ItemMenu from './ItemMenu.svelte'
  import MergeDialog from './MergeDialog.svelte'
  import Dataset from './Dataset.svelte'
  import { Cloud } from './cloud.svelte'
  import { onlineHash, remoteHash, type Remote } from './online'
  import { project } from './narrative'
  import { align, readShelf, storeShelf, remember, type Shelf } from './shelf'
  import ToolIcon from './ToolIcon.svelte'
  import { storageKey, library, decode, isDeck, maxPlans, type Plan } from './atlas'
  import { Editor, blank } from './editor.svelte'
  import { planner } from './routing'
  import type { PageData } from './$types'
  import './maps.css'
  import './studio.css'

  let { data }: { data: PageData } = $props()
  let plans = $state.raw<Plan[]>([])
  let index = $state(-1)
  let ready = $state(false),
    failed = $state(false),
    imported = $state(false),
    sharing = $state(false),
    browsing = $state(false)
  let session = $state(0)
  let message = $state('')
  let source: string | null = null
  let shelf = $state.raw<Shelf>({ last: -1, entries: [] })
  let studio: HTMLElement
  let presenting = $state(false)
  let wasViewing = false
  let projected = $state(false)
  let original: { plan: Plan; slot: number; preview: boolean } | null = null
  function present() {
    wasViewing = editor.viewing
    if (!wasViewing) editor.view(true)
    presenting = true
    void studio.requestFullscreen?.().catch(() => {})
  }
  function endPresentation() {
    if (!presenting) return
    presenting = false
    if (document.fullscreenElement === studio) void document.exitFullscreen()
    if (!wasViewing) editor.view(false)
  }
  function updateShelf(next: Shelf) {
    shelf = next
    try {
      storeShelf(next)
    } catch {
      notify(
        fr ? 'Historique indisponible sur cet appareil.' : 'History unavailable on this device.',
      )
    }
  }
  function favorite(slot: number) {
    const entries = align(shelf, plans.length)
    entries[slot] = { ...entries[slot], favorite: !entries[slot].favorite }
    updateShelf({ ...shelf, entries })
  }
  function restore(slot: number, version: Plan) {
    if (failed || project(plans[slot], data.story) !== plans[slot]) return
    if (project(version, data.story) !== version || !discard()) return
    if (
      !confirm(
        fr
          ? 'Restaurer cette version ? La version actuelle restera dans l’historique.'
          : 'Restore this version? The current one will stay in history.',
      )
    )
      return
    if (!persist(slot, version, false)) return
    unlink()
    reset(plans[slot], slot)
  }
  let fr = $derived($locale === 'fr')
  let last = $derived(data.spoilerFilter.chapters?.last ?? 0)
  let cap = $derived(Math.min(data.spoilerFilter.limit ?? last, last))
  const editor = new Editor(() => cap, changed)
  const cloud = new Cloud(editor, () => fr, openOnline)
  function openOnline(plan: Plan, info: Remote) {
    const same = cloud.map?.id === info.id
    const cloudWasWritable = cloud.map?.writable
    const { viewing, collapsed, sheet, filters, deck } = editor
    if (presenting) endPresentation()
    reset(plan, -1, !info.writable)
    if (same) {
      editor.browse(deck)
      if (viewing && info.writable && cloudWasWritable) editor.view(true)
      editor.collapsed = collapsed
      editor.sheet = sheet
      editor.filters = filters
    }
    cloud.map = info
    projected = info.partial || projected
    replaceState(location.pathname + onlineHash(info.id, info.key), page.state)
  }
  function visit(id: string, key?: string) {
    if (!discard()) return
    browsing = sharing = false
    void cloud.open(id, key)
  }
  function published(plan: Plan, info: Remote) {
    if (!sharing || !discard()) return
    openOnline(plan, info)
    sharing = true
  }
  let locked = $derived(editor.plan.chapter > cap)
  let masked = $derived(!last || cap < last)
  let places = $derived(masked ? [] : data.places)
  let navigation = $derived(planner(masked ? null : data.atlas, places, fr))
  let routes = $derived(editor.plan.layers.map(navigation.route))
  let timer: ReturnType<typeof setTimeout>
  let pending: ReturnType<typeof setTimeout>
  function notify(text: string) {
    clearTimeout(timer)
    message = text
    timer = setTimeout(() => (message = ''), 4200)
  }
  function limit() {
    if (editor.shape)
      notify(
        fr
          ? 'Limite de 80 dessins par calque ou 64 sommets par dessin.'
          : 'Limit of 80 drawings per layer or 64 vertices per drawing.',
      )
    else notify(fr ? 'Maximum de 250 repères par calque.' : '250 pin limit per layer.')
  }
  function changed() {
    message = ''
    clearTimeout(pending)
    pending = setTimeout(flush, 650)
  }
  function flush() {
    clearTimeout(pending)
    if (!editor.dirty || imported || locked || (cloud.map && cloud.error)) return
    save(false, true)
  }
  function reset(plan: Plan, slot = -1, preview = false) {
    clearTimeout(pending)
    cloud.clear()
    session++
    editor.catalogue = data.story
    const safe = plan.chapter > cap ? plan : project(plan, data.story)
    projected = safe !== plan
    editor.reset(safe)
    editor.pick(-1)
    original = projected || plan.chapter > cap ? { plan, slot, preview } : null
    imported = preview || projected
    if (imported) editor.view(true)
    index = imported ? -1 : slot
    sharing = browsing = false
    message = ''
  }
  function discard() {
    flush()
    return (
      (!editor.dirty && !editor.draft.length) ||
      confirm(fr ? 'Abandonner les modifications non enregistrées ?' : 'Discard unsaved changes?')
    )
  }
  function unlink() {
    if (!/^#(map[12]|atlas)=/.test(location.hash)) return
    replaceState(location.pathname + location.search, page.state)
  }
  function open(slot: number) {
    if (!discard()) return
    const plan = plans[slot] ?? blank(cap)
    if (plan.chapter > cap) return
    unlink()
    reset(plan, slot)
    updateShelf({ ...shelf, last: slot })
  }
  function preview(plan: Plan) {
    if (!discard()) return
    reset(plan, -1, true)
  }
  function loadLink() {
    const hash = location.hash
    const remote = remoteHash(hash)
    if (remote) return visit(remote.id, remote.key)
    if (!/^#map[12]=/.test(hash)) return
    const shared = decode(hash)
    if (!shared) return notify(fr ? 'Lien de carte invalide.' : 'Invalid map link.')
    preview(shared)
  }
  onMount(() => {
    try {
      source = localStorage.getItem(storageKey)
      plans = library(source)
      shelf = readShelf(plans.length)
    } catch {
      failed = true
    }
    reset(blank(cap))
    const requested = new URL(location.href).searchParams.get('tier')
    const recent = plans[shelf.last]
    if (isDeck(requested)) editor.browse(requested)
    else if (!location.hash && recent && recent.chapter <= cap) reset(recent, shelf.last)
    loadLink()
    ready = true
    const poll = setInterval(() => {
      if (!presenting) void cloud.refresh()
    }, 15000)
    return () => {
      clearInterval(poll)
      clearTimeout(timer)
      clearTimeout(pending)
    }
  })
  afterNavigate(({ from, to }) => {
    if (ready && from && from.url.hash !== to?.url.hash) loadLink()
  })
  beforeNavigate(({ cancel, to, from, willUnload }) => {
    if (locked) return
    flush()
    if (!editor.dirty && !editor.draft.length) return
    if (!willUnload && to?.url.pathname === from?.url.pathname) return
    if (willUnload || !discard()) cancel()
  })
  function write(next: Plan[]) {
    try {
      if (localStorage.getItem(storageKey) !== source) {
        notify(
          fr
            ? 'Les cartes ont changé dans un autre onglet. Exporte ta carte avant de recharger.'
            : 'Maps changed in another tab. Export your map before reloading.',
        )
        return false
      }
      const raw = JSON.stringify(next)
      localStorage.setItem(storageKey, raw)
      source = raw
      plans = next
      return true
    } catch {
      failed = true
      return false
    }
  }
  function unfinished() {
    notify(fr ? 'Termine le dessin avant d’enregistrer.' : 'Finish the drawing before saving.')
  }
  function save(copy: boolean, automatic = false) {
    if (!automatic && editor.draft.length) return unfinished()
    if (locked) return
    if (cloud.map && !copy) {
      void cloud.save()
      return
    }
    if (failed) return
    saveSlot(copy || index < 0 ? plans.length : index, automatic)
  }
  function saveSlot(slot: number, automatic: boolean) {
    if (slot >= maxPlans)
      return notify(fr ? 'Limite de 30 cartes atteinte.' : '30 map limit reached.')

    if (!persist(slot, editor.plan, automatic)) return
    if (cloud.map) {
      cloud.clear()
      unlink()
    }
    original = null
    index = slot
    projected = false
    editor.markSaved(automatic)
    if (imported) {
      imported = false
      editor.view(false)
      unlink()
    }
    if (!automatic) notify(fr ? 'Carte enregistrée sur cet appareil.' : 'Map saved on this device.')
  }
  function persist(slot: number, plan: Plan, automatic: boolean) {
    const history = remember(shelf, plans, { slot, automatic })
    const next = plans.slice()
    next[slot] = { ...plan, modified: Date.now() }
    if (!write(next)) return false
    updateShelf(history)
    return true
  }
  function remove() {
    if (
      index < 0 ||
      !confirm(fr ? 'Supprimer cette carte enregistrée ?' : 'Delete this saved map?')
    )
      return
    const entries = align(shelf, plans.length).filter((_, i) => i !== index)
    if (write(plans.filter((_, i) => i !== index))) {
      updateShelf({ last: -1, entries })
      reset(blank(cap))
    }
  }
  function dismiss() {
    if (presenting) endPresentation()
    else if (editor.items.multiple) editor.items.clear()
    else if (editor.shape) editor.use('pin')
    else if (editor.moving) editor.toggleMove()
    else editor.pick(-1)
  }
  function key(e: KeyboardEvent) {
    if (!ready || locked || e.defaultPrevented || document.querySelector('dialog:modal')) return
    if (e.key === 'Escape') return dismiss()
    if (!editor.viewing) editKey(e)
  }
  function editKey(e: KeyboardEvent) {
    if (
      e.key === 'Enter' &&
      editor.canFinish &&
      e.target instanceof Element &&
      e.target.matches('.surface')
    ) {
      e.preventDefault()
      editor.finish()
    }
    if (e.ctrlKey || e.metaKey) shortcut(e)
  }
  function shortcut(e: KeyboardEvent) {
    const action = e.key.toLowerCase()
    if (action === 's') {
      e.preventDefault()
      save(false)
      return
    }
    if (
      e.target instanceof HTMLElement &&
      e.target.closest('input,textarea,[contenteditable=true]')
    )
      return
    if (!['z', 'y'].includes(action)) return
    e.preventDefault()
    if (action === 'y' || e.shiftKey) editor.redo()
    else editor.undo()
  }
  $effect(() => {
    const story = data.story
    untrack(() => {
      if (!ready || editor.catalogue === story) return
      if (cloud.map && editor.catalogue.cap !== story.cap) {
        const { id, key } = cloud.map
        reset(blank(story.cap))
        void cloud.open(id, key)
        return
      }
      if (story.cap < editor.catalogue.cap) {
        // Undo, redo and filter options may refer to a now-hidden identity.
        editor.past = []
        editor.future = []
        editor.clearFilters()
      }
      editor.catalogue = story
      if (original || project(editor.plan, story) !== editor.plan) {
        if (presenting) endPresentation()
        const current = original ?? { plan: editor.plan, slot: index, preview: imported }
        reset(current.plan, current.slot, current.preview)
      }
    })
  })
</script>

<svelte:head>
  <title>Hunter My Maps · Explore Black Whale</title>
  <meta name="robots" content="noindex,nofollow" />
</svelte:head>
<svelte:window onkeydown={key} onpagehide={flush} />
<svelte:document
  onfullscreenchange={() => {
    if (!document.fullscreenElement) endPresentation()
  }}
/>
<main bind:this={studio} class="my-maps map-studio" class:presenting>
  {#if presenting}
    <button class="exit-presentation" onclick={endPresentation}
      ><ToolIcon name="close" />{fr ? 'Quitter' : 'Exit'}</button
    >
  {:else}
    <TopBar
      {editor}
      ready={ready && !cloud.loading}
      remote={!!cloud.map}
      {locked}
      {failed}
      {fr}
      {imported}
      {index}
      browse={() => {
        flush()
        browsing = true
      }}
      create={() => open(-1)}
      share={() => {
        flush()
        sharing = true
      }}
      {present}
      {save}
      {remove}
      {notify}
    />
  {/if}
  {#if failed}<p class="notice" role="alert">
      {fr
        ? 'Stockage local indisponible. Exporte la carte pour la conserver.'
        : 'Local storage unavailable. Export your map to keep it.'}
    </p>{/if}
  {#if cloud.error}<div class="notice online-error" role="alert">
      {cloud.error}
      {#if cloud.map}<button onclick={() => cloud.map && visit(cloud.map.id, cloud.map.key)}
          >{fr ? 'Rouvrir la carte' : 'Reopen map'}</button
        >{/if}
      {#if cloud.map && !failed}<button onclick={() => save(true)}
          >{fr ? 'Créer une copie locale' : 'Save local copy'}</button
        >{/if}
      <button onclick={() => (cloud.error = '')}>{fr ? 'Fermer' : 'Close'}</button>
    </div>{/if}
  {#if cloud.loading}<div class="locked">{fr ? 'Ouverture de la carte…' : 'Opening map…'}</div>
  {:else if ready && locked}
    <div class="locked">
      <ShipIcon name="eye" />
      <h2>
        {fr ? 'Carte masquée jusqu’au chapitre' : 'Map hidden until chapter'}
        {editor.plan.chapter}.
      </h2>
    </div>
  {:else if ready}
    {#if projected}<p class="notice">
        {fr
          ? 'Certains éléments sont protégés. Crée une copie pour modifier cette vue.'
          : 'Some items are protected. Make a copy to edit this view.'}
      </p>{/if}
    {#key session}
      <div
        class="workspace"
        class:folded={editor.collapsed}
        data-sheet={editor.sheet}
        class:editing={!!editor.pin || !!editor.art}
      >
        <Chart {editor} {fr} {masked} {limit} {places} {routes} {navigation} />
        <Itinerary
          {editor}
          {fr}
          {limit}
          {places}
          remote={cloud.map}
          imported={imported && !projected && !cloud.map}
          route={routes[editor.active]}
          stored={index >= 0}
        />
      </div>
    {/key}
    {#if editor.merge}<MergeDialog {editor} {plans} {fr} />{/if}
    {#if editor.table}<Dataset {editor} {fr} />{/if}
    {#if editor.items.popup}<ItemMenu {editor} {fr} />{/if}
    {#if sharing}<ShareMap
        {cloud}
        {published}
        deleted={() => {
          unlink()
          reset(blank(cap))
        }}
        plan={{
          ...editor.plan,
          layers: editor.plan.layers.map((l, i) => ({
            ...l,
            visible: editor.visible(i),
            pins: l.pins.filter((p) => editor.allowed(p)),
            mode: editor.filtering ? 'manual' : l.mode,
          })),
        }}
        {fr}
        close={() => (sharing = false)}
      />{/if}
  {/if}
  {#if browsing}<Library
      {visit}
      {fr}
      {plans}
      {shelf}
      {favorite}
      {restore}
      story={data.story}
      route={navigation.route}
      {cap}
      {index}
      {open}
      close={() => (browsing = false)}
      load={preview}
    />{/if}
  <div role="status" class="toast">{message}</div>
</main>
