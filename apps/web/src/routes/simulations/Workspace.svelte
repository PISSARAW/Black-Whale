<script lang="ts">
  import { SvelteURLSearchParams } from 'svelte/reactivity'
  import { goto } from '$app/navigation'
  import { page } from '$app/stores'
  import { locale, t } from '$lib/i18n'
  import { onDestroy, onMount } from 'svelte'
  import { Fullscreen } from '$lib/tour/fullscreen.svelte'
  import {
    actorKey,
    deckName,
    decks,
    nameOf,
    pointFor,
    portrait,
    remember,
    savedBranches,
    describeStep,
    word,
    type Lab,
    type Marker,
    type Panel,
    type Saved,
  } from './model'
  import Mark from '../nen-academy/Mark.svelte'
  import Vessel from './Vessel.svelte'
  import Decks from './Decks.svelte'
  import { swipeDown } from './swipe'
  import Compare from './Compare.svelte'
  import Journal from './Journal.svelte'
  import Workbar from './Workbar.svelte'
  import Transport from './Transport.svelte'
  import Roster from './Roster.svelte'
  import Inspector from './Inspector.svelte'
  import MorenaBranchPanel from '$lib/components/simulations/MorenaBranchPanel.svelte'
  import ContagionDashboard from '$lib/nen/ContagionDashboard.svelte'
  import './workspace.css'
  let { data }: { data: Lab } = $props()
  let fr = $derived($locale === 'fr')
  let record = $derived(data.history)
  let a = $derived(data.selection)
  let actor = $derived(actorKey(data, a.actorId))
  let target = $derived(a.targetId ?? '')
  let last = $derived(record.steps.length - 1)
  let deck = $state('overview')
  let group = $state<Marker[]>([])
  let role = $state<'actor' | 'target' | 'move' | 'look'>('target')
  let panel = $state<Panel>('ability')
  let moveId = $state('')
  let mode = $state('edit')
  let drawer = $state(false)
  let saved = $state<Saved[]>([])
  let journal: Journal
  let ready = $state(false)
  let busy = $state(false)
  let dirty = $state(false)
  let playing = $state(false)
  let notice = $state('')
  let serial = 0
  let pending: URLSearchParams | null = null
  let timeout: ReturnType<typeof setTimeout>
  const full = new Fullscreen()
  let compact = $state(false)
  let picked = $state('')
  let current = $derived(record.steps[record.index])
  let controls = $derived(
    !record.frozen && !data.compare && mode !== 'replay' && mode !== 'observe',
  )
  let mapActor = $derived(controls ? actor : (current.who ?? ''))
  let mapTarget = $derived(controls ? target : (current.to ?? ''))
  let title = $derived(saved.find((s) => s.id === data.branch.branch.id)?.name)
  let inspector = $derived(panel === 'people' ? 'ability' : panel)
  let rosterVisible = $derived(panel === 'people' || (controls && !compact && mode === 'edit'))
  let activeEffects = $derived(data.effects.filter((e) => e.state === 'ACTIVE'))
  let descriptions = $derived({
    ability: 'Nen',
    move: fr ? 'Déplacer' : 'Move',
    morena: 'Morena',
    effects: fr ? 'Effets' : 'Effects',
  })
  function save(name?: string) {
    remember(data, name)
    saved = savedBranches(data)
  }
  function message(s: string) {
    clearTimeout(timeout)
    notice = s
    timeout = setTimeout(() => (notice = ''), 3200)
  }
  function changeDeck(d: string) {
    deck = d
    group = []
    picked = ''
  }
  function locate(id: string) {
    const m = pointFor(data, id)
    if (m?.tier) changeDeck(m.tier)
    picked = id
  }
  function initView(q: URLSearchParams) {
    const initial = q.get('deck') ?? ''
    deck = decks.includes(initial) ? initial : (data.tier ?? 'overview')
    if (data.compare) mode = 'compare'
    else if (record.frozen) {
      mode = 'replay'
      deck = pointFor(data, current.who ?? '')?.tier ?? deck
    }
  }
  function init() {
    const q = $page.url.searchParams
    initView(q)
    const open = q.get('panel')
    if (open === 'move' || open === 'morena') panel = open
    const focus = q.get('move') || actor
    moveId = pointFor(data, focus)?.id ?? focus
    role = panel === 'move' ? 'move' : 'target'
    save()
  }
  onMount(() => {
    const media = matchMedia('(max-width: 1030px)')
    const sync = () => {
      compact = media.matches
    }
    sync()
    media.addEventListener('change', sync)
    init()
    ready = true
    return () => media.removeEventListener('change', sync)
  })
  $effect(() => full.watch())
  $effect(() => {
    void record.watch
    save()
  })
  onDestroy(() => {
    clearTimeout(timeout)
    full.leave()
  })
  function queryFor(changes: Record<string, string>) {
    const q = new SvelteURLSearchParams(pending ?? $page.url.searchParams)
    if ('action' in changes || 'ability' in changes)
      for (const key of [...q.keys()]) if (key.startsWith('nen_')) q.delete(key)
    for (const [key, value] of Object.entries(changes))
      if (value) q.set(key, value)
      else q.delete(key)
    return q
  }
  async function update(changes: Record<string, string>) {
    const q = queryFor(changes)
    const id = ++serial
    busy = true
    pending = q
    try {
      await goto($page.url.pathname + '?' + q, {
        keepFocus: true,
        noScroll: true,
        replaceState: true,
      })
      if (id === serial && 'step' in changes && mode !== 'compare') {
        const m = pointFor(data, record.steps[record.index]?.who ?? '')
        if (m?.tier) changeDeck(m.tier)
      }
    } finally {
      if (id === serial) {
        busy = false
        pending = null
      }
    }
  }
  function seek(step: number) {
    group = []
    drawer = false
    if (mode === 'edit' || mode === 'simulate') mode = 'replay'
    void update({ step: step === last ? '' : String(step) })
  }
  async function changeMode(value: string) {
    playing = false
    group = []
    drawer = false
    mode = value
    role = value === 'replay' ? 'look' : 'target'
    if (value === 'observe') {
      if (!full.immersive) await full.toggle()
      if (last) togglePlay()
      return
    }
    if (value === 'compare') {
      await update({ compare: 'canon' })
      return
    }
    const edit = value === 'edit' || value === 'simulate'
    if (data.compare || edit) await update({ compare: '', ...(edit ? { step: '' } : {}) })
    panel = 'ability'
    role = 'target'
  }
  function closeObserver() {
    playing = false
    mode = data.compare ? 'compare' : record.frozen ? 'replay' : 'edit'
    if (full.immersive) void full.toggle()
  }
  function togglePlay() {
    if (playing) {
      playing = false
      return
    }
    if (record.index === last) seek(0)
    playing = true
  }
  $effect(() => {
    if (!playing || busy) return
    if (record.index === last) {
      playing = false
      return
    }
    const step = record.index + 1
    const timer = setTimeout(() => seek(step), 1600)
    return () => clearTimeout(timer)
  })
  function openPanel(next: Panel) {
    panel = next
    drawer = true
    group = []
    role = next === 'move' ? 'move' : 'target'
  }
  function requestPick(next: 'actor' | 'target' | 'move') {
    group = []
    role = next
    if (compact || mode !== 'edit') {
      panel = 'people'
      drawer = true
    }
  }
  async function pick(id: string) {
    group = []
    if (!controls || role === 'look') {
      locate(id)
      closeDrawer()
      return
    }
    if (role === 'move') {
      moveId = pointFor(data, id)?.id ?? id
      openPanel('move')
      locate(moveId)
      return
    }
    const selecting = role
    openPanel('ability')
    locate(id)
    if (selecting === 'actor') await pickActor(id)
    else await update({ target: id })
  }
  async function pickActor(id: string) {
    const person = data.people.find((p) => p.id === id)
    const ability = data.abilities.find((item) => item.owner === person?.slug)
    await update({
      actor: person?.slug ?? id,
      ability: ability?.id ?? a.abilityId,
      action: '',
      target: target === id ? '' : target,
    })
  }
  function choose(markers: Marker[]) {
    if (mode === 'observe') return
    const ids = [...new Set(markers.map((m) => m.owner ?? m.id))]
    if (ids.length === 1) {
      void pick(ids[0])
      return
    }
    group = markers
    if (!controls) role = 'look'
    if (compact || mode !== 'edit') {
      panel = 'people'
      drawer = true
    }
  }
  function applied() {
    save()
    const moved = $page.url.searchParams.get('move')
    if (moved) locate(moved)
    message(fr ? 'Action enregistrée dans la chronologie.' : 'Action added to the timeline.')
    if (compact) drawer = false
  }
  function closeDrawer() {
    drawer = false
    group = []
    if (panel === 'people') panel = 'ability'
  }
  function keyboard(e: KeyboardEvent) {
    if (e.key !== 'Escape' || document.querySelector('dialog:modal')) return
    if (mode === 'observe') closeObserver()
    else if (drawer) closeDrawer()
    else if (full.immersive) void full.toggle()
  }
</script>

<svelte:window onkeydown={keyboard} />
<div
  class="studio branch-state"
  inert={!ready}
  aria-busy={!ready || busy}
  class:immersive={full.immersive}
  class:observer={mode === 'observe'}
  class:comparison={!!data.compare}
>
  {#if mode !== 'observe'}
    <Workbar
      {data}
      {title}
      {mode}
      immersive={full.immersive}
      {changeMode}
      open={() => journal.open()}
      toggleFull={() => full.toggle()}
    />
  {/if}
  <div class="board" class:wide={mode !== 'edit' || !controls}>
    {#if !data.compare || mode === 'observe'}
      {#if mode !== 'observe' && rosterVisible && (!compact || drawer)}
        <aside class="rosterwrap sheet" class:popup={mode !== 'edit' || compact}>
          {#if compact || mode !== 'edit'}<div class="sheethead" use:swipeDown={closeDrawer}>
              <strong>{fr ? 'À bord' : 'On board'}</strong><button
                onclick={closeDrawer}
                aria-label={fr ? 'Fermer' : 'Close'}><Mark name="close" /></button
              >
            </div>{/if}
          <Roster
            {data}
            {deck}
            {group}
            {role}
            {pick}
            clear={() => (group = [])}
            changeRole={(next) => (role = next)}
          />
        </aside>
      {/if}
      <section class="canvas" class:solo={!controls}>
        <Vessel
          {data}
          view={data}
          {deck}
          {choose}
          {changeDeck}
          actor={mapActor}
          target={mapTarget}
          quiet={mode === 'observe'}
          preview={controls && !dirty && !busy && data.plan?.status === 'AVAILABLE'}
        />
        {#if mode === 'observe'}
          <button class="exit soft" onclick={closeObserver}
            ><Mark name="close" size={17} />{fr ? 'Quitter' : 'Exit'}</button
          >
        {:else}
          <Decks {deck} {changeDeck} {fr} />
          {#if mode === 'replay' && !picked}
            <button class="caption soft" onclick={() => journal.open()}
              >{describeStep(data, record.index, fr)}</button
            >
          {/if}
          {#if controls || picked}
            <div class="duo">
              {#each (controls ? [actor, target] : [picked]).filter(Boolean) as id, i (i)}
                {@const src = portrait(data.people.find((p) => p.id === id)?.slug)}
                {@const marker = pointFor(data, id)}
                {#if i}<span>→</span>{/if}
                <button onclick={() => locate(id)}
                  >{#if src}<img alt="" {src} />{/if}<span
                    >{nameOf(data, id)}
                    <small
                      >{marker?.tier
                        ? deckName(marker.tier, fr)
                        : fr
                          ? 'Position inconnue'
                          : 'Unknown position'}</small
                    ></span
                  ></button
                >
              {/each}
            </div>
          {/if}
          {#if group.length && !compact && mode === 'edit'}<button
              class="clearset soft"
              onclick={() => (group = [])}
              >{group.length} · {fr ? 'Tout afficher' : 'Show all'} ×</button
            >{/if}
          {#if notice}<output class="notice">{notice}</output>{/if}
        {/if}
      </section>
      {#if controls && (!compact || drawer) && !(panel === 'people' && (compact || mode !== 'edit'))}
        <aside class="sheet inspector" class:popup={compact}>
          <div class="sheethead" use:swipeDown={closeDrawer}>
            {#each Object.entries(descriptions).filter(([id]) => id !== 'morena' || data.morena) as [id, label] (id)}
              <button aria-pressed={id === inspector} onclick={() => openPanel(id as Panel)}
                >{label}{id === 'effects' ? ' ' + activeEffects.length : ''}</button
              >
            {/each}
            {#if compact}<button onclick={closeDrawer} aria-label={fr ? 'Fermer' : 'Close'}
                ><Mark name="close" size={17} /></button
              >{/if}
          </div>
          <div class="inside">
            {#if inspector === 'ability' || inspector === 'move'}
              <Inspector
                {data}
                panel={inspector}
                {busy}
                {update}
                {requestPick}
                {moveId}
                bind:dirty
                onApplied={applied}
              />
            {:else if inspector === 'effects'}
              <div class="effectlist">
                {#each data.effects as effect (effect)}
                  <strong>{word(effect.kind, fr)} · {word(effect.state, fr)}</strong>
                  <button onclick={() => locate(actorKey(data, effect.source))}
                    >{nameOf(data, effect.source)}</button
                  >
                  {#each effect.targets as id, idx (idx)}<button onclick={() => locate(id)}
                      >→ {nameOf(data, id)}</button
                    >{/each}
                {:else}{$t.simulations.noEffects}{/each}
              </div>
            {/if}
            {#if data.morena && (inspector === 'morena' || (inspector === 'ability' && !compact))}
              <div class="negotiation">
                <MorenaBranchPanel
                  branchId={data.branch.branch.id}
                  actorId="morena-prudo"
                  targetId={a.targetId}
                  entities={data.branch.snapshot.entities}
                  state={data.morena}
                />
                <ContagionDashboard
                  game={data.morena.game}
                  members={data.morena.members}
                  progress={{
                    witnessedMurder: data.morena.witnessed,
                    member: data.morena.members[0] ?? null,
                  }}
                />
              </div>
            {/if}
          </div>
        </aside>
      {/if}
    {:else}
      <div class="compareheader"><Decks {deck} {changeDeck} {fr} /></div>
      <Compare
        {data}
        {saved}
        {deck}
        {changeDeck}
        chooseVersion={(id) => update({ compare: id || 'canon' })}
      />
    {/if}
  </div>
  {#if mode !== 'observe'}
    {#if controls && compact}
      <div class="actionbar">
        <button class="soft" onclick={() => openPanel('people')}
          ><Mark name="double" />{fr ? 'Passagers' : 'Roster'}</button
        >
        <button class="primary" onclick={() => openPanel(panel === 'people' ? 'ability' : panel)}
          ><Mark name="hatsu" size={18} />{panel === 'move'
            ? descriptions.move
            : panel === 'morena'
              ? 'Morena'
              : 'Actions'}</button
        >
      </div>
    {/if}
    <Transport
      {data}
      {saved}
      {busy}
      bind:playing
      {seek}
      {togglePlay}
      {save}
      open={() => journal.open()}
    />
  {/if}
  <Journal {data} {saved} {save} {seek} bind:this={journal} />
</div>
