import { direct } from './motion'
import { stage as stagePanel, panels, type Frame } from './panels'
import { additionsByRef } from './montageTour'
import { insertShot } from './panels'
import { memoryScene } from './memories'
import * as T from 'three'
import { views } from './sets'
export function frameScene({
  n,
  ref,
  cam,
  world,
  scene,
  picker,
  portrait,
  sun,
  sky,
  fill,
}: {
  n: number
  ref: string
  cam: T.PerspectiveCamera
  world: T.Group
  scene: T.Scene
  picker: HTMLSelectElement
  portrait: HTMLButtonElement
  sun: T.DirectionalLight
  sky: T.HemisphereLight
  fill: T.DirectionalLight
}) {
  let current: Frame
  let flash: ReturnType<typeof memoryScene> | undefined
  let animate: ((u: number) => void) | undefined
  const [label, , eye, at, fov] = views[n]
  const extraShot = additionsByRef.get(ref)
  if (extraShot) {
    const [, , , spec, motion = ''] = extraShot
    if (['book', 'street', 'mic'].includes(spec)) {
      flash = memoryScene(spec)
      const shot: Frame = {
        eye: new T.Vector3(),
        at: new T.Vector3(),
        near: 0.025,
        ratio: 16 / 9,
        fov: 32,
        roll: 0,
      }
      current = shot
      animate = (u) => {
        flash!.update(u)
        const camera = flash!.cam
        shot.eye.copy(camera.position)
        shot.at
          .copy(camera.getWorldDirection(new T.Vector3()))
          .multiplyScalar(spec === 'book' ? 0.62 : 2)
          .add(shot.eye)
        shot.fov = camera.fov
        cam.up.copy(camera.up)
      }
    } else {
      const insert = insertShot(world, ref, spec, motion, eye, at, fov, scene)
      current = insert.shot
      animate = insert.animate
    }
  } else current = stagePanel(world, ref, eye, at, fov, scene)
  if (!flash && extraShot?.[3] !== 'epilogue') animate = direct(world, ref, current, animate)
  animate?.(0.5)
  picker.hidden = portrait.hidden = true
  world.name = ref + ' · ' + label
  cam.name = ref
  world.userData.repere = ref
  world.userData.format = current.ratio
  sun.castShadow = panels.get(ref)?.[0] === 'V'
  if (extraShot?.[3] === 'epilogue') {
    sky.intensity = 0.48
    sky.color.setHex(0x887695)
    sun.position.set(-4, 6, -3)
    sun.color.setHex(0xffac69)
    sun.intensity = 2.1
    fill.intensity = 0.22
  } else if (!sun.castShadow) {
    fill.intensity = 1.38
    sky.intensity = Math.max(1.38, sky.intensity)
  }

  return { current, flash, animate }
}
