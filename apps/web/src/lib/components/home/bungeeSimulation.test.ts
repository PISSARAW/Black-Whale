import { describe, expect, it } from 'vitest'
import { BUNGEE_STEP, WATER_CURRENT, createBungeeSimulation } from './bungeeSimulation'

type Simulation = ReturnType<typeof createBungeeSimulation>

function advance(simulation: Simulation, seconds: number) {
  for (let tick = 0; tick < Math.round(seconds / BUNGEE_STEP); tick++) simulation.step()
}

describe('Bungee Gum launch bay', () => {
  it('changes the actual course, yaw and wake in the direction of the selected buoy', () => {
    const baseline = createBungeeSimulation()
    const port = createBungeeSimulation()
    const starboard = createBungeeSimulation()
    for (const simulation of [baseline, port, starboard]) {
      simulation.attach()
      advance(simulation, 0.5)
    }
    const originalFoam = port.wake[0]!
    const originalPosition = { ...originalFoam }
    port.pull('port')
    starboard.pull('starboard')
    for (const simulation of [baseline, port, starboard]) advance(simulation, 3.5)

    expect(port.boat.z).toBeLessThan(baseline.boat.z - 2)
    expect(starboard.boat.z).toBeGreaterThan(baseline.boat.z + 2)
    expect(port.boat.yaw).toBeLessThan(-0.5)
    expect(starboard.boat.yaw).toBeGreaterThan(0.5)
    expect(port.wake.at(-1)!.z).toBeLessThan(-1)
    expect(starboard.wake.at(-1)!.z).toBeGreaterThan(1)
    expect(port.wake[0]).toBe(originalFoam)
    expect(port.wake[0]).toEqual(originalPosition)
  })

  it('releases the tether without resetting the boat or its already deposited wake', () => {
    const simulation = createBungeeSimulation()
    simulation.attach()
    simulation.pull('port')
    advance(simulation, 3)
    const previousWake = simulation.wake[0]
    const course = { ...simulation.boat }
    simulation.release()
    expect(simulation.hooked).toBe(false)
    expect(simulation.side).toBeNull()
    expect(simulation.boat).toEqual(course)
    advance(simulation, 0.25)
    expect(simulation.boat.z).toBeLessThan(course.z)
    expect(simulation.wake[0]).toBe(previousWake)
    advance(simulation, 30)
    expect(simulation.wake).not.toContain(previousWake)
    expect(simulation.boat.vx).toBeCloseTo(WATER_CURRENT.x)
    expect(simulation.boat.vz).toBeCloseTo(WATER_CURRENT.z)
  })

  it('requires an attached bow and rejects an anchor beyond emitted range', () => {
    const simulation = createBungeeSimulation()
    simulation.pull('port')
    expect(simulation.side).toBeNull()
    simulation.attach()
    advance(simulation, 8)
    expect(simulation.inRange('port')).toBe(false)
    simulation.pull('port')
    expect(simulation.side).toBeNull()
  })
})
