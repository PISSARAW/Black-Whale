<script lang="ts">
  import { base } from '$app/paths'
  import { onMount } from 'svelte'
  import {
    creatureMovement,
    creatures,
    type CreatureCue,
    type CreatureId,
  } from '$lib/bestiary/creatures'
  import type { createCreatureAudio } from '$lib/bestiary/sounds'
  import type { makeAtlasViewer } from '$lib/three/atlasViewer'

  const categories = [
    { id: 'île', label: 'Sur l’île' },
    { id: 'carte', label: 'Cartes' },
    { id: 'nen', label: 'Invocations de Nen' },
  ] as const
  type Category = (typeof categories)[number]['id']
  type View = ReturnType<typeof makeAtlasViewer>

  let category = $state<Category>('île')
  let selected = $state<CreatureId>('cyclops')
  let creature = $derived(creatures.find(({ id }) => id === selected) ?? creatures[0]!)
  let movement = $derived(creatureMovement[creature.id])
  let visible = $derived(creatures.filter((entry) => entry.category === category))
  let canvas = $state<HTMLCanvasElement>()
  let viewer = $state.raw<View>()
  let preview:
    | {
        play(cue: CreatureCue, start?: number): void
        locomote(): void
        setIdle(enabled: boolean): void
      }
    | undefined
  let idleEnabled = $state(false)
  let reducedMotion = $state(false)
  let audio: ReturnType<typeof createCreatureAudio> | undefined
  let loadAudio: Promise<typeof import('$lib/bestiary/sounds')> | undefined
  let audioActive = $state(false)
  let audioError = $state(false)
  let status = $state<'loading' | 'ready' | 'unavailable'>('loading')
  let result = $state<CreatureCue>()
  let playToken = 0

  onMount(() => {
    loadAudio = import('$lib/bestiary/sounds')
    void loadAudio.catch(() => undefined)
    return () => {
      playToken++
      audio?.dispose()
    }
  })

  $effect(() => {
    const id = creature.id
    const target = canvas
    if (!target) return
    let active = true
    let frame = 0
    let current: View | undefined
    const lifetime = new AbortController()
    status = 'loading'

    void Promise.all([
      import('$lib/bestiary/models'),
      import('$lib/bestiary/motion'),
      import('$lib/three/atlasViewer'),
      import('$lib/three/disposeMeshes'),
    ])
      .then(
        ([
          { createCreatureModel },
          { createCreatureMotion },
          { makeAtlasViewer },
          { disposeMeshes },
        ]) => {
          if (!active) return
          const model = createCreatureModel(id)
          try {
            current = makeAtlasViewer(target, model)
          } catch (error) {
            disposeMeshes(model)
            throw error
          }
          viewer = current
          status = 'ready'
          const rig = createCreatureMotion(model, id)
          const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
          let idle = false
          let job: { pose: (phase: number) => void; start: number } | undefined

          function draw(now: number) {
            frame = 0
            if (!active || document.hidden) return
            if (preference.matches) job = undefined
            if (job) {
              const phase = Math.max(0, (now - job.start) / rig.duration)
              job.pose(phase)
              if (phase >= 1) job = undefined
            } else if (idle && !preference.matches) rig.idle(now / 1000)
            else rig.reset()
            current?.draw()
            if (job || (idle && !preference.matches)) requestDraw()
          }

          function requestDraw() {
            if (!frame) frame = requestAnimationFrame(draw)
          }

          function play(pose: (phase: number) => void, start = performance.now()) {
            job = { pose, start }
            requestDraw()
          }

          preview = {
            play: (cue, start) => play(rig.react(cue), start),
            locomote: () => play(rig.locomote),
            setIdle(enabled) {
              idle = enabled
              requestDraw()
            },
          }
          function syncPreference() {
            reducedMotion = preference.matches
            requestDraw()
          }

          preview.setIdle(idleEnabled)
          syncPreference()
          document.addEventListener('visibilitychange', requestDraw, { signal: lifetime.signal })
          preference.addEventListener('change', syncPreference, { signal: lifetime.signal })
        },
      )
      .catch(() => {
        if (active) status = 'unavailable'
      })

    return () => {
      active = false
      cancelAnimationFrame(frame)
      lifetime.abort()
      preview = undefined
      viewer = undefined
      current?.dispose()
    }
  })

  function select(id: CreatureId) {
    if (selected === id) return
    stopAudio()
    audioError = false
    result = undefined
    selected = id
  }

  function chooseCategory(id: Category) {
    if (category === id) return
    category = id
    const first = creatures.find((entry) => entry.category === id)
    if (first) select(first.id)
  }

  function stopAudio() {
    playToken++
    audio?.stop()
    audioActive = false
  }

  async function listen(cue?: CreatureCue) {
    const token = ++playToken
    const id = creature.id
    audioError = false
    audioActive = true
    try {
      const library = await (loadAudio ?? import('$lib/bestiary/sounds'))
      if (token !== playToken) return
      audio ??= library.createCreatureAudio()
      await audio.play(id, cue?.motion, {
        voice: cue?.voice,
        durationMs: cue ? creatureMovement[id].cueDuration : undefined,
        pops: cue?.pops,
        action: cue?.action,
        onStart: cue
          ? (startsAt) => {
              if (token === playToken) preview?.play(cue, startsAt)
            }
          : undefined,
      })
    } catch {
      if (token === playToken) audioError = true
    } finally {
      if (token === playToken) audioActive = false
    }
  }

  function demonstrate(cue: CreatureCue) {
    result = cue
    preview?.play(cue)
    if (audioActive) stopAudio()
  }

  function toggleIdle() {
    idleEnabled = !idleEnabled
    preview?.setIdle(idleEnabled)
  }
</script>

<svelte:head>
  <title>Bestiaire de Greed Island</title>
  <meta
    name="description"
    content="Créatures de Greed Island en 3D, comportements observés et créations sonores."
  />
</svelte:head>

<main class="bestiary">
  <header>
    <a class="back" href={`${base}/`}>← Greed Island</a>
    <h1>Bestiaire</h1>
  </header>

  <nav aria-label="Catégories du bestiaire">
    {#each categories as entry (entry.id)}
      <button
        type="button"
        aria-pressed={category === entry.id}
        onclick={() => chooseCategory(entry.id)}>{entry.label}</button
      >
    {/each}
  </nav>

  <div class="layout">
    <aside aria-label="Créatures">
      <label for="creature-select">Créature</label>
      <select
        id="creature-select"
        value={selected}
        onchange={(event) => select(event.currentTarget.value as CreatureId)}
      >
        {#each visible as entry (entry.id)}
          <option value={entry.id}>{entry.name}</option>
        {/each}
      </select>
      <ul>
        {#each visible as entry (entry.id)}
          <li>
            <button
              type="button"
              aria-pressed={selected === entry.id}
              onclick={() => select(entry.id)}>{entry.name}</button
            >
          </li>
        {/each}
      </ul>
    </aside>

    <section class="specimen" aria-labelledby="creature-name">
      <div class="record">
        <div>
          <p>
            {creature.habitat}{#if creature.card}<span> · Carte {creature.card}</span>{/if}
          </p>
          <h2 id="creature-name">{creature.name}</h2>
        </div>
        <div class="actions">
          <button type="button" onclick={() => (audioActive ? stopAudio() : void listen(result))}>
            {audioActive
              ? 'Arrêter le son'
              : result
                ? 'Écouter cette réaction'
                : 'Écouter la créature'}
          </button>
          {#if audioError}<span role="status">Son indisponible sur cet appareil.</span>{/if}
        </div>
      </div>
      <div class="stage" aria-busy={status === 'loading'}>
        <canvas
          bind:this={canvas}
          aria-label={`Modèle 3D de ${creature.name}`}
          class:concealed={status !== 'ready'}
        ></canvas>
        {#if status === 'ready'}
          <div class="camera" aria-label="Commandes du modèle 3D" role="group">
            <button
              type="button"
              aria-label="Tourner à gauche"
              onclick={() => viewer?.turn(-Math.PI / 6)}>↶</button
            >
            <button
              type="button"
              aria-label="Tourner à droite"
              onclick={() => viewer?.turn(Math.PI / 6)}>↷</button
            >
            <button type="button" aria-label="Réinitialiser la vue" onclick={() => viewer?.reset()}
              >⟳</button
            >
          </div>
        {:else}
          <p role="status">
            {status === 'loading'
              ? 'Chargement du modèle…'
              : 'Aperçu 3D indisponible sur cet appareil.'}
          </p>
        {/if}
      </div>
      {#if status === 'ready' && !reducedMotion}
        <div class="movement-controls" role="group" aria-label="Animations du modèle 3D">
          {#if movement.locomotion !== 'still'}
            <button type="button" onclick={() => preview?.locomote()}>Voir le déplacement</button>
          {/if}
          <button type="button" aria-pressed={idleEnabled} onclick={toggleIdle}
            >Animer au repos</button
          >
        </div>
      {/if}
    </section>

    <section class="field-notes" aria-label="Caractère et comportement">
      <h3>Dans le canon</h3>
      <p>{creature.canon}</p>
      <h3>Personnalité imaginée</h3>
      <p>{creature.personality}</p>
      <h3>Mouvement {movement.evidence}</h3>
      <p>{movement.notes}</p>
      <h3>Déclencher une réaction</h3>
      <div class="cues">
        {#each creature.cues as cue (cue.label)}
          <button
            type="button"
            aria-pressed={result?.label === cue.label}
            onclick={() => demonstrate(cue)}>{cue.label}</button
          >
        {/each}
      </div>
      <div class="result" aria-live="polite" aria-atomic="true">
        {#if result}
          <p>{result.result}</p>
          {#if result.voice}<p>« {result.voice} »</p>{/if}
        {/if}
      </div>
      <ul class="sources" aria-label="Sources">
        {#each creature.references as { label, url }}
          <li><a href={url}>{label}</a></li>
        {/each}
      </ul>
    </section>
  </div>
</main>

<style>
  :global(body:has(.bestiary)) {
    margin: 0;
    background: #101c1a;
  }
  main {
    max-width: 90rem;
    margin: auto;
    padding: clamp(1rem, 3.8vw, 4rem);
    color: #ece5d1;
    font-family: system-ui, sans-serif;
  }
  header {
    border-bottom: 1px solid #3b4c43;
    padding-bottom: 1.4rem;
  }
  .back {
    font-size: 0.9rem;
  }
  h1,
  h2,
  h3 {
    font-family: Georgia, serif;
    font-weight: normal;
  }
  h1 {
    margin: 0.75rem 0 0;
    font-size: clamp(2.6rem, 7vw, 5rem);
    line-height: 0.96;
  }
  a {
    color: #e8c78b;
    text-underline-offset: 0.2em;
  }
  nav,
  .cues,
  .camera,
  .actions,
  .sources {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }
  nav {
    padding: 1.15rem 0;
  }
  button,
  select {
    font: inherit;
    color: inherit;
    background: #1c2a26;
    border: 1px solid #465950;
    border-radius: 0.25rem;
    padding: 0.54rem 0.7rem;
    min-height: 2.75rem;
    cursor: pointer;
  }
  button:hover,
  button[aria-pressed='true'] {
    color: #ffe2a8;
    background: #2d3e35;
    border-color: #bda168;
  }
  :is(a, button, select):focus-visible {
    outline: 2px solid #f6d295;
    outline-offset: 3px;
  }
  .layout {
    display: grid;
    grid-template-columns: minmax(9.5rem, 13rem) minmax(0, 1fr) minmax(14rem, 20rem);
    gap: clamp(1rem, 2vw, 2rem);
    align-items: start;
  }
  aside ul,
  .sources {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  aside button {
    width: 100%;
    text-align: left;
    background: transparent;
    border-color: transparent;
  }
  aside label,
  aside select {
    display: none;
  }
  .specimen {
    overflow: hidden;
    border: 1px solid #4b5e52;
    border-radius: 0.45rem;
    background: #162322;
  }
  .record {
    padding: 0.9rem 1rem;
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: 0.65rem;
  }
  .record p {
    color: #c3ccbb;
    margin: 0;
    font-size: 0.86rem;
  }
  h2 {
    font-size: clamp(1.7rem, 3.2vw, 3rem);
    color: #f6e2b9;
    margin: 0.22rem 0 0;
  }
  .stage {
    position: relative;
    height: clamp(18rem, 32vw, 30rem);
    border-top: 1px solid #3b4c43;
  }
  canvas {
    display: block;
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    cursor: grab;
  }
  canvas:active {
    cursor: grabbing;
  }
  .concealed {
    visibility: hidden;
  }
  .stage > p {
    position: absolute;
    inset: 40% 1rem auto;
    text-align: center;
  }
  .camera {
    position: absolute;
    bottom: 0.6rem;
    right: 0.6rem;
  }
  .camera button {
    width: 2.75rem;
    padding: 0;
  }
  .movement-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    border-top: 1px solid #3b4c43;
    padding: 0.6rem 1rem;
  }
  .actions {
    align-items: center;
  }
  .actions button {
    color: #ffe2a8;
  }
  .field-notes {
    padding-block: 0.3rem;
  }
  h3 {
    margin: 1.25rem 0 0.4rem;
    font-size: 1.14rem;
    color: #f6d295;
  }
  h3:first-child {
    margin-top: 0;
  }
  .field-notes p {
    line-height: 1.5;
    margin: 0;
  }
  .result:has(p) {
    margin-top: 0.75rem;
    padding: 0.65rem 0.8rem;
    border-inline-start: 2px solid #bda168;
    background: #1b2b25;
  }
  .result p + p {
    margin-top: 0.55rem;
    font-style: italic;
  }
  .sources {
    margin-top: 1.1rem;
    gap: 0.4rem 0.9rem;
    font-size: 0.84rem;
  }
  @media (max-width: 66rem) {
    .layout {
      grid-template-columns: minmax(9rem, 12rem) minmax(0, 1fr);
    }
    .field-notes {
      grid-column: 2;
    }
    aside {
      grid-row: span 2;
    }
  }
  @media (max-width: 43rem) {
    .layout {
      display: block;
    }
    aside ul {
      display: none;
    }
    aside label,
    aside select {
      display: block;
    }
    aside label {
      margin-bottom: 0.3rem;
    }
    aside select {
      width: 100%;
      margin-bottom: 0.8rem;
    }
    .field-notes {
      margin-top: 1.35rem;
    }
  }
</style>
