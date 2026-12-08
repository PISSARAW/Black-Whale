import * as THREE from 'three'
import { theShip } from '../../src/lib/tour/blueprint'
import { EMPTY_WORLD } from '../../src/lib/tour/cast/worldPieces'
import { createDeckMaterials } from '../../src/lib/tour/deckMaterials'
import { qualityProfile } from '../../src/lib/tour/quality'
import { TierView } from '../../src/lib/tour/TierView'
import { concertIntroStage } from './concertIntro'
import { concertStairStage } from './concertRun'
import { v } from './escapeCamera'

export const landingOrigin = v(109, 0, 0)

function crossSectionRooms() {
  const view = new TierView(
    THREE,
    createDeckMaterials(THREE, qualityProfile({ tier: 'low', coarse: false })),
  )
  const deck = view.build({
    ship: theShip(),
    world: EMPTY_WORLD,
    tierId: 'tier-1',
    reveal: false,
    dustScale: 0,
  })
  const selected =
    /^(?:tier-1-royal-residential-(?:approach|cross-gap|sector-room)-|tier-1-princes-(?:front-corridor-starboard|quarters-gate)$|tier-1-aft-blank-approach$|tier-1-garrison-void$)/
  for (const room of deck.rooms) {
    const visible = selected.test(room.spaceId)
    for (const part of [
      room.mesh,
      room.details,
      room.doors,
      room.fittings,
      room.patterns,
      room.panes,
      room.seams,
    ]) {
      if (part) part.visible = visible
    }
    room.edges.visible = false
    if (room.doors?.children[0]) room.doors.children[0].onBeforeRender = () => {}
  }
  if (deck.lampAir) deck.lampAir.visible = false
  return deck.root
}

function movingSection(scene: THREE.Scene) {
  const uniforms = {
    sectionAt: { value: v() },
    sectionAxis: { value: v(1, 0, 0) },
    sectionRadius: { value: 0 },
  }
  const materials = new Map<THREE.Material, THREE.Material>()
  scene.traverseVisible((node) => {
    if (
      !(node instanceof THREE.Mesh) ||
      !node.geometry.hasAttribute('aSheen') ||
      Array.isArray(node.material)
    )
      return
    const base = node.material
    let material = materials.get(base)
    if (!material) {
      material = base.clone()
      material.onBeforeCompile = (shader, renderer) => {
        base.onBeforeCompile(shader, renderer)
        Object.assign(shader.uniforms, uniforms)
        shader.vertexShader =
          'varying vec3 sectionWorld;\n' +
          shader.vertexShader.replace(
            '#include <project_vertex>',
            '#include <project_vertex>\nsectionWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;',
          )
        shader.fragmentShader =
          `
          varying vec3 sectionWorld;
          uniform vec3 sectionAt;
          uniform vec3 sectionAxis;
          uniform float sectionRadius;
        ` +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          vec3 across = sectionWorld - sectionAt;
          float along = dot(across, sectionAxis);
          float bore = length(across - along * sectionAxis);
          float limit = sectionRadius * (1.0 - smoothstep(2.0, 5.0, abs(along)));
          if (bore < limit) discard;
          float ground = smoothstep(.86, 1.07, sectionWorld.y);
          float rim = (1.0 - smoothstep(limit, limit + .115, bore)) * smoothstep(.014, .12, limit) * ground;
          outgoingLight = mix(outgoingLight, vec3(.29, .42, .51), rim * .66);
          #include <opaque_fragment>
        `,
          )
      }
      material.customProgramCacheKey = () => base.customProgramCacheKey() + '|steel-sound-section'
      materials.set(base, material)
    }
    node.material = material
  })
  return (point: THREE.Vector3, direction: THREE.Vector3, radius: number) => {
    uniforms.sectionAt.value.copy(point).addScaledVector(direction, 1.05)
    uniforms.sectionAxis.value.copy(direction)
    uniforms.sectionRadius.value = radius
  }
}

export function steelSoundDeck() {
  const hall = concertIntroStage()
  const passage = concertStairStage()
  const scene = hall.banquet.scene
  const corridor = new THREE.Group()
  corridor.position.copy(landingOrigin)
  corridor.add(...passage.route.scene.children)
  for (const child of corridor.children) {
    if (child instanceof THREE.HemisphereLight) child.intensity *= 0.56
  }
  scene.add(crossSectionRooms(), corridor)
  hall.banquet.twins.kacho.root.visible = false
  hall.banquet.twins.fugetsu.root.visible = false
  scene.background = new THREE.Color(0x111923)
  scene.fog = new THREE.FogExp2(0x141d29, 0.031)
  return { scene, hall, passage, section: movingSection(scene) }
}
