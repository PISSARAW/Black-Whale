<script lang="ts">
  import Metadata from '$lib/discovery/Metadata.svelte'
  import './bestiary.css'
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
            const applyPose = () => {
              if (preference.matches) job = undefined
              if (job) {
                const phase = Math.max(0, (now - job.start) / rig.duration)
                job.pose(phase)
                if (phase >= 1) job = undefined
              } else if (idle && !preference.matches) rig.idle(now / 1000)
              else rig.reset()
            }
            applyPose()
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
      const output = audio
      const playAudio = async () => {
        await output.play(id, cue?.motion, {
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
      }
      await playAudio()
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

<Metadata
  path="/bestiaire"
  title="Bestiaire de Greed Island"
  description="Découvrez les créatures de Greed Island en 3D, leurs comportements et les sons recréés pour le jeu de fans Hunter × Hunter."
  kind="CollectionPage"
/>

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
        {#each creature.references as { label, url } (url)}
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
</style>
