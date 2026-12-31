import { auraPower } from './nenField'
import { NEN_PRESENTATION, isAuraAtRest, type NenTechniqueState } from '@black-whale/nen-engine'
import type * as Three from 'three'
import {
  buildInteractionMarker,
  type NenObjectExtent,
  type NenObjectInteraction,
} from './auraInteraction'
import {
  enFragmentShader,
  enVertexShader,
  fluxFragmentShader,
  fluxVertexShader,
  tenFragmentShader,
  tenVertexShader,
} from '@black-whale/scene-kit/tour/auraShaders'

import { visitorAuraGeometry, visitorAuraMaterial } from '@black-whale/scene-kit/tour/visitorAura'

type ThreeModule = typeof import('three')

export type { NenObjectInteraction } from './auraInteraction'

/** Where the walker stands and when, plus the depth buffer to read against. */
export interface NenAuraFrame {
  reserve?: number
  calm?: boolean
  ground: number
  seconds: number
  depthTexture?: Three.DepthTexture
  /**
   * Draw nothing for an aura that is merely up.
   *
   * The visitor's setting, carried on the frame rather than taken as a fourth
   * argument. It stops at the skin: En still opens its disc and Shu still wraps
   * what it was given, because those are things the visitor did and the walk
   * owes them the answer. See `Comfort.restingAura`.
   */
  hideResting?: boolean
  autopilot?: { at: readonly [number, number]; seconds: number; calm: boolean; pov: boolean }
}

export class NenSceneAura {
  readonly #root: Three.Group
  readonly #world: Three.Group
  readonly #THREE: ThreeModule
  readonly #shu = new Map<string, Three.Mesh>()
  readonly #interactions: Three.Group[] = []

  readonly #auraGeom: Three.CylinderGeometry

  readonly #ten: Three.Mesh
  readonly #ren: Three.Mesh
  readonly #autopilot: Three.Mesh<Three.CylinderGeometry, Three.ShaderMaterial>
  readonly #on: Three.Mesh
  readonly #zetsu: Three.Mesh
  readonly #flux: Three.Mesh
  readonly #en: Three.Mesh

  readonly #fluxUniforms: Record<string, Three.IUniform>
  readonly #enUniforms: Record<string, Three.IUniform>

  #seconds = 0

  constructor(THREE: ThreeModule, scene: Three.Scene) {
    this.#THREE = THREE
    this.#root = new THREE.Group()
    this.#world = new THREE.Group()

    this.#auraGeom = visitorAuraGeometry(THREE)

    // TEN
    this.#ten = new THREE.Mesh(
      this.#auraGeom,
      new THREE.ShaderMaterial({
        vertexShader: tenVertexShader,
        fragmentShader: tenFragmentShader,
        uniforms: {
          u_time: { value: 0 },
          u_colorCore: { value: new THREE.Color(NEN_PRESENTATION.ten.colours[0]) },
          u_colorEdge: { value: new THREE.Color(NEN_PRESENTATION.ten.colours[0]) },
          u_opacity: { value: 0.8 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    )
    this.#ten.position.y = -1.2

    // REN / ON: the same shaders and blending as Fighting 2D.
    this.#ren = new THREE.Mesh(this.#auraGeom, visitorAuraMaterial(THREE, 'ren'))
    this.#ren.position.y = -1.2
    const autopilotMaterial = visitorAuraMaterial(THREE, 'ren')
    autopilotMaterial.uniforms.u_colorCore.value.set(0xff7907)
    autopilotMaterial.uniforms.u_colorEdge.value.set(0xffcb24)
    autopilotMaterial.uniforms.u_renPressure.value = 0.92
    autopilotMaterial.uniforms.u_renStability.value = 0.89
    autopilotMaterial.uniforms.u_renIntent.value = 0.22
    autopilotMaterial.uniforms.u_whiteCore.value = 0.07
    this.#autopilot = new THREE.Mesh(this.#auraGeom, autopilotMaterial)
    this.#autopilot.visible = false
    this.#world.add(this.#autopilot)
    this.#on = new THREE.Mesh(this.#auraGeom, visitorAuraMaterial(THREE, 'on'))
    this.#on.position.y = -1.2

    // ZETSU (Refraction via MeshPhysicalMaterial)
    this.#zetsu = new THREE.Mesh(
      this.#auraGeom,
      new THREE.MeshPhysicalMaterial({
        transmission: 1.0,
        ior: 1.05, // subtle heat mirage
        roughness: 0.1,
        thickness: 0.5,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
      }),
    )
    this.#zetsu.position.y = -1.2

    // FLUX (Gyo, Ko, Ryu)
    this.#fluxUniforms = {
      u_time: { value: 0 },
      u_colorCore: { value: new THREE.Color(NEN_PRESENTATION.ryu.colours[0]) },
      u_nodes: { value: Array(8).fill(new THREE.Vector3()) },
      u_intensities: { value: Array(8).fill(0.0) },
      u_opacity: { value: 1.0 },
    }
    this.#flux = new THREE.Mesh(
      this.#auraGeom,
      new THREE.ShaderMaterial({
        vertexShader: fluxVertexShader,
        fragmentShader: fluxFragmentShader,
        uniforms: this.#fluxUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    )
    this.#flux.position.y = -1.2

    // EN
    this.#enUniforms = {
      tDepth: { value: null },
      // Both are overwritten from the camera every frame — see `update` — so
      // these only have to be the walk's own planes for the first one.
      u_cameraNear: { value: 0.15 },
      u_cameraFar: { value: 220.0 },
      u_color: { value: new THREE.Color(NEN_PRESENTATION.en.colours[0]) },
      u_opacity: { value: 1.0 },
    }
    this.#en = new THREE.Mesh(
      new THREE.SphereGeometry(1.0, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: enVertexShader,
        fragmentShader: enFragmentShader,
        uniforms: this.#enUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
      }),
    )

    this.#root.add(this.#ten)
    this.#root.add(this.#ren)
    this.#root.add(this.#on)
    this.#root.add(this.#zetsu)
    this.#root.add(this.#flux)
    this.#root.add(this.#en)
    scene.add(this.#root, this.#world)
  }

  syncShu(
    objects: Array<{
      id: string
      at: readonly [number, number]
      y: number
      size: readonly [number, number]
      height: number
    }>,
  ) {
    const wanted = new Set(objects.map((object) => object.id))
    for (const object of objects) {
      let shell = this.#shu.get(object.id)
      if (!shell) {
        shell = new this.#THREE.Mesh(
          new this.#THREE.BoxGeometry(1, 1, 1),
          new this.#THREE.MeshBasicMaterial({
            color: NEN_PRESENTATION.shu.colours[0],
            transparent: true,
            opacity: 0.28,
            wireframe: true,
          }),
        )
        shell.name = `nen-shu-${object.id}`
        this.#shu.set(object.id, shell)
        this.#world.add(shell)
      }
      shell.position.set(object.at[0], object.y + object.height / 2, object.at[1])
      shell.scale.set(object.size[0] * 1.04, object.height * 1.04, object.size[1] * 1.04)
      shell.userData.shuScale = [object.size[0] * 1.04, object.height * 1.04, object.size[1] * 1.04]
    }
    for (const [id, shell] of this.#shu) {
      if (wanted.has(id)) continue
      this.#world.remove(shell)
      shell.geometry.dispose()
      ;(shell.material as Three.Material).dispose()
      this.#shu.delete(id)
    }
  }

  get autopilotVisible() {
    return this.#autopilot.visible
  }

  interact(object: NenObjectExtent, kind: NenObjectInteraction) {
    const root = buildInteractionMarker(this.#THREE, {
      object,
      kind,
      startedAt: this.#seconds,
    })
    this.#interactions.push(root)
    this.#world.add(root)
  }

  update(state: NenTechniqueState, camera: Three.PerspectiveCamera, frame: NenAuraFrame) {
    const { ground, seconds, depthTexture, autopilot } = frame
    this.#seconds = seconds
    const intensity = auraPower(frame.reserve ?? 100, seconds, frame.calm ?? false)
    this.#root.position.copy(camera.position)
    this.#root.rotation.set(0, camera.rotation.y, 0)

    // Hide all by default
    this.#ten.visible = false
    this.#ren.visible = false
    this.#on.visible = false
    this.#zetsu.visible = false
    this.#flux.visible = false
    this.#en.visible = false
    this.#showAutopilot(frame, camera)

    const active = state.mode !== 'zetsu'
    if (!autopilot) this.#showMode(state, camera, { frame, intensity })

    if (active && state.en !== null) {
      this.#en.visible = true
      this.#en.position.set(0, ground + 0.025 - camera.position.y, 0) // world coords relative to root
      this.#en.scale.setScalar(state.en.radius)
      if (depthTexture) {
        this.#enUniforms.tDepth.value = depthTexture
        this.#enUniforms.u_cameraNear.value = camera.near
        this.#enUniforms.u_cameraFar.value = camera.far
      }
    }

    for (const [index, shell] of [...this.#shu.values()].entries()) {
      const shimmer = 1 + Math.sin(seconds * 4.5 + index * 1.7) * 0.018
      const scale = shell.userData.shuScale as [number, number, number] | undefined
      if (scale) shell.scale.set(scale[0] * shimmer, scale[1] * shimmer, scale[2] * shimmer)
      ;(shell.material as Three.MeshBasicMaterial).opacity =
        0.22 + Math.sin(seconds * 6 + index) * 0.055
    }

    this.#updateInteractions(seconds)
  }

  #showAutopilot({ autopilot, ground }: NenAuraFrame, camera: Three.PerspectiveCamera) {
    this.#autopilot.visible = Boolean(autopilot)
    if (autopilot) {
      const { at, seconds: age, calm, pov } = autopilot
      this.#autopilot.position.set(at[0], ground + 0.04, at[1])
      const surge = calm ? 0 : Math.exp(-age * 3.8) * Math.min(1, age * 18)
      this.#autopilot.scale.set(0.9 + surge * 0.4, 0.9 + surge * 0.15, 0.9 + surge * 0.4)
      const uniforms = this.#autopilot.material.uniforms
      uniforms.u_time.value = calm ? 0 : age
      uniforms.u_opacity.value = 0.23 + surge * 0.31
      uniforms.u_povFalloff.value = pov ? camera.projectionMatrix.elements[0] : 0
    }
  }
  #showMode(
    state: NenTechniqueState,
    camera: Three.PerspectiveCamera,
    { frame, intensity }: { frame: NenAuraFrame; intensity: number },
  ) {
    const { seconds } = frame
    const active = state.mode !== 'zetsu'
    // The resting skin, put away at the visitor's request. Only the last branch
    // below can reach it — a Ten carrying a Ko or a Ryu is a flux, and On and
    // Ken are both Ren — so this one flag is the whole of what is hidden.
    const restingHidden = frame.hideResting === true && isAuraAtRest(state)
    const isFlux = this.#hasFlux(state)
    if (!active) {
      this.#zetsu.visible = true
      // minor wobble
      const mat = this.#zetsu.material as Three.MeshPhysicalMaterial
      mat.ior = 1.02 + Math.sin(seconds * 2.0) * 0.02
    } else if (state.on) {
      this.#on.visible = true
      ;(this.#on.material as Three.ShaderMaterial).uniforms.u_time.value = seconds
      ;(this.#on.material as Three.ShaderMaterial).uniforms.u_opacity.value = intensity
    } else if (isFlux) {
      this.#updateFlux(state, camera, seconds)
    } else if (state.mode === 'ren' && !state.ken) {
      // Ren holds for as long as it is held, and it looks like Ren the whole
      // time. It used to fade into a Ten-coloured shell over thirty seconds,
      // which was the presentation deciding on its own that an aura the visitor
      // never lowered had come down — the engine's state said `ren` throughout,
      // and everybody else aboard kept seeing Ren. On is the same case, and gets
      // the same answer above: `transitionNen` is the only thing that ends
      // either of them.
      this.#ren.visible = true
      ;(this.#ren.material as Three.ShaderMaterial).uniforms.u_time.value = seconds
      ;(this.#ren.material as Three.ShaderMaterial).uniforms.u_opacity.value = intensity
    } else if (!restingHidden) {
      this.#ten.visible = true
      ;(this.#ten.material as Three.ShaderMaterial).uniforms.u_time.value = seconds
      // Ken can just be a slightly scaled Ten for now
      if (state.ken) {
        this.#ten.scale.set(1.2, 1.2, 1.2)
      } else {
        this.#ten.scale.set(1.0, 1.0, 1.0)
      }
    }
  }
  #hasFlux(state: NenTechniqueState) {
    return state.ko !== null || Object.values(state.ryu).some((v) => (v || 0) > 0)
  }
  #updateFlux(state: NenTechniqueState, camera: Three.PerspectiveCamera, seconds: number) {
    this.#flux.visible = true
    this.#fluxUniforms.u_time.value = seconds

    const rootPos = this.#root.position
    // Convert camera local offsets to world coordinates for nodes
    const headPos = rootPos
      .clone()
      .add(new this.#THREE.Vector3(0, 0.02, -0.25).applyQuaternion(camera.quaternion))
    const torsoPos = rootPos
      .clone()
      .add(new this.#THREE.Vector3(0, -0.62, -0.42).applyQuaternion(camera.quaternion))
    const handLPos = rootPos
      .clone()
      .add(new this.#THREE.Vector3(-0.27, -0.48, -0.62).applyQuaternion(camera.quaternion))
    const handRPos = rootPos
      .clone()
      .add(new this.#THREE.Vector3(0.27, -0.48, -0.62).applyQuaternion(camera.quaternion))
    const footLPos = rootPos
      .clone()
      .add(new this.#THREE.Vector3(-0.2, -1.45, -0.35).applyQuaternion(camera.quaternion))
    const footRPos = rootPos
      .clone()
      .add(new this.#THREE.Vector3(0.2, -1.45, -0.35).applyQuaternion(camera.quaternion))

    const nodes = [headPos, torsoPos, handLPos, handRPos, footLPos, footRPos, rootPos, rootPos]
    const power = (zone: 'head' | 'torso' | 'hands' | 'feet') => {
      if (state.ko) return state.ko === zone ? 5 : 0
      return state.ryu[zone] || 0
    }
    const ints = [
      power('head'),
      power('torso'),
      power('hands'),
      power('hands'),
      power('feet'),
      power('feet'),
      0,
      0,
    ]
    this.#fluxUniforms.u_nodes.value = nodes
    this.#fluxUniforms.u_intensities.value = ints
  }
  #updateInteractions(seconds: number) {
    for (let index = this.#interactions.length - 1; index >= 0; index--) {
      const effect = this.#interactions[index]
      const age = seconds - Number(effect.userData.started)
      const kind = effect.userData.kind as NenObjectInteraction
      const duration = kind === 'sense' ? 1.8 : kind === 'pressure' ? 1.25 : 0.8
      if (age >= duration) {
        this.#world.remove(effect)
        effect.traverse((part) => {
          const mesh = part as Three.Mesh
          mesh.geometry?.dispose()
          ;(mesh.material as Three.Material | undefined)?.dispose()
        })
        this.#interactions.splice(index, 1)
        continue
      }
      const progress = Math.max(0, age / duration)
      effect.rotation.y = seconds * (kind === 'pressure' ? 1.8 : 0.7)
      effect.children.forEach((part, partIndex) => {
        const mesh = part as Three.Mesh
        const phase = Number(mesh.userData.phase ?? 0)
        if (kind === 'sense') {
          const sweep = (progress + phase) % 1
          mesh.scale.setScalar((0.45 + sweep * 1.25) * Number(effect.userData.extent))
          ;(mesh.material as Three.MeshBasicMaterial).opacity = (1 - sweep) * 0.55
        } else if (mesh.userData.wave) {
          mesh.scale.setScalar((0.5 + progress * 2.8) * Number(effect.userData.extent))
          ;(mesh.material as Three.MeshBasicMaterial).opacity = (1 - progress) * 0.75
        } else {
          const impact =
            kind === 'strike'
              ? 1 + Math.sin(progress * Math.PI) * 0.3
              : 1 + Math.sin(seconds * 9 + partIndex) * 0.06
          mesh.scale.multiplyScalar(impact / Number(mesh.userData.lastImpact ?? 1))
          mesh.userData.lastImpact = impact
          ;(mesh.material as Three.MeshBasicMaterial).opacity =
            (1 - progress) * (kind === 'strike' ? 0.5 : 0.32)
        }
      })
    }
  }

  dispose(scene: Three.Scene) {
    scene.remove(this.#root, this.#world)
    // Ten, Ren, On, Zetsu and the flux reuse a single cylinder.
    const geometry = new Set<Three.BufferGeometry>()
    for (const root of [this.#root, this.#world])
      root.traverse((part) => {
        const mesh = part as Three.Mesh
        if (mesh.geometry) geometry.add(mesh.geometry)
        const material = mesh.material as Three.Material | undefined
        material?.dispose()
      })
    for (const shape of geometry) shape.dispose()
    this.#shu.clear()
    this.#interactions.length = 0
  }
}
