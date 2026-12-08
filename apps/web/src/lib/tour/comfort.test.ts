import { get } from 'svelte/store'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  EXPOSURE_RANGE,
  FOV_RANGE,
  HEAD_BOB_RANGE,
  NIGHT_LIGHT_RANGE,
  SENSITIVITY_RANGE,
  SNAP_ANGLE_RANGE,
  WALK_PACE_RANGE,
  comfortDefaults,
  comfort,
  readComfort,
  reducedMotion,
  resetComfort,
  setComfort,
  watchReducedMotion,
} from './comfort'

afterEach(() => vi.unstubAllGlobals())

describe('comfortDefaults', () => {
  it('starts the walk wide and continuous by default', () => {
    const lively = comfortDefaults(false)
    expect(lively.snapTurn).toBe(false)
    expect(lively.jumpOnly).toBe(false)
  })

  it('starts calm when the system asks for reduced motion', () => {
    const calm = comfortDefaults(true)
    expect(calm.snapTurn).toBe(true)
    expect(calm.jumpOnly).toBe(true)
    expect(calm.fov).toBeLessThan(comfortDefaults(false).fov)
    expect(calm.sensitivity).toBeLessThan(comfortDefaults(false).sensitivity)
  })

  it('hands back a copy, so one caller cannot edit the preset', () => {
    const first = comfortDefaults(false)
    first.fov = 99
    expect(comfortDefaults(false).fov).not.toBe(99)
  })
})

describe('readComfort', () => {
  it('falls back to the defaults with nothing stored', () => {
    expect(readComfort(null, false)).toEqual(comfortDefaults(false))
  })

  it('falls back to the defaults on nonsense', () => {
    expect(readComfort('{not json', false)).toEqual(comfortDefaults(false))
    expect(readComfort('null', false)).toEqual(comfortDefaults(false))
    expect(readComfort('"a string"', false)).toEqual(comfortDefaults(false))
  })

  it('keeps what was stored', () => {
    const stored = readComfort(JSON.stringify({ fov: 80, snapTurn: true }), false)
    expect(stored.fov).toBe(80)
    expect(stored.snapTurn).toBe(true)
  })

  it('lets the system preference override an older lively setting', () => {
    const stored = readComfort(
      JSON.stringify({
        fov: FOV_RANGE[1],
        sensitivity: SENSITIVITY_RANGE[1],
        snapTurn: false,
        jumpOnly: false,
        headBob: HEAD_BOB_RANGE[1],
        walkPace: WALK_PACE_RANGE[1],
      }),
      true,
    )
    const calm = comfortDefaults(true)
    expect(stored.snapTurn).toBe(true)
    expect(stored.jumpOnly).toBe(true)
    expect(stored.headBob).toBe(0)
    expect(stored.fov).toBeLessThanOrEqual(calm.fov)
    expect(stored.sensitivity).toBeLessThanOrEqual(calm.sensitivity)
    expect(stored.walkPace).toBeLessThanOrEqual(calm.walkPace)
  })

  it('fills in a field the stored entry does not carry', () => {
    const stored = readComfort(JSON.stringify({ fov: 80 }), false)
    expect(stored.jumpOnly).toBe(comfortDefaults(false).jumpOnly)
  })

  it('clamps a value an older entry could hold out of range', () => {
    const stored = readComfort(JSON.stringify({ fov: 0, sensitivity: 999, snapAngle: -20 }), false)
    expect(stored.fov).toBe(FOV_RANGE[0])
    expect(stored.sensitivity).toBe(SENSITIVITY_RANGE[1])
    expect(stored.snapAngle).toBe(SNAP_ANGLE_RANGE[0])
  })

  it('ignores a field of the wrong type rather than handing it to the camera', () => {
    const stored = readComfort(JSON.stringify({ fov: 'wide', snapTurn: 'yes' }), false)
    expect(stored.fov).toBe(comfortDefaults(false).fov)
    expect(stored.snapTurn).toBe(false)
  })

  /**
   * The light the visitor carries, which is the only setting whose interesting
   * value is zero: a visitor who wants the ship exactly as lit as the ship is has
   * asked for nothing, and nothing must not be read as "unset".
   */
  it('keeps the light put out, rather than treating off as unset', () => {
    const stored = readComfort(JSON.stringify({ nightLight: 0 }), false)
    expect(stored.nightLight).toBe(0)
    expect(comfortDefaults(false).nightLight).toBeGreaterThan(0)
  })

  it('clamps the light to a reach and never to a torch', () => {
    expect(readComfort(JSON.stringify({ nightLight: 900 }), false).nightLight).toBe(
      NIGHT_LIGHT_RANGE[1],
    )
    expect(readComfort(JSON.stringify({ nightLight: -4 }), false).nightLight).toBe(
      NIGHT_LIGHT_RANGE[0],
    )
    expect(readComfort(JSON.stringify({ nightLight: 'bright' }), false).nightLight).toBe(
      comfortDefaults(false).nightLight,
    )
  })

  it('leaves the light alone for a visitor who asked for less movement', () => {
    // Reduced motion is a request about movement. A darker ship is not implied by
    // it, and a dark stairwell is no easier to read for jumping into it.
    expect(comfortDefaults(true).nightLight).toBe(comfortDefaults(false).nightLight)
  })

  /**
   * The head's rise and fall, which is the second setting whose interesting
   * value is zero — and the one `prefers-reduced-motion` is literally about.
   */
  it('keeps the head held still, rather than treating none of it as unset', () => {
    expect(readComfort(JSON.stringify({ headBob: 0 }), false).headBob).toBe(0)
    expect(comfortDefaults(false).headBob).toBeGreaterThan(0)
    expect(comfortDefaults(true).headBob).toBe(0)
  })

  it('clamps the head and the pace to what a body does', () => {
    expect(readComfort(JSON.stringify({ headBob: 40 }), false).headBob).toBe(HEAD_BOB_RANGE[1])
    expect(readComfort(JSON.stringify({ walkPace: 0 }), false).walkPace).toBe(WALK_PACE_RANGE[0])
    expect(readComfort(JSON.stringify({ walkPace: 99 }), false).walkPace).toBe(WALK_PACE_RANGE[1])
    // A pace of zero is not a preference, it is being unable to leave the room.
    expect(WALK_PACE_RANGE[0]).toBeGreaterThan(0)
  })

  it('never lets a stored setting stop the visitor walking at all', () => {
    for (const raw of ['{"walkPace":null}', '{"walkPace":"slow"}', '{"walkPace":-3}']) {
      expect(readComfort(raw, false).walkPace).toBeGreaterThan(0)
    }
  })

  /**
   * The aperture, which is the one setting about the screen rather than about
   * the ship — and which therefore must start at the picture as it is tuned.
   */
  it('starts at the exposure the walk is tuned at, in both presets', () => {
    expect(comfortDefaults(false).exposure).toBe(1)
    expect(comfortDefaults(true).exposure).toBe(1)
  })

  /**
   * The hour behind the two windows: the projection's, unless the visitor says
   * otherwise. A default of anything else would be the walk refusing the clock
   * it already reads.
   */
  it('starts at the hour the projection gives, in both presets', () => {
    expect(comfortDefaults(false).shipHour).toBe('canon')
    expect(comfortDefaults(true).shipHour).toBe('canon')
  })

  it('refuses an hour that is not one of the five', () => {
    expect(readComfort(JSON.stringify({ shipHour: 'noon' }), false).shipHour).toBe('noon')
    expect(readComfort(JSON.stringify({ shipHour: 'teatime' }), false).shipHour).toBe('canon')
    expect(readComfort(JSON.stringify({ shipHour: 3 }), false).shipHour).toBe('canon')
  })

  /**
   * The visitor's own Ten is shown until they say otherwise — including to a
   * visitor who asked for less movement, whose request is answered by the
   * refraction pass being zeroed and not by the aura being taken away.
   */
  it('starts with the resting aura shown, in both presets', () => {
    expect(comfortDefaults(false).restingAura).toBe(true)
    expect(comfortDefaults(true).restingAura).toBe(true)
  })

  it('reads a stored resting aura back and ignores a stored non-flag', () => {
    expect(readComfort(JSON.stringify({ restingAura: false }), false).restingAura).toBe(false)
    expect(readComfort(JSON.stringify({ restingAura: 'no' }), false).restingAura).toBe(true)
  })

  it('keeps the exposure inside what the filmic curve can still hold', () => {
    expect(readComfort(JSON.stringify({ exposure: 0 }), false).exposure).toBe(EXPOSURE_RANGE[0])
    expect(readComfort(JSON.stringify({ exposure: 40 }), false).exposure).toBe(EXPOSURE_RANGE[1])
    // Never to nothing: an exposure of zero is a black screen, which is not a
    // comfort setting, it is the walk being broken by its own panel.
    expect(EXPOSURE_RANGE[0]).toBeGreaterThan(0)
  })
})

function stubComfortBrowser(
  initial: string | null = JSON.stringify({ fov: 84, headBob: 0.6, jumpOnly: false }),
) {
  let saved: string | null = initial
  let listener = () => {}
  const query = {
    matches: false,
    addEventListener: (_type: string, next: () => void) => (listener = next),
    removeEventListener: vi.fn(),
  }
  vi.stubGlobal('window', { matchMedia: () => query })
  vi.stubGlobal('localStorage', {
    getItem: () => saved,
    setItem: (_key: string, value: string) => (saved = value),
    removeItem: () => (saved = null),
  })
  return {
    saved: () => saved,
    setReduced(matches: boolean) {
      query.matches = matches
      listener()
    },
  }
}

describe('the live system preference', () => {
  it('keeps the requested movement after changing only the night-light under the ceiling', () => {
    const browser = stubComfortBrowser()
    const stop = watchReducedMotion()
    expect(get(comfort)).toMatchObject({ fov: 84, headBob: 0.6, jumpOnly: false })

    browser.setReduced(true)
    setComfort({ nightLight: 4 })
    expect(get(comfort)).toMatchObject({ fov: 62, headBob: 0, jumpOnly: true, nightLight: 4 })
    expect(JSON.parse(browser.saved()!)).toMatchObject({
      fov: 84,
      headBob: 0.6,
      jumpOnly: false,
      nightLight: 4,
    })

    stop()
    const stopAfterReload = watchReducedMotion()
    expect(get(comfort)).toMatchObject({ fov: 62, headBob: 0, jumpOnly: true, nightLight: 4 })
    browser.setReduced(false)
    expect(get(comfort)).toMatchObject({ fov: 84, headBob: 0.6, jumpOnly: false, nightLight: 4 })
    stopAfterReload()
  })

  it('updates the store and reapplies the ceiling when matchMedia changes', () => {
    let listener = () => {}
    const query = {
      matches: false,
      addEventListener: (_type: string, next: () => void) => (listener = next),
      removeEventListener: vi.fn(),
    }
    vi.stubGlobal('window', { matchMedia: () => query })
    vi.stubGlobal('localStorage', {
      getItem: () => JSON.stringify({ snapTurn: false, headBob: HEAD_BOB_RANGE[1] }),
    })

    const stop = watchReducedMotion()
    expect(get(reducedMotion)).toBe(false)
    expect(get(comfort).headBob).toBe(HEAD_BOB_RANGE[1])

    query.matches = true
    listener()
    expect(get(reducedMotion)).toBe(true)
    expect(get(comfort).snapTurn).toBe(true)
    expect(get(comfort).headBob).toBe(0)
    stop()
  })

  it('keeps explicit changes made under the ceiling for when it is lifted', () => {
    const browser = stubComfortBrowser(null)
    const stop = watchReducedMotion()
    browser.setReduced(true)

    setComfort({ snapTurn: false, jumpOnly: false, headBob: HEAD_BOB_RANGE[1] })

    expect(get(comfort)).toMatchObject({ snapTurn: true, jumpOnly: true, headBob: 0 })
    browser.setReduced(false)
    expect(get(comfort)).toMatchObject({
      snapTurn: false,
      jumpOnly: false,
      headBob: HEAD_BOB_RANGE[1],
    })
    stop()
  })

  it('keeps legacy calm choices and uses system defaults for missing fields', () => {
    const calm = { fov: 62, headBob: 0, jumpOnly: true }
    const browser = stubComfortBrowser(JSON.stringify(calm))
    const stop = watchReducedMotion()

    browser.setReduced(true)
    setComfort({ nightLight: 4 })
    expect(JSON.parse(browser.saved()!)).toEqual({ ...calm, nightLight: 4 })
    browser.setReduced(false)
    expect(get(comfort)).toEqual({ ...comfortDefaults(false), ...calm, nightLight: 4 })
    stop()
  })

  it('retains system defaults for untouched settings after a reset', () => {
    const browser = stubComfortBrowser()
    const stop = watchReducedMotion()
    browser.setReduced(true)
    resetComfort()

    expect(browser.saved()).toBeNull()
    expect(get(comfort)).toEqual(comfortDefaults(true))
    setComfort({ nightLight: 4 })
    expect(JSON.parse(browser.saved()!)).toEqual({ nightLight: 4 })
    browser.setReduced(false)
    expect(get(comfort)).toEqual({ ...comfortDefaults(false), nightLight: 4 })
    stop()
  })
})
