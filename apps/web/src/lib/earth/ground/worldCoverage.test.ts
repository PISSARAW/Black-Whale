import { expect, it } from 'vitest'
import { Scene, PerspectiveCamera, Fog, type WebGLRenderer } from 'three'
import { catalogue } from '../catalogue.server'
import { bundle } from '../journey/bundle.server'
import { explorable } from '../exploration.server'
import { layers } from '../nature/landscape'
import { region, sample } from '../nature/region'
import { located } from '../urban/cache'
import { patch } from './approachTerrain'
import { environment } from './environment'
import { localWeather } from './daylight'
import { builder } from './originals'
import { prepareSite } from './shared'
import type { Eye } from './render'

const source = catalogue(null, true),
  atlas = explorable(source, bundle(source, null))
const world = layers(atlas, 192)
region(atlas).layers = world
it('samples all visible destinations from the same globe and resets on chapter changes', () => {
  for (const pin of atlas.pins) {
    const city = located(atlas, pin)
    const geo = patch(city.anchor!, world, 8)
    const center = sample(world, ...pin.at)
    const p = geo.getAttribute('position')
    expect(p.getZ(40), pin.id).toBeCloseTo(center.height * (1 - center.water))
    expect(geo.getAttribute('tint').getX(40), pin.id).toBeCloseTo(center.r)
    expect(p.array.every(Number.isFinite), pin.id).toBe(true)
    geo.dispose()
  }
  expect(region(catalogue(39, true)).layers).toBeUndefined()
})
it('keeps a shared clock and weather front when moving between sites', () => {
  // At the equator and the reference meridian, six hours after noon is sunset.
  const equator = { ...atlas, centre: 0 }
  const city = located(equator, { ...atlas.pins[0]!, at: [0.5, 0.5] })
  const other = located(equator, { ...atlas.pins[1]!, at: city.anchor!.at })
  const controls = { auto: true, night: false, rain: false }
  const a = localWeather(city, { dt: 45, seconds: 0 }, controls)
  const b = localWeather(other, { dt: 0, seconds: 0 }, controls)
  expect(a).toEqual(b)
  expect(a.darkness).toBeCloseTo(0.5)
})
// The hull paints its textures with the browser Canvas API. The three ship
// entrances run in tests/hunter-earth.spec.ts with a real WebGL context.
const sites = atlas.pins.filter((pin) => !['he-115', 'he-116', 'he-117'].includes(pin.id))
it.each(sites.map((pin) => [pin.id, pin] as const))(
  'sets up and releases the local environment at %s',
  async (id, pin) => {
    const scene = new Scene()
    const city = located(atlas, pin),
      seed = city.s.seed
    const build = (await prepareSite(seed)) ?? builder(seed)
    expect(build, id).toBeDefined()
    const model = build!(scene, seed, true)
    const [x, z, yaw] = model.at
    const camera = new PerspectiveCamera()
    scene.fog = new Fog(0xffffff, 1, 100)
    const base = scene.children.length
    const site = environment(scene, city, { model })
    const eye: Eye = {
      x,
      z,
      yaw,
      height: 1.65 + (model.floor?.({ x, z }) ?? 0),
      walked: 0,
      roll: 0,
      pitch: 0,
      rain: true,
      night: true,
      seconds: 11,
      level: 100,
    }
    try {
      if (!model.nav) model.frame?.(camera, eye)
      site.frame({} as WebGLRenderer, eye)
      expect(scene.children.length).toBeGreaterThan(base)
    } finally {
      site.dispose()
      expect(scene.children.length).toBe(base)
      model.dispose()
    }
  },
  120000,
)

it('retains the same geographic samples across two overlapping local frames', () => {
  const pin = atlas.pins[0]!,
    a = located(atlas, pin).anchor!
  const step = 0.065 * 0.25 * (0.14 + 0.86 * 0.25 * 0.25)
  const b = { ...a, at: [a.at[0] + step, a.at[1]] as const }
  const left = patch({ ...a, id: 'he-047', island: false }, world, 8)
  const right = patch({ ...b, id: 'he-048', island: false }, world, 8)
  expect(left.getAttribute('position').getZ(41)).toBeCloseTo(
    right.getAttribute('position').getZ(40),
  )
  expect(left.getAttribute('tint').getY(41)).toBeCloseTo(right.getAttribute('tint').getY(40))
  left.dispose()
  right.dispose()
})
