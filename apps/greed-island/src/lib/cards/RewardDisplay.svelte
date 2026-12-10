<script lang="ts">
  import { onMount } from 'svelte'
  import * as THREE from 'three'
  import { makeCardModel } from '../three/cardModels'
  import { disposeMeshes } from '../three/disposeMeshes'
  import { oval } from '../three/materialGeometry'
  import { materialForm } from './effects/stage'
  import { titleOf } from './catalogue'

  let { id }: { id: string } = $props()
  let canvas: HTMLCanvasElement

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

  onMount(() => {
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    } catch {
      return
    }
    const scene = new THREE.Scene()
    const model = makeCardModel({
      key: -1,
      id,
      form: materialForm(id),
      name: titleOf(id),
      size: 1,
      point: { x: 0, y: 0 },
    })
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
    renderer.render(scene, camera)
    return () => {
      disposeMeshes(scene)
      renderer.dispose()
      renderer.forceContextLoss()
    }
  })
</script>

<div role="img" aria-label={id === '081' ? 'Planète bleue tenue dans une paume' : titleOf(id)}>
  <canvas bind:this={canvas} width="240" height="160" aria-hidden="true"></canvas>
</div>

<style>
  canvas {
    display: block;
    width: min(100%, 240px);
    height: auto;
  }
</style>
