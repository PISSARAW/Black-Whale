import { vi } from 'vitest'
import * as clocks from '../positionTimes'

// Exercise the five-minute inference rule with a controlled classroom clock.
// The real 09:00–09:45 windows do not establish that the guards stayed put.
export function shortLesson() {
  const original = clocks.positionTimes
  const sequence = ['369.3', '369.5', '369.4', '369.6', '370.0', '370.1', '370.2']
  return vi.spyOn(clocks, 'positionTimes').mockImplementation((scene) => {
    const time = original(scene)
    const index = sequence.indexOf(scene.id)
    if (!time || index < 0) return time
    const second = 32400 + index * 30
    return { ...time, reference: { ...time.reference, lo: second, hi: second } }
  })
}
