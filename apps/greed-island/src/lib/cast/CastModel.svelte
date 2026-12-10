<script lang="ts">
  import type { makeAtlasViewer } from '../three/atlasViewer'
  import { loadCastModel, usesCreatureModel } from './castModel'
  import type { CastModelMode } from './tourModel'
  import type { CastCharacter } from './types'

  let { character, version }: { character: CastCharacter; version: number } = $props()
  let mode = $state<CastModelMode>('tour')
  let canvas = $state<HTMLCanvasElement>()
  let viewer = $state.raw<ReturnType<typeof makeAtlasViewer>>()
  let status = $state<'loading' | 'ready' | 'unavailable'>('loading')
  let origin = $state('')
  let creature = $derived(usesCreatureModel(character.id))
  let faceView = $state<() => void>()
  let focused = $state(false)

  $effect(() => {
    const target = canvas
    if (!target) return
    const options = { character, mode, version }
    let active = true
    let current: ReturnType<typeof makeAtlasViewer> | undefined
    status = 'loading'
    focused = false

    void Promise.all([
      loadCastModel(options),
      import('../three/atlasViewer'),
      import('../three/disposeMeshes'),
    ])
      .then(([{ root, origin: source }, { makeAtlasViewer }, { disposeMeshes }]) => {
        if (!active) {
          disposeMeshes(root)
          return
        }
        try {
          current = makeAtlasViewer(target, root)
          viewer = current
          const head =
            root.getObjectByName('genthru-portrait') ??
            root.getObjectByName('face-eye-left')?.parent
          faceView = head ? () => current?.focus(head) : undefined
          origin = source
          status = 'ready'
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
      current?.dispose()
      viewer = undefined
      faceView = undefined
    }
  })
</script>

<figure aria-busy={status === 'loading'}>
  <canvas bind:this={canvas} aria-label={`Modèle 3D de ${character.name}`}></canvas>
  {#if !creature}
    <div class="model-mode" role="group" aria-label="Rendu du modèle">
      <button aria-pressed={mode === 'tour'} onclick={() => (mode = 'tour')}>Tour</button>
      <button aria-pressed={mode === 'clash'} onclick={() => (mode = 'clash')}>Clash</button>
    </div>
  {/if}
  {#if status === 'ready'}
    <figcaption>{origin}</figcaption>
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
    gap: 0.35rem;
  }
  .model-mode button {
    font-size: 0.9rem;
    padding: 0.3rem 0.7rem;
  }
  .model-mode button[aria-pressed='true'] {
    background: #f1ce8e;
    color: #242e28;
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
  }
</style>
