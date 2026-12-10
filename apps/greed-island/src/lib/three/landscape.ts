import * as THREE from 'three'
import type { FootSurface } from '../footsteps'
import { caveShore, lake, mapPoint, type Point } from '../geography'
import { stoneSquares } from '../placeLayout'
import { distance } from '../terrain'
import { caveRoom, hisokaWater } from '../relativeTerrain'
import { onDock } from '../portDock'
import { onRubicutaRamp } from '../rubicutaApproach'
import { visitRoomAt } from '../worldBuildings'
import { goreinuRestaurant, nickes } from '../narrativeInteriors'
import { lakeLevel, oceanLevel, terrainMesh, worldPoint } from './terrainSurface'
import { makeWoodland } from './woodland'
import { urbanPavingAt } from '../urbanLayout'

export { groundHeight, worldPoint } from './terrainSurface'

function stoneGround(point: Point) {
  return (
    onRubicutaRamp(point) ||
    urbanPavingAt(point) ||
    stoneSquares.some((square) => distance(square, point) < 4.1)
  )
}

export function footSurface(point: Point): FootSurface {
  const room = visitRoomAt(point)
  if (room === '67' || onDock(point)) return 'wood'
  if (room === nickes.entry) return 'earth'
  if (room === goreinuRestaurant.entry) return 'stone'
  if (room === '32' || room === '34' || room === '50') return 'stone'
  if (room) return 'wood'
  return stoneGround(point) ? 'stone' : 'earth'
}

function water(zone: 'ocean' | 'pool' | 'bank') {
  const ocean = zone === 'ocean'
  const outline = new THREE.Shape(
    lake.map((pixel) => {
      const point = worldPoint(mapPoint(pixel), 0)
      return new THREE.Vector2(point.x, -point.z)
    }),
  )
  const geometry = ocean ? new THREE.PlaneGeometry(950, 950) : pondGeometry(zone, outline)
  geometry.rotateX(-Math.PI / 2)
  const cutaway = worldPoint({ x: (caveShore.x + caveRoom.x) / 2, y: caveShore.y }, 0)
  const material = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      cutaway: { value: new THREE.Vector2(cutaway.x, cutaway.z) },
      reveal: { value: 0 },
      blue: { value: new THREE.Color(ocean ? '#0c5068' : '#287e7d') },
      teal: { value: new THREE.Color(ocean ? '#4e9e9c' : '#78d7ba') },
    },
    vertexShader: `
      varying vec3 world;
      void main() {
        vec4 p = modelMatrix * vec4(position, 1.0);
        world = p.xyz;
        gl_Position = projectionMatrix * viewMatrix * p;
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform vec2 cutaway;
      uniform float reveal;
      uniform vec3 blue;
      uniform vec3 teal;
      varying vec3 world;
      void main() {
        vec2 opening = abs(world.xz - cutaway);
        if (reveal > 0.5 && opening.x < 10.1 && opening.y < 3.8) discard;
        float a = sin(world.x * 1.45 + world.z * 1.05 - time * 1.7);
        float b = sin(world.z * 1.9 - world.x * 0.58 + time * 1.19);
        float c = sin(world.x * 0.15 + world.z * 0.22 + time * 0.65);
        float sparkle = smoothstep(2.42, 2.86, a + b + c);
        float viewAngle = abs(normalize(cameraPosition - world).y);
        vec3 color = mix(blue, teal, clamp(0.20 + 0.065 * (a + b + c) + 0.46 * pow(1.0 - viewAngle, 4.0), 0.0, 1.0));
        color = mix(color, vec3(0.77, 0.94, 0.88), sparkle * 0.43);
        color = mix(color, vec3(0.45, 0.65, 0.67), smoothstep(47.0, 170.0, distance(cameraPosition, world)));
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new THREE.Mesh(geometry, material)
  if (zone === 'bank') {
    mesh.position.copy(worldPoint(hisokaWater.center, hisokaWater.level + 0.04))
    mesh.scale.set(hisokaWater.width, 1, hisokaWater.depth)
  } else mesh.position.y = ocean ? oceanLevel : lakeLevel
  return mesh
}

function pondGeometry(zone: 'pool' | 'bank', outline: THREE.Shape) {
  return zone === 'bank' ? new THREE.CircleGeometry(1, 48) : new THREE.ShapeGeometry(outline)
}

function sky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      horizon: { value: new THREE.Color('#bfd6c3') },
      zenith: { value: new THREE.Color('#4f929c') },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 horizon;
      uniform vec3 zenith;
      varying vec3 direction;
      void main() {
        vec3 ray = normalize(direction);
        float height = smoothstep(-0.02, 0.84, ray.y);
        float sun = pow(max(dot(ray, normalize(vec3(-0.66, 0.47, -0.59))), 0.0), 25.0);
        gl_FragColor = vec4(mix(horizon, zenith, height) + vec3(0.42, 0.28, 0.13) * sun, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  return new THREE.Mesh(new THREE.SphereGeometry(650, 24, 16), material)
}

export function makeLandscape(scene: THREE.Scene) {
  const ocean = water('ocean')
  const lagoon = water('pool')
  const bank = water('bank')
  const shore = worldPoint(caveShore, 0)
  scene.fog = new THREE.FogExp2('#b5cdc1', 0.0058)
  scene.add(sky(), terrainMesh(), ocean, lagoon, bank, ...makeWoodland())
  const sun = new THREE.DirectionalLight('#ffe3b5', 2.25)
  sun.position.set(-38, 63, -32)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {
    left: -44,
    right: 44,
    top: 44,
    bottom: -44,
    near: 0.5,
    far: 145,
  })
  sun.shadow.normalBias = 0.045
  scene.add(sun, sun.target, new THREE.HemisphereLight('#e2f1e4', '#676348', 1.75))

  return (time: number, focus: THREE.Vector3) => {
    ocean.material.uniforms.time.value = time
    ocean.material.uniforms.reveal.value = Number(
      focus.x > shore.x &&
        focus.x < shore.x + 17 &&
        Math.abs(focus.z - shore.z) < 3 &&
        focus.y < 0.24,
    )
    lagoon.material.uniforms.time.value = time
    bank.material.uniforms.time.value = time
    if (sun.target.position.distanceToSquared(focus) < 14 ** 2) return
    sun.target.position.copy(focus)
    sun.position.copy(focus).add(new THREE.Vector3(-38, 63, -32))
    sun.shadow.needsUpdate = true
  }
}
