import type { Scene, PerspectiveCamera } from 'three'
import { createDialogueAudio } from './dialogueAudio'
import type { Caption } from './chatter'
import type { Encounter } from './encounters'
import { lines } from './conversationLines'
import { children } from './players'
import type { ChildId } from './roaming'

export function tourSpeech(
  scene: Scene,
  canvas: HTMLCanvasElement,
  status: (voices: boolean, ambient: boolean, music: boolean) => void,
) {
  const audio = createDialogueAudio(scene, status)
  let player: ChildId | undefined,
    talking = false
  let locale: 'fr' | 'en' = 'fr'
  let active: { id: ChildId; fr: string; en: string } | null = null
  function speak(value: typeof active) {
    active = value
    audio.say(value && { id: value.id, text: value[locale], language: locale })
  }
  function language(next: 'fr' | 'en') {
    if (locale === next) return
    locale = next
    if (active && (talking || audio.busy())) speak(active)
    else speak(null)
  }
  function embody(id: string) {
    player = children.find((c) => c[0] === id)?.[0]
  }
  function caption(line: Caption | null) {
    const id = line?.speaker === 'you' ? player : line?.speaker
    speak(line && id ? { id, fr: line.lines.fr[line.index], en: line.lines.en[line.index] } : null)
  }
  function encounter(value: Encounter) {
    if (value?.talking) reply(value.id, 0)
    else if (talking) speak(null)
    talking = !!value?.talking
  }
  function reply(id: ChildId, index: number) {
    speak({ id, fr: lines[id][index], en: lines[id][index + 3] })
  }
  const section = canvas.parentElement!
  function unlock(event: Event) {
    if (
      event.target instanceof Element &&
      event.target.closest('[data-voices],[data-ambience],[data-music]')
    )
      return
    void audio.unlock()
  }
  section.addEventListener('pointerdown', unlock)
  section.addEventListener('keydown', unlock)
  function dispose() {
    section.removeEventListener('pointerdown', unlock)
    section.removeEventListener('keydown', unlock)
    audio.dispose()
  }
  function toggle() {
    audio.toggle()
    canvas.focus({ preventScroll: true })
  }
  return {
    language,
    busy: audio.busy,
    surroundings: audio.surroundings,
    reset: audio.reset,
    music: (on: boolean) => {
      audio.musicOn(on)
      canvas.focus({ preventScroll: true })
    },
    ambience: (on: boolean) => {
      audio.ambience(on)
      canvas.focus({ preventScroll: true })
    },
    caption,
    encounter,
    reply,
    embody,
    toggle,
    animate: (camera: PerspectiveCamera, place: string) =>
      audio.animate(camera, place, player ?? ''),
    dispose,
  }
}
