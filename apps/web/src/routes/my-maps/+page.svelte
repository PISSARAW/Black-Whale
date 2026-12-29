<script lang="ts">
  import { onMount } from 'svelte'
  import { afterNavigate, beforeNavigate, replaceState } from '$app/navigation'
  import { page } from '$app/state'
  import { locale, link } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import Chart from './Chart.svelte'
  import Itinerary from './Itinerary.svelte'
  import ShareMap from './ShareMap.svelte'
  import Library from './Library.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { storageKey, library, decode, isDeck, maxPlans, type Plan } from './atlas'
  import { Editor, blank } from './editor.svelte'
  import { planner } from './routing'
  import type { PageData } from './$types'
  import './maps.css'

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
  let more: HTMLDetailsElement | undefined = $state()
  let fr = $derived($locale === 'fr')
  let last = $derived(data.spoilerFilter.chapters?.last ?? 0)
  let cap = $derived(Math.min(data.spoilerFilter.limit ?? last, last))
  const editor = new Editor(() => cap, changed)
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
          ? 'Limite de 20 dessins par calque ou 64 sommets par dessin.'
          : 'Limit of 20 drawings per layer or 64 vertices per drawing.',
      )
    else notify(fr ? 'Maximum de 40 repères par calque.' : '40 pin limit per layer.')
  }
  function changed() {
    message = ''
    clearTimeout(pending)
    pending = setTimeout(flush, 650)
  }
  function flush() {
    clearTimeout(pending)
    if (!editor.dirty || imported || locked || failed) return
    save(false, true)
  }
  function reset(plan: Plan, slot = -1) {
    clearTimeout(pending)
    session++
    editor.reset(plan)
    editor.pick(-1)
    index = slot
    imported = sharing = browsing = false
    message = ''
    if (more) more.open = false
  }
  function discard() {
    flush()
    return (
      (!editor.dirty && !editor.draft.length) ||
      confirm(fr ? 'Abandonner les modifications non enregistrées ?' : 'Discard unsaved changes?')
    )
  }
  function unlink() {
    if (!/^#map[12]=/.test(location.hash)) return
    replaceState(location.pathname + location.search, page.state)
  }
  function open(slot: number) {
    if (!discard()) return
    const plan = plans[slot] ?? blank(cap)
    if (plan.chapter > cap) return
    unlink()
    reset(plan, slot)
  }
  function preview(plan: Plan) {
    if (!discard()) return
    reset(plan)
    imported = true
    editor.view(true)
  }
  function loadLink() {
    const hash = location.hash
    if (!/^#map[12]=/.test(hash)) return
    const shared = decode(hash)
    if (!shared) return notify(fr ? 'Lien de carte invalide.' : 'Invalid map link.')
    preview(shared)
  }
  onMount(() => {
    try {
      source = localStorage.getItem(storageKey)
      plans = library(source)
    } catch {
      failed = true
    }
    reset(blank(cap))
    const requested = new URL(location.href).searchParams.get('tier')
    if (isDeck(requested)) editor.browse(requested)
    loadLink()
    ready = true
    return () => {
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
    if (locked || failed) return
    if (!automatic && more) more.open = false
    saveSlot(copy || index < 0 ? plans.length : index, automatic)
  }
  function saveSlot(slot: number, automatic: boolean) {
    if (slot >= maxPlans)
      return notify(fr ? 'Limite de 30 cartes atteinte.' : '30 map limit reached.')

    const next = plans.slice()
    next[slot] = { ...editor.plan, modified: Date.now() }
    if (!write(next)) return
    index = slot
    editor.markSaved(automatic)
    if (imported) {
      imported = false
      editor.view(false)
      unlink()
    }
    if (!automatic) notify(fr ? 'Carte enregistrée sur cet appareil.' : 'Map saved on this device.')
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(editor.plan)], { type: 'application/json' }),
    )
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = (editor.plan.name.trim() || 'hunter-my-maps') + '.json'
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    if (more) more.open = false
  }
  function remove() {
    if (more) more.open = false
    if (
      index < 0 ||
      !confirm(fr ? 'Supprimer cette carte enregistrée ?' : 'Delete this saved map?')
    )
      return
    if (write(plans.filter((_, i) => i !== index))) reset(blank(cap))
  }
  function dismiss() {
    if (more?.open) more.open = false
    else if (editor.shape) editor.use('pin')
    else if (editor.moving) editor.toggleMove()
    else editor.pick(-1)
  }
  function key(e: KeyboardEvent) {
    if (!ready || locked || sharing || browsing || e.defaultPrevented) return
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
  function outside(e: MouseEvent) {
    if (more?.open && !more.contains(e.target as Node)) more.open = false
  }
</script>

<svelte:head>
  <title>Hunter My Maps · Explore Black Whale</title>
  <meta name="robots" content="noindex,nofollow" />
</svelte:head>
<svelte:window onkeydown={key} onclick={outside} onpagehide={flush} />
<main class="my-maps map-studio">
  <header class="maps-bar">
    <div class="maps-brand">
      <a
        href={$link('/ship?tier=' + editor.deck)}
        aria-label={fr ? 'Explorer le navire' : 'Explore the ship'}
        title={fr ? 'Explorer le navire' : 'Explore the ship'}><ToolIcon name="back" size={20} /></a
      >
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <path d="M2 7 11 4v22l-9 3Z" fill="#e1ae53" /><path
          d="m11 4 10 4v22l-10-4Z"
          fill="#f3d996"
        />
        <path d="M21 8 30 5v22l-9 3Z" fill="#7fcfc5" /><path
          d="m5 21 5-6 7 2 9-7"
          fill="none"
          stroke="#142930"
          stroke-width="1.7"
          stroke-dasharray="3 2"
        />
        <circle cx="25" cy="10" r="3" fill="#112830" />
      </svg>
      <h1>Hunter My Maps</h1>
      {#if ready && !locked}
        <button
          class="fold"
          aria-pressed={!editor.collapsed}
          aria-label={fr ? 'Panneau de la carte' : 'Map panel'}
          title={fr ? 'Panneau de la carte' : 'Map panel'}
          onclick={() => (editor.collapsed = !editor.collapsed)}><ToolIcon name="panel" /></button
        >
      {/if}
    </div>
    {#if ready}
      <button
        class="library"
        aria-label={fr ? 'Mes cartes' : 'My maps'}
        title={fr ? 'Mes cartes' : 'My maps'}
        onclick={() => {
          flush()
          browsing = true
        }}><ToolIcon name="library" /><span>{fr ? 'Mes cartes' : 'My maps'}</span></button
      >
      <button class="new" aria-label={fr ? 'Nouvelle carte' : 'New map'} onclick={() => open(-1)}
        ><ToolIcon name="plus" /><span>{fr ? 'Nouvelle carte' : 'New map'}</span></button
      >
      {#if !locked}
        <div class="map-actions">
          <details bind:this={more}>
            <summary aria-label={fr ? 'Options de la carte' : 'Map options'}
              ><ToolIcon name="more" size={21} /></summary
            >
            <div>
              {#if !imported}
                <button
                  disabled={!!editor.draft.length}
                  onclick={() => {
                    editor.view(!editor.viewing)
                    if (more) more.open = false
                  }}
                  ><ToolIcon name={editor.viewing ? 'edit' : 'eye'} />{editor.viewing
                    ? fr
                      ? 'Modifier'
                      : 'Edit'
                    : fr
                      ? 'Consulter'
                      : 'View map'}</button
                >
              {/if}
              <button disabled={!!editor.draft.length} onclick={download}
                ><ToolIcon name="export" />{fr ? 'Exporter en JSON' : 'Export JSON'}</button
              >
              {#if index >= 0 && !editor.viewing}
                <button disabled={failed} onclick={() => save(true)}
                  ><ToolIcon name="copy" />{fr ? 'Dupliquer' : 'Duplicate'}</button
                >
                <button class="remove" disabled={failed} onclick={remove}
                  ><ToolIcon name="delete" />{fr ? 'Supprimer la carte' : 'Delete map'}</button
                >
              {/if}
            </div>
          </details>
          <button
            disabled={!!editor.draft.length}
            aria-label={fr ? 'Partager' : 'Share'}
            title={fr ? 'Partager' : 'Share'}
            onclick={() => (sharing = true)}
            ><ToolIcon name="share" /><span>{fr ? 'Partager' : 'Share'}</span></button
          >
          {#if imported}
            <button
              class="gold"
              aria-label={fr ? 'Créer ma copie' : 'Make a copy'}
              disabled={failed}
              onclick={() => save(true)}
              ><ToolIcon name="copy" /><span>{fr ? 'Créer ma copie' : 'Make a copy'}</span></button
            >
          {:else if editor.viewing}
            <button
              class="gold"
              aria-label={fr ? 'Modifier' : 'Edit'}
              onclick={() => editor.view(false)}
              ><ToolIcon name="edit" /><span>{fr ? 'Modifier' : 'Edit'}</span></button
            >
          {:else}
            <button
              class="gold"
              aria-label={fr ? 'Enregistrer' : 'Save'}
              title={fr ? 'Enregistrer' : 'Save'}
              disabled={failed}
              onclick={() => save(false)}
              ><ToolIcon name={index >= 0 && !editor.dirty ? 'check' : 'save'} /><span
                >{fr ? 'Enregistrer' : 'Save'}</span
              ></button
            >
          {/if}
        </div>
      {/if}
    {/if}
  </header>
  {#if failed}<p class="notice" role="alert">
      {fr
        ? 'Stockage local indisponible. Exporte la carte pour la conserver.'
        : 'Local storage unavailable. Export your map to keep it.'}
    </p>{/if}
  {#if ready && locked}
    <div class="locked">
      <ShipIcon name="eye" />
      <h2>
        {fr ? 'Carte masquée jusqu’au chapitre' : 'Map hidden until chapter'}
        {editor.plan.chapter}.
      </h2>
    </div>
  {:else if ready}
    {#key session}
      <div
        class="workspace"
        class:folded={editor.collapsed}
        data-sheet={editor.sheet}
        class:editing={!!editor.pin || !!editor.art}
      >
        <Chart {editor} {fr} {masked} {limit} {places} {routes} room={navigation.room} />
        <Itinerary
          {editor}
          {fr}
          {limit}
          {places}
          {imported}
          route={routes[editor.active]}
          stored={index >= 0}
        />
      </div>
    {/key}
    {#if sharing}<ShareMap plan={editor.plan} {fr} close={() => (sharing = false)} />{/if}
  {/if}
  {#if browsing}<Library
      {fr}
      {plans}
      {cap}
      {index}
      {open}
      close={() => (browsing = false)}
      load={preview}
    />{/if}
  <div role="status" class="toast">{message}</div>
</main>
