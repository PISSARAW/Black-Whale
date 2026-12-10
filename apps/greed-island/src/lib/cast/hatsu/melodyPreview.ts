import * as T from 'three'
import { resumeSharedContext, sharedAudioContext } from '$lib/audio/context'
import { createMelodyVoices } from '../../../../../web/src/lib/fighting/audio/melody'
import { createFightMix } from '../../../../../web/src/lib/fighting/audio/mixer'
import { fightWorldX } from '../../../../../web/src/lib/fighting/fightCoordinates'
import type { FightState } from '../../../../../web/src/lib/fighting/types'
import type { HumanFigure } from '$lib/tour/humanFigure'
import { paint, ring } from './effectParts'

function fluteAudio(initial: FightState) {
  if (!navigator.userActivation?.isActive) return
  const context = sharedAudioContext()
  if (!context) return
  resumeSharedContext()
  const mix = createFightMix(context, initial.environment.stageId)
  const voices = createMelodyVoices(mix)
  let state = initial
  const syncVisibility = () => voices.update(state, !document.hidden)
  document.addEventListener('visibilitychange', syncVisibility)
  return {
    update(next: FightState) {
      state = next
      syncVisibility()
    },
    dispose() {
      document.removeEventListener('visibilitychange', syncVisibility)
      voices.stop()
      mix.dispose()
    },
  }
}

function springFlowers(stage: T.Scene) {
  const shape = new T.Shape()
  for (let point = 0; point <= 40; point++) {
    const angle = (point / 40) * Math.PI * 2
    const radius = 0.045 + 0.014 * Math.cos(angle * 5)
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (point === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  const flowers = new T.InstancedMesh(
    new T.ShapeGeometry(shape),
    new T.MeshBasicMaterial({ color: 0xffecd4, side: T.DoubleSide }),
    21,
  )
  const bloom = new T.Object3D()
  for (let i = 0; i < flowers.count; i++) {
    const angle = i * 2.4
    const radius = 0.25 + 0.12 * Math.sqrt(i)
    bloom.position.set(Math.cos(angle) * radius, 0.09 + (i % 3) * 0.055, Math.sin(angle) * radius)
    bloom.rotation.set(-0.88, 0.2 * (i % 3), angle)
    bloom.updateMatrix()
    flowers.setMatrixAt(i, bloom.matrix)
    flowers.setColorAt(i, new T.Color([0xffc5d4, 0xffe6a3, 0xf3eeff][i % 3]))
  }
  flowers.name = 'melody-spring-flowers'
  flowers.visible = false
  stage.add(flowers)
  return flowers
}

export function createMelodyPreview(stage: T.Scene, initial: FightState, reduced: boolean) {
  const audio = fluteAudio(initial)
  const wave = ring(stage, 0.53, paint(0x9ee8bf, 0.29))
  wave.visible = false
  const flowers = springFlowers(stage)
  const mouth = new T.Vector3()
  function showMeadow(state: FightState, playing: number, listener?: HumanFigure) {
    flowers.position.x = fightWorldX(state.opponent.x)
    flowers.scale.setScalar(reduced ? 1 : Math.min(1, playing / 18))
    listener?.animate(playing / 60, 'idle')
  }
  return {
    sync(state: FightState, figures: { melody?: HumanFigure; listener?: HumanFigure }) {
      const music = state.player.melodyPerformance
      audio?.update(state)
      wave.visible = music?.startupFrames === 0
      flowers.visible = wave.visible && state.opponent.hatsuEffects.entrancedFrames > 0
      if (!wave.visible || !music) return
      const face = figures.melody?.root.getObjectByName('face-mouth')
      face?.getWorldPosition(mouth)
      const beat = reduced ? 0.5 : (music.playingFrames % 48) / 48
      wave.position.copy(mouth)
      wave.rotation.y = Math.PI / 4
      wave.scale.setScalar(0.45 + beat * 0.92)
      wave.material.opacity = 0.18 * (1 - beat)
      if (flowers.visible) showMeadow(state, music.playingFrames, figures.listener)
    },
    dispose() {
      audio?.dispose()
      wave.removeFromParent()
      wave.material.dispose()
      wave.geometry.dispose()
      flowers.removeFromParent()
      flowers.dispose()
      flowers.material.dispose()
      flowers.geometry.dispose()
    },
  }
}
