import * as THREE from 'three'
import type { FootSurface } from '../footsteps'
import {
  caveShore,
  groundPoint,
  lake,
  mapPoint,
  type Point,
} from '@black-whale/island-kit/geography'
import { stoneSquares } from '@black-whale/island-kit/placeLayout'
import { distance } from '../terrain'
import { caveRoom, hisokaWater } from '@black-whale/island-kit/relativeTerrain'
import { onDock } from '../portDock'
import { onRubicutaRamp } from '../rubicutaApproach'
import { visitRoomAt } from '../worldBuildings'
import { goreinuRestaurant, nickes } from '@black-whale/island-kit/narrativeInteriors'
import { lakeLevel, oceanLevel, terrainMesh, worldPoint } from './terrainSurface'
import { makeWoodland } from './woodland'
import { urbanPavingAt } from '../urbanLayout'
import { islandWeather } from '../islandWeather'
import { islandShelter } from '../islandShelter'
import { makeIslandSky } from './islandSky'
import { makeIslandPrecipitation } from './islandPrecipitation'
import { outerGroundAt } from '../outerCityWorld'
import { addOuterCityLinks } from './outerCityLinks'

export { groundHeight, worldPoint } from './terrainSurface'

function stoneGround(point: Point) {
  return (
    onRubicutaRamp(point) ||
    Boolean(outerGroundAt(point)) ||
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
  const geometry = ocean ? new THREE.PlaneGeometry(2800, 1700) : pondGeometry(zone, outline)
  geometry.rotateX(-Math.PI / 2)
  const cutaway = worldPoint({ x: (caveShore.x + caveRoom.x) / 2, y: caveShore.y }, 0)
  const material = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      exposure: { value: 1 },
      haze: { value: new THREE.Color('#b5cdc1') },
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
      uniform float exposure;
      uniform vec3 haze;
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
        color = mix(color * exposure, haze, smoothstep(47.0, 170.0, distance(cameraPosition, world)));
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

export function makeLandscape(scene: THREE.Scene) {
  const ocean = water('ocean')
  const lagoon = water('pool')
  const bank = water('bank')
  const shore = worldPoint(caveShore, 0)
  const sky = makeIslandSky(scene)
  const precipitation = makeIslandPrecipitation(scene)
  const terrain = terrainMesh()
  const waters = [ocean, lagoon, bank]
  scene.add(terrain, ...waters, ...makeWoodland())
  addOuterCityLinks(scene)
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
  const fill = new THREE.HemisphereLight('#e2f1e4', '#676348', 1.75)
  const sunColor = new THREE.Color('#ffe3b5')
  const sunset = new THREE.Color('#ffb07a')
  const moonlight = new THREE.Color('#a5bfff')
  const offset = new THREE.Vector3()
  const shadowOffset = new THREE.Vector3()
  scene.add(sun, sun.target, fill)

  return (time: number, focus: THREE.Vector3) => {
    const weather = islandWeather(Date.now())
    const { angle, daylight, overcast, twilight } = weather
    const haze = sky(time, focus, weather)
    const sheltered = islandShelter(groundPoint(focus.x, focus.z))
    precipitation(time, focus, sheltered ? { ...weather, rain: 0, snow: 0 } : weather)
    const exposure = 0.12 + daylight * (0.93 - 0.38 * overcast)
    terrain.material.color.setScalar(1 - weather.rain * 0.19)
    terrain.material.roughness = 0.96 - weather.rain * 0.15
    for (const surface of waters) {
      surface.material.uniforms.time.value = time
      surface.material.uniforms.exposure.value = exposure
      surface.material.uniforms.haze.value.copy(haze)
    }
    ocean.material.uniforms.reveal.value = Number(
      focus.x > shore.x &&
        focus.x < shore.x + 17 &&
        Math.abs(focus.z - shore.z) < 3 &&
        focus.y < 0.24,
    )
    fill.intensity = (sheltered ? 1.23 : 0.68) + daylight * (sheltered ? 0.46 : 0.86)
    sun.intensity = 0.28 + daylight * (1.95 - overcast * 1.36)
    sun.color
      .copy(moonlight)
      .lerp(sunColor, daylight)
      .lerp(sunset, twilight * daylight)
    offset.set(-Math.cos(angle) * 47, 23 + Math.abs(Math.sin(angle)) * 42, -31)
    if (
      shadowOffset.distanceToSquared(offset) < 14 &&
      sun.target.position.distanceToSquared(focus) < 14 ** 2
    )
      return
    shadowOffset.copy(offset)
    sun.target.position.copy(focus)
    sun.position.copy(focus).add(offset)
    sun.shadow.needsUpdate = true
  }
}
