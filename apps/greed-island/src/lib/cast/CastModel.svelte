<script lang="ts">
  import type { makeAtlasViewer } from '../three/atlasViewer'
  import { loadCastModel, usesCreatureModel } from './castModel'
  import type { CastModelMode } from '@black-whale/island-kit/cast/tourModel'
  import type { CastCharacter } from '@black-whale/island-kit/cast/types'
  import type { HatsuPlayback } from './hatsu/playback'
  import {
    castNenMode,
    castNenTechniques,
    hasCastTen,
    type CastNenMode,
  } from '@black-whale/island-kit/cast/ten'

  let { character, version }: { character: CastCharacter; version: number } = $props()
  let mode = $state<CastModelMode>('tour')
  let canvas = $state<HTMLCanvasElement>()
  let viewer = $state.raw<ReturnType<typeof makeAtlasViewer>>()
  let status = $state<'loading' | 'ready' | 'unavailable'>('loading')
  let origin = $state('')
  let creature = $derived(usesCreatureModel(character.id))
  let faceView = $state<() => void>()
  let focused = $state(false)
  let hatsu = $state.raw<HatsuPlayback>()
  let activeShot = $state(0)
  let playing = $state(false)
  let nenSelection = $state<{ key: string; mode: CastNenMode }>()
  let nenAvailable = $derived(!creature && hasCastTen(character))
  let portraitKey = $derived(`${character.id}:${version}:${mode}`)
  let selectedNen = $derived(nenSelection?.key === portraitKey ? nenSelection.mode : undefined)
  let nenMode = $derived(castNenMode(character, mode, selectedNen))
  let stopShot: (() => void) | undefined
  let idleAura: ((seconds: number) => boolean) | undefined

  function stopPlayback(resumeAura = false) {
    viewer?.animate(resumeAura ? idleAura : undefined)
    viewer?.setAnimationZoom()
    stopShot?.()
    stopShot = undefined
    playing = false
  }

  function showNen(next: CastNenMode) {
    stopPlayback(true)
    if (next === nenMode) nenSelection = undefined
    else nenSelection = { key: portraitKey, mode: next }
  }

  function animateRen(result: Awaited<ReturnType<typeof loadCastModel>>, reduced: boolean) {
    if (reduced || nenMode !== 'ren' || !('figure' in result)) return
    const pose = mode === 'clash' ? 'guard' : 'idle'
    idleAura = (seconds) => {
      result.figure.animate(seconds, pose)
      return true
    }
    viewer?.animate(idleAura)
  }

  function startPlayback(index: number, sequence = false) {
    const player = hatsu
    const target = viewer
    if (!player || !target || nenMode === 'zetsu') return
    stopPlayback()
    let shot = player.play(index)
    if (!shot) return
    target.setAnimationZoom(shot.zoom)
    activeShot = index
    playing = true
    let offset = 0
    stopShot = () => shot?.dispose()
    target.animate((seconds) => {
      if (shot?.update(seconds - offset)) return true
      shot?.dispose()
      stopShot = undefined
      if (sequence) shot = player.play(++index)
      else shot = undefined
      if (!shot) {
        target.setAnimationZoom()
        playing = false
        if (idleAura) {
          target.animate(idleAura)
          return true
        }
        return false
      }
      target.setAnimationZoom(shot.zoom)
      activeShot = index
      offset = seconds
      stopShot = () => shot?.dispose()
      return true
    })
  }

  $effect(() => {
    const target = canvas
    if (!target) return
    const options = { character, mode, version, nenMode: selectedNen }
    const viewpoint =
      character.id === 'biscuit-krueger-bisky' && version === 1
        ? ([0.31, 0.13, 1] as const)
        : undefined
    let active = true
    let current: ReturnType<typeof makeAtlasViewer> | undefined
    status = 'loading'
    focused = false

    void Promise.all([
      loadCastModel(options),
      import('../three/atlasViewer'),
      import('@black-whale/island-kit/three/disposeMeshes'),
    ])
      .then(([result, { makeAtlasViewer }, { disposeMeshes }]) => {
        const { root, origin: source } = result
        if (!active) {
          disposeMeshes(root)
          return
        }
        try {
          current = makeAtlasViewer(target, root, viewpoint)
          viewer = current
          const head =
            root.getObjectByName('genthru-portrait') ??
            root.getObjectByName('face-eye-left')?.parent
          faceView = head ? () => current?.focus(head) : undefined
          origin = source
          status = 'ready'
          hatsu = 'hatsu' in result ? result.hatsu : undefined
          activeShot = 0
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          animateRen(result, reduced)
          if (hatsu && !reduced && !options.nenMode) {
            startPlayback(0, true)
          }
        } catch {
          disposeMeshes(root)
          status = 'unavailable'
        }
      })
      .catch(() => {
        if (active) status = 'unavailable'
      })

    return () => {
      active = false
      stopPlayback()
      idleAura = undefined
      hatsu = undefined
      current?.dispose()
      viewer = undefined
      faceView = undefined
    }
  })
</script>

<figure aria-busy={status === 'loading'}>
  <canvas bind:this={canvas} aria-label={`Modèle 3D de ${character.name}`}></canvas>
  {#if !creature}
    <div class="model-mode">
      <div role="group" aria-label="Rendu du modèle">
        <button aria-pressed={mode === 'tour'} onclick={() => (mode = 'tour')}>Tour</button>
        <button aria-pressed={mode === 'clash'} onclick={() => (mode = 'clash')}>Clash</button>
      </div>
      {#if nenAvailable}
        <div role="group" aria-label="État de Nen">
          {#each castNenTechniques as technique (technique.mode)}
            <button
              disabled={status !== 'ready'}
              aria-pressed={!playing && nenMode === technique.mode}
              onclick={() => showNen(technique.mode)}>{technique.label}</button
            >
          {/each}
        </div>
      {/if}
    </div>
  {/if}
  {#if status === 'ready'}
    <figcaption>{origin}</figcaption>
    {#if hatsu}
      <div
        class="hatsu-controls"
        role="group"
        aria-label="Animation du Hatsu"
        data-animation-source={hatsu.shots[activeShot]?.source}
      >
        {#if hatsu.shots.length > 1}
          <select
            aria-label="Technique à animer"
            disabled={nenMode === 'zetsu'}
            value={activeShot}
            onchange={(event) => startPlayback(Number(event.currentTarget.value))}
          >
            {#each hatsu.shots as shot, index (shot.label)}
              <option value={index}>{shot.label}</option>
            {/each}
          </select>
        {:else}
          <span>{hatsu.shots[0].label}</span>
        {/if}
        {#if nenMode === 'zetsu'}
          <span>Hatsu bloqué par le Zetsu</span>
        {:else if playing}
          <button onclick={() => stopPlayback(true)}>Arrêter</button>
        {:else}
          <button onclick={() => startPlayback(activeShot)}>Jouer</button>
        {/if}
      </div>
    {/if}
    <div class="turn" role="group" aria-label="Tourner le modèle">
      {#if faceView}
        <button
          class="focus"
          onclick={() => {
            focused = !focused
            if (focused) faceView?.()
            else viewer?.reset()
          }}>{focused ? 'Silhouette' : 'Visage'}</button
        >
      {/if}
      <button aria-label="Tourner à gauche" onclick={() => viewer?.turn(-Math.PI / 6)}>↶</button>
      <button aria-label="Tourner à droite" onclick={() => viewer?.turn(Math.PI / 6)}>↷</button>
    </div>
  {:else}
    <p role="status">
      {status === 'loading' ? 'Chargement du modèle…' : 'Aperçu 3D indisponible sur cet appareil.'}
    </p>
  {/if}
</figure>

<style>
  figure {
    position: relative;
    min-height: 23rem;
    margin: 0;
    background: #162322;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    touch-action: none;
  }
  p {
    position: absolute;
    inset: 45% 1rem auto;
    text-align: center;
    margin: 0;
  }
  .turn {
    position: absolute;
    bottom: 0.75rem;
    right: 0.75rem;
    display: flex;
    gap: 0.45rem;
  }
  button {
    min-width: 44px;
    min-height: 44px;
    background: #192825;
    color: #f0dfc1;
    border: 1px solid #788d84;
    border-radius: 0.3rem;
    font-size: 1.25rem;
  }
  .model-mode {
    position: absolute;
    top: 0.75rem;
    left: 0.75rem;
    display: flex;
    gap: 0.6rem;
  }
  .model-mode > div {
    display: flex;
    gap: 0.25rem;
  }
  .model-mode button {
    font-size: 0.9rem;
    padding: 0.3rem 0.7rem;
  }
  .model-mode button[aria-pressed='true'] {
    background: #f1ce8e;
    color: #242e28;
  }
  .hatsu-controls {
    position: absolute;
    top: 4.1rem;
    left: 0.75rem;
    right: 0.75rem;
    display: flex;
    gap: 0.35rem;
    align-items: center;
    font-size: 0.85rem;
  }
  .hatsu-controls button,
  .hatsu-controls select,
  .hatsu-controls span {
    background: #192825;
    color: #f0dfc1;
    border: 1px solid #788d84;
    border-radius: 0.3rem;
    font: inherit;
    padding: 0.35rem 0.5rem;
    max-width: 75%;
  }
  figcaption {
    position: absolute;
    bottom: 0.75rem;
    left: 0.75rem;
    max-width: calc(100% - 13rem);
    font-size: 0.82rem;
    color: #e7e2cf;
    pointer-events: none;
  }
  .focus {
    font-size: 0.88rem;
    padding-inline: 0.5rem;
  }
  @media (max-width: 620px) {
    figure {
      min-height: 16rem;
    }
    .model-mode button {
      padding-inline: 0.35rem;
    }
  }
</style>
