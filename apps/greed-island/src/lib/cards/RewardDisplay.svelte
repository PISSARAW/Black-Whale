<script lang="ts">
  import { SvelteMap } from 'svelte/reactivity'
  import { onMount } from 'svelte'
  import * as THREE from 'three'
  import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
  import { makeCardModel } from '../three/cardModels'
  import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
  import { oval } from '../three/materialGeometry'
  import { makeRewardParcel } from '../three/rewardParcels'
  import { materialForm } from './effects/stage'
  import { titleOf } from './catalogue'
  import { isRewardGalleryItem, isRewardParcel } from './rewardCase'

  let { id, gallery }: { id: string; gallery: string[] } = $props()
  let canvas: HTMLCanvasElement
  let viewer: HTMLDivElement
  let fullscreen = $state(false)
  let fullscreenItem = $state<string>()
  let resetView = $state<() => void>()
  let showModel = $state<(modelId: string) => void>()
  let visibleId = $derived(fullscreen && fullscreenItem ? fullscreenItem : id)
  let canNavigate = $derived(fullscreen && gallery.includes(visibleId) && gallery.length > 1)

  $effect(() => showModel?.(visibleId))

  function closeFullscreen() {
    fullscreen = false
    if (document.fullscreenElement === viewer) void document.exitFullscreen()
  }

  async function toggleFullscreen() {
    if (fullscreen) return closeFullscreen()
    fullscreenItem = id
    fullscreen = true
    if (document.fullscreenEnabled) await viewer.requestFullscreen().catch(() => {})
  }

  function browse(direction: number) {
    const index = gallery.indexOf(visibleId)
    fullscreenItem = gallery[(index + direction + gallery.length) % gallery.length]
  }

  function handleFullscreenKey(event: KeyboardEvent) {
    if (!fullscreen) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeFullscreen()
      return
    }
    if (!canNavigate || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    event.stopPropagation()
    browse(event.key === 'ArrowLeft' ? -1 : 1)
  }

  function palm(root: THREE.Group) {
    const color = 0xb6856d
    oval(root, { at: [0, 0.18, 0.015], size: [0.46, 0.12, 0.27], color })
    for (const [index, x] of [-0.31, -0.15, 0.025, 0.19].entries()) {
      const finger = oval(root, {
        at: [x, 0.22, -0.21],
        size: [0.073, 0.08, 0.25 - index * 0.024],
        color,
      })
      finger.rotation.x = -0.39
    }
    const thumb = oval(root, { at: [0.36, 0.27, 0.17], size: [0.083, 0.074, 0.19], color })
    thumb.rotation.y = -0.6
  }

  function rewardModel(modelId: string) {
    if (isRewardParcel(modelId)) return makeRewardParcel(modelId)
    return makeCardModel({
      key: -1,
      id: modelId,
      form: materialForm(modelId),
      name: titleOf(modelId),
      size: 1,
      point: { x: 0, y: 0 },
    })
  }

  function frameGalleryItem(
    camera: THREE.PerspectiveCamera,
    orbit: OrbitControls,
    modelId: string,
  ) {
    const necklace = modelId === '084'
    orbit.target.set(0, necklace ? 0.39 : 0.34, 0)
    orbit.minDistance = necklace ? 0.65 : 1.8
    orbit.maxDistance = necklace ? 3.8 : 7
    if (necklace) camera.position.set(0.52, 0.91, 1.56)
    else camera.position.set(1.8, 2.3, 3.2)
  }

  onMount(() => {
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    } catch {
      return
    }
    const scene = new THREE.Scene()
    const model = rewardModel(id)
    scene.add(model, new THREE.HemisphereLight(0xfff0ce, 0x386483, 2.8))
    if (id === '081') palm(model)
    const glint = new THREE.DirectionalLight(0xbde9ff, 2.2)
    glint.position.set(-2, 4, 3)
    scene.add(glint)
    const camera = new THREE.PerspectiveCamera(36, 1.5, 0.1, 15)
    camera.position.set(1.35, 1.44, 2.48)
    camera.lookAt(0, 0.54, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(240, 160, false)
    const render = () => renderer.render(scene, camera)
    const orbit = isRewardGalleryItem(id) ? new OrbitControls(camera, canvas) : undefined
    const resize = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = canvas
      if (!clientWidth || !clientHeight) return
      camera.aspect = clientWidth / clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(clientWidth, clientHeight, false)
      render()
    })
    if (orbit) {
      const models = new SvelteMap([[id, model]])
      const views = new SvelteMap<string, THREE.Vector3>()
      let activeId = id
      let activeModel = model
      orbit.enablePan = false
      frameGalleryItem(camera, orbit, activeId)
      orbit.update()
      orbit.addEventListener('change', render)
      resetView = () => {
        frameGalleryItem(camera, orbit, activeId)
        orbit.update()
      }
      showModel = (modelId) => {
        if (modelId === activeId) return
        let next = models.get(modelId)
        if (!next) {
          next = rewardModel(modelId)
          models.set(modelId, next)
          scene.add(next)
        }
        views.set(activeId, camera.position.clone())
        activeModel.visible = false
        activeId = modelId
        activeModel = next
        activeModel.visible = true
        frameGalleryItem(camera, orbit, activeId)
        const view = views.get(activeId)
        if (view) camera.position.copy(view)
        orbit.update()
        render()
      }
      resize.observe(canvas)
    }
    render()
    return () => {
      resize.disconnect()
      orbit?.dispose()
      disposeMeshes(scene)
      renderer.dispose()
      renderer.forceContextLoss()
    }
  })
</script>

<svelte:document onfullscreenchange={() => (fullscreen = document.fullscreenElement === viewer)} />
<svelte:window onkeydowncapture={handleFullscreenKey} />

<div class="reward-view" class:expanded={fullscreen} bind:this={viewer}>
  {#if fullscreen}<h3 aria-live="polite">{titleOf(visibleId)}</h3>{/if}
  <div
    class="preview"
    role="img"
    aria-label={id === '081' ? 'Planète bleue tenue dans une paume' : titleOf(visibleId)}
  >
    <canvas
      bind:this={canvas}
      class:rotatable={isRewardGalleryItem(id)}
      width="240"
      height="160"
      aria-hidden="true"
    ></canvas>
  </div>
  {#if resetView}
    <div class="view-actions">
      {#if canNavigate}
        <button
          class="gallery-arrow"
          type="button"
          aria-label="Objet précédent"
          onclick={() => browse(-1)}>←</button
        >
      {/if}
      <button
        type="button"
        aria-label={`Réinitialiser la vue · ${titleOf(visibleId)}`}
        onclick={resetView}
      >
        Réinitialiser la vue
      </button>
      <button
        type="button"
        aria-label={`${fullscreen ? 'Quitter le plein écran' : 'Plein écran'} · ${titleOf(visibleId)}`}
        onclick={toggleFullscreen}
      >
        {fullscreen ? 'Quitter le plein écran' : 'Plein écran'}
      </button>
      {#if canNavigate}
        <button
          class="gallery-arrow"
          type="button"
          aria-label="Objet suivant"
          onclick={() => browse(1)}>→</button
        >
      {/if}
    </div>
  {/if}
</div>

<style>
  canvas {
    display: block;
    width: min(100%, 240px);
    height: auto;
    aspect-ratio: 3 / 2;
  }
  .rotatable {
    cursor: grab;
  }
  .rotatable:active {
    cursor: grabbing;
  }
  .view-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .expanded {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 0.75rem;
    padding: 1.25rem;
    background: #10191a;
    overflow: auto;
    overscroll-behavior: contain;
  }
  .expanded h3 {
    margin: 0;
    text-align: center;
  }
  .expanded .preview {
    display: grid;
    place-items: center;
  }
  .expanded canvas {
    width: min(100%, calc((100dvh - 9rem) * 1.5));
  }
  .expanded .view-actions {
    justify-content: center;
  }
  .gallery-arrow {
    min-width: 2.75rem;
  }
  button {
    background: var(--panel);
    color: var(--gold);
    border-color: var(--border);
  }
  button:hover {
    background: #34413a;
  }
</style>
