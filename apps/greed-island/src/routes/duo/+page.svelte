<script lang="ts">
  import Metadata from '$lib/discovery/Metadata.svelte'
  import { onMount } from 'svelte'
  import { base } from '$app/paths'
  import IslandScene from '$lib/IslandScene.svelte'
  import DuoBook from '$lib/cards/DuoBook.svelte'
  import {
    duoCharacters,
    duoNames,
    duoStops,
    type DuoCommand,
    type DuoMember,
    type DuoResponse,
    type DuoStop,
    type DuoView,
  } from '$lib/cards/duo'
  import { startExpedition } from '$lib/island'
  import { tourCharacters } from '$lib/tourCharacters'
  import { distance, type Point } from '$lib/terrain'
  import '../island.css'
  import '../interface.css'

  const storage = 'greed-island:duo-membership'
  const initial = startExpedition()
  let view = $state.raw<DuoView>()
  let member = $state.raw<DuoMember>()
  let position = $state.raw<Point>(duoStops.shiso)
  let heading = $state(0)
  let destination = $state.raw<Point>()
  let walkingTo = $state<DuoStop>()
  let name = $state('')
  let code = $state('')
  let resumeKey = $state('')
  let busy = $state(false)
  let connected = $state(false)
  let opened = $state(false)
  let ready = $state(false)
  let message = $state('')
  let clock = $state(Date.now())
  let offset = 0
  let inFlight: Promise<void> | undefined
  let seenAttack: string | undefined
  let cancelled = false
  let expedition = $derived({ ...initial, position, book: view?.book ?? initial.book })
  let character = $derived(tourCharacters.find(({ id }) => id === duoCharacters[view?.slot ?? 0])!)
  let peerCharacter = $derived(
    tourCharacters.find(({ id }) => id === duoCharacters[view?.slot === 0 ? 1 : 0])!,
  )

  onMount(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storage) ?? 'null')
      if (typeof saved?.code === 'string' && typeof saved?.key === 'string') member = saved
    } catch {
      /* The explicit recovery form remains available. */
    }
    if (member) void poll()
    ready = true
    const heartbeat = setInterval(poll, 460)
    const timer = setInterval(() => {
      clock = Date.now() + offset
    }, 250)
    return () => {
      cancelled = true
      clearInterval(heartbeat)
      clearInterval(timer)
    }
  })

  function persist(session: DuoMember | undefined) {
    member = session
    try {
      if (session) localStorage.setItem(storage, JSON.stringify(session))
      else localStorage.removeItem(storage)
    } catch {
      /* The recovery key can be copied from the route panel. */
    }
  }

  function operationId() {
    if (crypto.randomUUID) return crypto.randomUUID()
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    bytes[6] = (bytes[6] & 15) | 64
    bytes[8] = (bytes[8] & 63) | 128
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
    return [
      hex.slice(0, 8),
      hex.slice(8, 12),
      hex.slice(12, 16),
      hex.slice(16, 20),
      hex.slice(20),
    ].join('-')
  }

  async function request(payload: Record<string, unknown>, retry: boolean) {
    const body = JSON.stringify(payload)
    const post = () =>
      fetch(`${base}/duo/session`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body,
        signal: AbortSignal.timeout(5_000),
      })

    const sendRequest = async () => {
      try {
        return await post()
      } catch (error) {
        if (!retry || cancelled) throw error
        return await post()
      }
    }
    const response = await sendRequest()
    const data = (await response.json()) as Partial<DuoResponse>
    if (!response.ok || !data.view) throw new Error(data.message ?? 'Le salon est indisponible.')
    if (cancelled) return
    if (data.member) persist(data.member)
    if (!view) position = data.view.position
    offset = data.view.now - Date.now()
    clock = Date.now() + offset
    view = data.view
    const current = view
    const notifyPlayer = () => {
      if (data.message || !connected) message = data.message ?? ''
      connected = true
      if (current.attack?.id !== seenAttack) {
        seenAttack = current.attack?.id
        if (current.attack && current.attack.from !== current.slot) openBook(true)
      }
    }
    notifyPlayer()
  }

  async function poll() {
    if (!member || busy || inFlight) return
    const update = view ? { position, heading } : {}
    inFlight = request({ action: 'sync', ...member, ...update }, false)
    try {
      await inFlight
    } catch (error) {
      if (connected || !view)
        message = error instanceof Error ? error.message : 'Connexion interrompue.'
      connected = false
    } finally {
      inFlight = undefined
    }
  }

  async function submit(action: Record<string, unknown>, credentials = member) {
    if (busy) return
    busy = true
    try {
      await inFlight?.catch(() => undefined)
      if (cancelled) return
      const movement = view ? { position, heading } : {}
      await request({ ...credentials, ...movement, ...action, op: operationId() }, true)
    } catch (error) {
      message = error instanceof Error ? error.message : 'Connexion interrompue.'
      connected = false
    } finally {
      busy = false
    }
  }

  async function resume() {
    if (busy) return
    const session = { code: code.trim().toUpperCase(), key: resumeKey.trim() }
    busy = true
    try {
      await inFlight?.catch(() => undefined)
      await request({ action: 'sync', ...session }, false)
      if (!cancelled) persist(session)
    } catch (error) {
      message = error instanceof Error ? error.message : 'Reprise impossible.'
    } finally {
      busy = false
    }
  }

  async function disconnect() {
    if (busy) return
    busy = true
    try {
      await inFlight?.catch(() => undefined)
      if (member && view)
        await request({ action: 'sync', ...member, position, heading }, false).catch(
          () => undefined,
        )
      persist(undefined)
      connected = false
      view = undefined
      opened = false
      destination = undefined
      walkingTo = undefined
      seenAttack = undefined
      message = ''
    } finally {
      busy = false
    }
  }

  function openBook(open: boolean) {
    if (open) {
      walkingTo = undefined
      destination = undefined
    }
    opened = open
  }

  function move(next: Point) {
    position = next
    if (walkingTo && distance(next, duoStops[walkingTo]) < 0.3) walkingTo = undefined
  }

  function walk(stop: DuoStop) {
    openBook(false)
    walkingTo = distance(position, duoStops[stop]) < 0.3 ? undefined : stop
    destination = walkingTo ? { ...duoStops[stop] } : undefined
  }

  function useBook(event: KeyboardEvent) {
    if (
      !view ||
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      !(event.target instanceof HTMLElement)
    )
      return
    if (event.target.closest('input, select, textarea, [contenteditable=true]')) return
    const toggleBook = () => {
      if (event.key.toLowerCase() === 'b') openBook(!opened)
      else if (event.key === 'Escape' && opened) opened = false
    }
    toggleBook()
  }
</script>

<Metadata
  path="/duo"
  title="Greed Island · Expédition à deux"
  description="Créez ou rejoignez une expédition à deux dans Greed Island et explorez l’île avec un classeur partagé dans votre navigateur."
  kind="WebPage"
/>
<svelte:window onkeydown={useBook} />
<main class="game-shell" class:playing={Boolean(view)} aria-busy={!ready}>
  {#if view}
    <section class="island-panel" aria-label="Expédition partagée">
      <IslandScene
        {expedition}
        {character}
        {peerCharacter}
        sharedPeer={connected ? view.peer : undefined}
        {destination}
        bind:heading
        bookOpen={opened}
        action=""
        effect={undefined}
        onDestinationRead={() => {
          destination = undefined
        }}
        onMove={move}
        onFootstep={() => {}}
        onNenSong={() => {}}
        onInteract={() => {}}
        onSector={() => {}}
        onBlocked={(text) => {
          walkingTo = undefined
          message = text
        }}
      />
    </section>
    <nav class="duo-nav" aria-label="Route de l’expédition">
      <strong>Salon {view.code}</strong>
      <button onclick={() => openBook(!opened)}
        >Classeur <kbd>B</kbd>{#if view.book.pending.length}
          · {view.book.pending.length}{/if}</button
      >
      <details>
        <summary>Route Shiso–Masadora</summary>
        <button onclick={() => walk('shiso')}>Marcher vers Shiso</button>
        <button onclick={() => walk('antokiba')}>Marcher vers le Caveau d’Antokiba</button>
        <button onclick={() => walk('counter')}>Marcher vers le comptoir d’Antokiba</button>
        <button onclick={() => walk('masadora')}>Marcher vers la boutique de Masadora</button>
        <p>
          Arrêts validés · Shiso{view.milestone >= 1 ? ' → Antokiba' : ''}{view.milestone >= 2
            ? ' → Masadora'
            : ''}
        </p>
        <label>Clé de reprise <input value={member?.key ?? ''} readonly /></label>
        <button disabled={busy} onclick={disconnect}>Fermer la session sur cet appareil</button>
        <a href={base || '/'}>Retour à l’expédition solo</a>
      </details>
    </nav>
    <div class="duo-status" role="status">
      <p>
        {walkingTo
          ? 'En marche · ' + duoNames[walkingTo]
          : view.stop
            ? duoNames[view.stop]
            : 'En route'} · {view.name}
      </p>
      {#if !connected}<p>Connexion interrompue. Reconnexion en cours…</p>
      {:else if !view.peer}<p>En attente du deuxième joueur.</p>
      {:else}<p>
          {view.peer.name} · {view.nearby
            ? 'À portée'
            : view.peer.online
              ? 'En exploration'
              : 'Hors ligne'}
        </p>{/if}
      {#if message && !opened}<p>{message}</p>{/if}
    </div>
    {#if opened}
      <DuoBook
        {view}
        {clock}
        busy={busy || !connected}
        {message}
        send={(command: DuoCommand) => void submit(command)}
        close={() => openBook(false)}
      />
    {/if}
  {:else}
    <section class="duo-entry" aria-label="Ouvrir une expédition à deux">
      <a href={base || '/'}>Retour à l’expédition solo</a>
      <h1>Greed Island à deux</h1>
      <p>
        Retrouvez-vous à Shiso, passez par Antokiba et rejoignez la boutique de Masadora. Garde ta
        clé de reprise privée et partage uniquement le code du salon.
      </p>
      {#if message}<p role="status">{message}</p>{/if}
      {#if member}
        <p>Reprise du salon {member.code}…</p>
        <button disabled={busy} onclick={disconnect}>Choisir un autre salon</button>
      {:else}
        <label>Ton nom <input maxlength="24" bind:value={name} /></label>
        <button
          disabled={!ready || busy || !name.trim()}
          onclick={() => submit({ action: 'create', name })}>Créer un salon à deux</button
        >
        <label>Code du salon <input maxlength="10" bind:value={code} /></label>
        <button
          disabled={!ready || busy || !code.trim() || !name.trim()}
          onclick={() => submit({ action: 'join', name, code })}>Rejoindre le salon à deux</button
        >
        <details>
          <summary>Reprendre avec une clé</summary>
          <label>Clé de reprise <input maxlength="36" bind:value={resumeKey} /></label>
          <button disabled={busy || !code.trim() || !resumeKey.trim()} onclick={resume}
            >Retrouver mon classeur</button
          >
        </details>
      {/if}
    </section>
  {/if}
</main>

<style>
  .duo-entry {
    display: grid;
    gap: 0.7rem;
    width: min(35rem, calc(100% - 2rem));
    margin: 3rem auto;
    padding: 1.5rem;
    background: #202b25;
    color: #f7ebd0;
    border-radius: 0.5rem;
  }
  .duo-entry h1,
  .duo-entry p {
    margin: 0;
  }
  .duo-nav {
    position: absolute;
    top: 0.8rem;
    left: 0.9rem;
    z-index: 10;
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    gap: 0.38rem;
    max-width: calc(100% - 1.8rem);
  }
  .duo-nav > strong,
  .duo-nav > details,
  .duo-status {
    color: #f7ebd0;
    background: #14251eec;
    padding: 0.5rem;
    border-radius: 0.3rem;
  }
  .duo-nav > details[open] {
    width: min(18rem, 80vw);
  }
  .duo-nav details button,
  .duo-nav details a {
    display: block;
    margin-top: 0.28rem;
  }
  .duo-status {
    position: absolute;
    top: 3.9rem;
    right: 1rem;
    z-index: 6;
    max-width: min(24rem, 75vw);
  }
  .duo-status p {
    margin: 0.18rem 0;
  }
  .duo-entry label,
  .duo-nav label {
    display: grid;
    gap: 0.25rem;
  }
  button,
  input {
    font: inherit;
    padding: 0.36rem 0.5rem;
  }
  button {
    background: #e9e4ce;
    color: #18271e;
    border: 1px solid #a0936d;
    border-radius: 0.25rem;
  }
  button:disabled {
    opacity: 0.52;
  }
  a {
    color: #f7ebd0;
  }
</style>
