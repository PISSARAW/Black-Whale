import type { CanonScene } from '$lib/server/co-presence'

// Short descriptions for a change of viewpoint within a single catalogue event.
// The normal chapter text remains accessible from the scene panel.
export function stopAction(scene: CanonScene) {
  const participants = scene.charactersInvolved ?? []
  if (scene.event === "Benjamin's soldiers take their pre-martial-law posts") {
    if (participants.includes('coventoba')) return 'Coventoba stays in room 1003'
    if (participants.includes('yushohi'))
      return 'Yushohi and Chiyamasi take up positions outside room 1009'
    return undefined
  }
  if (
    scene.event === 'Rice warns Luzurus that martial law is imminent' &&
    participants.includes('bharate')
  )
    return 'Bharate alerts Rice outside room 1007'
  if (scene.event === 'Promotion of the Book') return 'Tyson promotes her Book'
  if (scene.event === 'Guard dispatched') return 'Luzurus sends a guard to learn Nen'
  return scene.event
}
