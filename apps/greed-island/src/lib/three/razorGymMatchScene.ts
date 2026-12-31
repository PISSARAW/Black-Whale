import * as THREE from 'three'
import { castId } from '@black-whale/island-kit/cast/catalogue'
import { makeDevil } from '../cast/hatsu/soufrabiPreviews'
import type { CourtActor } from '../cards/razorGymMatch'
import type { RazorSession } from '../cards/razorWorldSession'
import type { WardrobeEdition } from '../expeditionWardrobe'
import { castPedestrianLook } from './castPedestrianLook'
import { disposeMeshes } from '@black-whale/island-kit/three/disposeMeshes'
import { razorGymParts } from './razorGym'
import { makeRazorCourtCamera } from './razorCourtCamera'
import { attachRazorControls } from './razorCourtControls'
import { fieldPedestrian } from './tourPedestrian'

const castNames: Record<string, string> = {
  Gon: 'Gon Freecss',
  Killua: 'Kirua Zoldyck (Killua)',
  Biscuit: 'Biscuit Krueger (Bisky)',
  Hisoka: 'Hisoka Morow',
  Tsezguerra: 'Tsezguerra (Tsezugera)',
}

function courtPlayer(
  actor: CourtActor,
  index: number,
  { root, wardrobe }: { root: THREE.Group; wardrobe: WardrobeEdition },
) {
  const number = /^Diable nº (\d+)$/.exec(actor.name)
  const person = number
    ? undefined
    : fieldPedestrian(
        0xffffff,
        index,
        castPedestrianLook(actor.name, castId(castNames[actor.name] ?? actor.name)),
      )
  const figure = person?.root ?? makeDevil(root, Number(number?.[1]), wardrobe === 1)
  person?.setWardrobe?.(wardrobe)
  figure.name = `razor-player:${actor.name}`
  root.add(figure)
  let stride = 0
  let yaw = actor.side === 'challengers' ? Math.PI : 0
  figure.position.set(actor.x, 0.093, actor.z)
  return (pose: CourtActor, time: number, dt: number) => {
    const dx = pose.x - figure.position.x,
      dz = pose.z - figure.position.z
    const moved = Math.hypot(dx, dz)
    const walking = moved > 0.001 && moved < 0.85
    if (walking) {
      yaw = Math.atan2(dx, dz)
      stride += moved
    } else if (!moved && dt) {
      const facing = actor.side === 'challengers' ? Math.PI : 0
      yaw += Math.atan2(Math.sin(facing - yaw), Math.cos(facing - yaw)) * (1 - Math.exp(-7 * dt))
    }
    const idleBounce = () => {
      const bounce = person
        ? 0
        : (walking ? 0.035 : 0.008) * Math.sin(time * (walking ? 16 : 4) + index)
      return bounce
    }
    const bounce = idleBounce()
    figure.position.set(pose.x, 0.093 + bounce, pose.z)
    figure.rotation.y = yaw
    person?.animate(
      { yaw, stride, speed: dt && walking ? moved / dt : 0, alert: !pose.outside },
      time,
    )
  }
}

function circle(radius: number, colour: number) {
  const marker = new THREE.Mesh(
    new THREE.RingGeometry(radius - 0.045, radius, 32),
    new THREE.MeshBasicMaterial({ color: colour, side: THREE.DoubleSide }),
  )
  marker.rotation.x = -Math.PI / 2
  return marker
}

export function makeWorldRazor(
  scene: THREE.Scene,
  canvas: HTMLCanvasElement,
  avatar: THREE.Object3D,
) {
  let active: ReturnType<typeof stage> | undefined
  let refreshShadows = false

  function stage(gym: THREE.Object3D, session: RazorSession, wardrobe: WardrobeEdition) {
    const root = new THREE.Group()
    root.name = 'razor-match'
    scene.add(root)
    const origin = gym.getWorldPosition(new THREE.Vector3())
    root.position.copy(origin)
    const lens = makeRazorCourtCamera(canvas, origin, session)
    const controls = attachRazorControls(canvas, session, lens.aim)

    const cutaway = [
      avatar,
      scene.getObjectByName('Escalier du belvédère'), // Its lower steps intersect the eastern edge of the court.
      ...razorGymParts.cutaway.map((name) => gym.getObjectByName(name)),
    ].flatMap((part) => (part ? [{ part, visible: part.visible }] : []))
    for (const { part } of cutaway) part.visible = false
    const players = new Map(
      session.play
        .view()
        .actors.map((actor, index) => [actor.name, courtPlayer(actor, index, { root, wardrobe })]),
    )
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.155, 16, 10),
      new THREE.MeshStandardMaterial({ color: 0xffb866, emissive: 0x6a2c0d, roughness: 0.55 }),
    )
    const selection = circle(0.32, 0xffedb5),
      aimed = circle(0.25, 0xffd26d)
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.15, 20),
      new THREE.MeshBasicMaterial({ color: 0x382016, transparent: true, opacity: 0.55 }),
    )
    shadow.rotation.x = -Math.PI / 2
    root.add(ball, shadow, selection, aimed)

    let time = 0
    return {
      camera: lens.camera,
      frame(now: number) {
        controls.track()
        const { view, dt } = session.step(now)
        lens.update()
        time += dt
        for (const actor of view.actors) {
          players.get(actor.name)?.(actor, time, dt)
          if (actor.name === view.selected) selection.position.set(actor.x, 0.099, actor.z)
        }
        ball.position.set(view.ball.x, view.ball.y + 0.08, view.ball.z)
        const nen =
          view.chargeKind === 'jajanken' || view.phase === 'jajanken' || view.phase === 'bungie'
        ball.material.emissiveIntensity = nen ? 2.4 : 0.7
        shadow.position.set(view.ball.x, 0.092, view.ball.z)
        aimed.visible = Boolean(view.aim)
        if (view.aim) aimed.position.set(view.aim.x, 0.1, view.aim.z)
      },
      dispose() {
        controls.dispose()
        for (const { part, visible } of cutaway) part.visible = visible
        scene.remove(root)
        disposeMeshes(root)
      },
    }
  }

  return {
    start(session: RazorSession, wardrobe: WardrobeEdition) {
      const gym = scene.getObjectByName(razorGymParts.root)
      if (!gym || active) return false
      active = stage(gym, session, wardrobe)
      refreshShadows = true
      return true
    },
    stop() {
      if (!active) return
      active.dispose()
      active = undefined
      refreshShadows = true
    },
    frame(renderer: THREE.WebGLRenderer, now: number, draw: boolean) {
      if (draw && refreshShadows) {
        renderer.shadowMap.needsUpdate = true
        refreshShadows = false
      }
      if (!active) return false
      if (draw) {
        active.frame(now)
        renderer.render(scene, active.camera)
      }
      return true
    },
  }
}
