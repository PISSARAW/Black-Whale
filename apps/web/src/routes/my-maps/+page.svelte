<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { afterNavigate, beforeNavigate } from '$app/navigation'
  import { locale, link } from '$lib/i18n'
  import ShipIcon from '$lib/components/ship/ShipIcon.svelte'
  import Chart from './Chart.svelte'
  import Itinerary from './Itinerary.svelte'
  import ShareMap from './ShareMap.svelte'
  import ToolIcon from './ToolIcon.svelte'
  import { storageKey, library, decode, isDeck, maxPlans, type Plan } from './atlas'
  import { Editor, blank } from './editor.svelte'
  import type { PageData } from './$types'
  import './maps.css'

  let { data }: { data: PageData } = $props()
  let plans = $state.raw<Plan[]>([])
  let index = $state(-1)
  let ready = $state(false),
    failed = $state(false),
    imported = $state(false),
    sharing = $state(false)
  let session = $state(0)
  let message = $state('')
  let source: string | null = null
  let more: HTMLDetailsElement | undefined = $state()
  let saved: HTMLDivElement | undefined = $state()
  let fr = $derived($locale === 'fr')
  let last = $derived(data.spoilerFilter.chapters?.last ?? 0)
  let cap = $derived(Math.min(data.spoilerFilter.limit ?? last, last))
  const editor = new Editor(
    () => cap,
    () => (message = ''),
  )
  let locked = $derived(editor.plan.chapter > cap)
  let masked = $derived(!last || cap < last)
  let timer: ReturnType<typeof setTimeout>

  function notify(text: string) {
    clearTimeout(timer)
    message = text
    timer = setTimeout(() => (message = ''), 4200)
  }
  function limit() {
    notify(fr ? 'Maximum de 40 repères.' : '40 pin limit reached.')
  }
  function reset(plan: Plan, slot = -1) {
    session++
    editor.reset(plan)
    index = slot
    imported = sharing = false
    message = ''
    if (more) more.open = false
  }
  function discard() {
    return !editor.dirty || confirm(fr ? 'Abandonner les modifications ?' : 'Discard changes?')
  }
  function open(slot: number) {
    if (!discard()) return
    const plan = plans[slot] ?? blank(cap)
    if (plan.chapter > cap) return
    reset(plan, slot)
  }
  function loadLink() {
    const hash = location.hash
    if (!hash.startsWith('#map1=')) return
    const shared = decode(hash)
    if (!shared) return notify(fr ? 'Lien de carte invalide.' : 'Invalid map link.')
    if (!discard()) return
    reset(shared)
    imported = true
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
    return () => clearTimeout(timer)
  })
  afterNavigate(({ from, to }) => {
    if (ready && from && from.url.hash !== to?.url.hash) loadLink()
  })
  beforeNavigate(({ cancel, to, from, willUnload }) => {
    if (!editor.dirty || locked) return
    if (!willUnload && to?.url.pathname === from?.url.pathname) return
    if (willUnload || !discard()) cancel()
  })
  function write(next: Plan[]) {
    try {
      if (localStorage.getItem(storageKey) !== source) {
        notify(
          fr
            ? 'Les cartes ont changé dans un autre onglet. Recharge la page.'
            : 'Maps changed in another tab. Reload this page.',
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
  function save(copy: boolean) {
    if (locked || failed) return
    if (more) more.open = false
    const slot = copy || index < 0 ? plans.length : index
    if (slot >= maxPlans)
      return notify(fr ? 'Limite de 30 cartes atteinte.' : '30 map limit reached.')
    const next = plans.slice()
    next[slot] = editor.plan
    if (!write(next)) return
    index = slot
    editor.markSaved()
    imported = false
    notify(fr ? 'Carte enregistrée sur cet appareil.' : 'Map saved on this device.')
    void tick().then(() =>
      saved
        ?.querySelector('[aria-pressed=true]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
    )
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
    else if (editor.moving) editor.toggleMove()
    else editor.pick(-1)
  }
  function key(e: KeyboardEvent) {
    if (!ready || locked || sharing || e.defaultPrevented) return
    if (e.key === 'Escape') return dismiss()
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
<svelte:window onkeydown={key} onclick={outside} />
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
        /><path d="M21 8 30 5v22l-9 3Z" fill="#7fcfc5" /><path
          d="m5 21 5-6 7 2 9-7"
          fill="none"
          stroke="#142930"
          stroke-width="1.7"
          stroke-dasharray="3 2"
        /><circle cx="25" cy="10" r="3" fill="#112830" />
      </svg>
      <h1>Hunter My Maps</h1>
    </div>
    {#if ready}
      <button
        class="new"
        aria-label={fr ? 'Nouvelle carte' : 'New map'}
        title={fr ? 'Nouvelle carte' : 'New map'}
        onclick={() => open(-1)}
        ><ToolIcon name="plus" /><span>{fr ? 'Nouvelle carte' : 'New map'}</span></button
      >
      {#if plans.length}
        <div
          class="saved"
          bind:this={saved}
          role="group"
          aria-label={fr ? 'Mes cartes' : 'Saved maps'}
        >
          {#each plans as entry, i (i)}
            <button
              disabled={entry.chapter > cap}
              aria-pressed={i === index}
              onclick={() => open(i)}
            >
              <ShipIcon name="guide" />
              <span
                >{entry.chapter > cap ? 'Ch. ' + entry.chapter : entry.name || '#' + (i + 1)}</span
              >
            </button>
          {/each}
        </div>
      {/if}
      {#if !locked}
        <div class="map-actions">
          {#if index >= 0}
            <details bind:this={more}>
              <summary aria-label={fr ? 'Options de la carte' : 'Map options'}
                ><ToolIcon name="more" size={21} /></summary
              >
              <div>
                <button disabled={failed} onclick={() => save(true)}
                  ><ToolIcon name="copy" />{fr ? 'Dupliquer' : 'Duplicate'}</button
                >
                <button disabled={failed} onclick={remove}
                  ><ToolIcon name="delete" />{fr ? 'Supprimer la carte' : 'Delete map'}</button
                >
              </div>
            </details>
          {/if}
          <button
            aria-label={fr ? 'Partager' : 'Share'}
            title={fr ? 'Partager' : 'Share'}
            onclick={() => (sharing = true)}
            ><ToolIcon name="share" /><span>{fr ? 'Partager' : 'Share'}</span></button
          >
          <button
            class="gold"
            aria-label={fr ? 'Enregistrer' : 'Save'}
            title={fr ? 'Enregistrer' : 'Save'}
            disabled={failed}
            onclick={() => save(false)}
            ><ToolIcon name="save" /><span>{fr ? 'Enregistrer' : 'Save'}</span></button
          >
        </div>
      {/if}
    {/if}
  </header>
  {#if failed}<p class="notice" role="alert">
      {fr
        ? 'Stockage local indisponible. Garde une copie avec le lien de partage.'
        : 'Local storage unavailable. Keep a copy with the share link.'}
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
      <div class="workspace" class:editing={!!editor.pin}>
        <Chart {editor} {fr} {masked} {limit} places={masked ? [] : data.places} />
        <Itinerary
          {editor}
          {fr}
          {limit}
          places={masked ? [] : data.places}
          {imported}
          stored={index >= 0}
        />
      </div>
    {/key}
    {#if sharing}<ShareMap plan={editor.plan} {fr} close={() => (sharing = false)} />{/if}
  {/if}
  <div role="status" class="toast">{message}</div>
</main>
