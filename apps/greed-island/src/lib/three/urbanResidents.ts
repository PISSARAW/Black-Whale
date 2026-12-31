import * as THREE from 'three'
import {
  aiai,
  aspect,
  bunzen,
  dorias,
  lakeOverlook,
  limeiro,
  port,
  rockyArea,
  rubicuta,
  shiso,
  soufrabi,
  type Point,
} from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance, walkable } from '../terrain'
import { banditResidentRoutes } from '../banditTraffic'
import { commonHouse } from '@black-whale/island-kit/civicInteriors'
import { bunzenResidentRoutes } from '../bunzenTraffic'
import { limeiroResidentRoutes } from '../limeiroTraffic'
import { lakeResidentRoutes } from '../lakeTraffic'
import { portResidentRoutes } from '../portTraffic'
import { rockyCampGround, rockyCampRoutes } from '../rockyCamp'
import { rubicutaResidentRoutes } from '../rubicutaTraffic'
import { shisoResidentRoutes } from '../shisoTraffic'
import { aiaiResidentRoutes } from '../aiaiTraffic'
import { doriasResidentRoutes } from '../doriasTraffic'
import { soufrabiResidentRoutes } from '../soufrabiTraffic'
import { streetWalker } from '../streetWalk'
import { easeHeading, streetPerson, residentStride } from './streetPerson'
import { aiaiArcadeLooks, aiaiFlowerSquareLooks, aiaiResidentLooks } from './aiaiPedestrianLooks'
import { banditResidentLooks } from './banditPedestrianLooks'
import { bunzenResidentLooks } from './bunzenPedestrianLooks'
import {
  doriasBoulevardLooks,
  doriasPavilionLooks,
  doriasResidentLooks,
} from './doriasPedestrianLooks'
import { lakeResidentLooks } from './lakePedestrianLooks'
import { limeiroResidentLooks } from './limeiroPedestrianLooks'
import { portQuayLooks, portResidentLooks } from './portPedestrianLooks'
import { rockyCampResidentLooks } from './rockyCampPedestrianLooks'
import { rubicutaResidentLooks, rubicutaTerraceLooks } from './rubicutaPedestrianLooks'
import { shisoResidentLooks } from './shisoPedestrianLooks'
import { soufrabiMarketLooks, soufrabiResidentLooks } from './soufrabiPedestrianLooks'
import { fieldPedestrian, type PedestrianLook } from './tourPedestrian'
import { urbanWards, type UrbanWard } from '../urbanPlans'
import { worldPoint } from './terrainSurface'

type Walk = { from: Point; to: Point; length: number }
const residentNames: Partial<Record<string, string>> = {
  Aiai: 'Passant d’Aiai',
  'Port de sortie': 'Passant du port de sortie',
  'Village des faux bandits': 'Habitant du village des faux bandits',
  'Abris coniques': 'Campeur des abris coniques',
  'Petit lac': 'Passant du petit lac',
}
const wardLooks: Partial<Record<string, { name: string; looks: readonly PedestrianLook[] }>> = {
  '13': { name: 'Passant du quartier des terrasses', looks: rubicutaTerraceLooks },
  '19': { name: 'Passant du quartier des quais', looks: portQuayLooks },
  '21-0': { name: 'Passant du boulevard du casino', looks: doriasBoulevardLooks },
  '21-1': { name: 'Passant du quartier des pavillons', looks: doriasPavilionLooks },
  '22': { name: 'Passant du quartier de la criée', looks: soufrabiMarketLooks },
  '23-0': { name: 'Passant du quartier des arcades', looks: aiaiArcadeLooks },
  '23-1': { name: 'Passant de la place des fleurs', looks: aiaiFlowerSquareLooks },
}

function walks(ward: UrbanWard): Walk[] {
  if (!ward.expansion && ['12', '18', '20', '24'].includes(ward.town)) return []
  return [-0.93, 0.93].flatMap((side) =>
    [0, 1].flatMap((axis) =>
      [-1, 1].flatMap((direction) => {
        const length = axis === 0 ? ward.width - 1.9 : ward.depth - 1.9
        const at = (t: number) =>
          axis === 0
            ? offset(ward.point, direction * t, side)
            : offset(ward.point, side, direction * t)
        const steps = Math.ceil(length * 3)
        if (
          !Array.from({ length: steps + 1 }, (_, step) =>
            walkable(at(0.8 + ((length - 0.8) * step) / steps), false),
          ).every(Boolean)
        )
          return []
        return [{ from: at(0.8), to: at(length), length: length - 0.8 }]
      }),
    ),
  )
}

function wardResident(ward: UrbanWard, wardIndex: number, index: number) {
  const color = ward.plan.roofs[(index + wardIndex) % ward.plan.roofs.length]
  const appearance = wardLooks[ward.id] ?? wardLooks[ward.town]
  if (appearance) {
    const actor = fieldPedestrian(color, wardIndex + index, appearance.looks[index])
    actor.root.name = `${appearance.name} ${index + 1}`
    return {
      root: actor.root,
      animate(pace: { progress: number; speed: number }, time: number, gap: number) {
        actor.animate({ stride: pace.progress, speed: pace.speed, yaw: 0, alert: false }, time, gap)
      },
    }
  }
  const actor = streetPerson(color, wardIndex + index)
  return {
    root: actor.root,
    animate({ progress, speed }: { progress: number; speed: number }) {
      residentStride(actor, (7.4 * progress) / 0.86, { speed })
    },
  }
}

export function makeUrbanResidents(scene: THREE.Scene, healed: () => boolean) {
  const residents = urbanWards.flatMap((ward, wardIndex) =>
    walks(ward)
      .filter((_, index) => index % 2 === wardIndex % 2)
      .slice(0, 2)
      .map((walk, index) => {
        const actor = wardResident(ward, wardIndex, index)
        scene.add(actor.root)
        const yaw = Math.atan2(walk.to.x - walk.from.x, (walk.to.y - walk.from.y) / aspect)
        return { actor, walk, yaw, phase: wardIndex * 1.37 + index * 2.85, jogger: index === 1 }
      }),
  )
  const neighborhoods = [
    {
      center: soufrabi,
      town: 'Soufrabi',
      routes: soufrabiResidentRoutes(),
      colors: ['#4d6f7a', '#a16f4d', '#67755d', '#a15948'],
      looks: soufrabiResidentLooks,
    },
    {
      center: dorias,
      town: 'Dorias',
      routes: doriasResidentRoutes(),
      colors: ['#694653', '#46536a', '#87694f', '#566253'],
      looks: doriasResidentLooks,
    },
    {
      center: aiai,
      town: 'Aiai',
      routes: aiaiResidentRoutes(),
      colors: ['#935e69', '#69715a', '#7b668f', '#9d795f'],
      looks: aiaiResidentLooks,
    },
    {
      center: rubicuta,
      town: 'Rubicuta',
      routes: rubicutaResidentRoutes(),
      colors: ['#506157', '#84694a', '#596778', '#985d4c'],
      looks: rubicutaResidentLooks,
    },
    {
      center: shiso,
      town: 'Shiso',
      routes: shisoResidentRoutes(),
      colors: ['#8e6550', '#656c82', '#647543'],
      looks: shisoResidentLooks,
    },
    {
      center: bunzen,
      town: 'Bunzen',
      routes: bunzenResidentRoutes(),
      colors: ['#6b6757', '#815747', '#4c6267'],
      looks: bunzenResidentLooks,
    },
    {
      center: limeiro,
      town: 'Limeiro',
      routes: limeiroResidentRoutes(),
      colors: ['#866353', '#5b6961', '#6b5c6e', '#977758'],
      looks: limeiroResidentLooks,
    },
    {
      center: port,
      town: 'Port de sortie',
      routes: portResidentRoutes(),
      colors: ['#586c75', '#955c43', '#656c54', '#837055'],
      looks: portResidentLooks,
    },
    {
      center: commonHouse.center,
      town: 'Village des faux bandits',
      routes: banditResidentRoutes(),
      colors: ['#6c7774', '#676355', '#736a73'],
      looks: banditResidentLooks,
      pace: () => (healed() ? 1 : 0.58),
    },
    {
      center: rockyArea,
      town: 'Abris coniques',
      routes: rockyCampRoutes(),
      colors: ['#87724f', '#7f5a43', '#5a6c76'],
      looks: rockyCampResidentLooks,
      stand: rockyCampGround,
    },
    {
      center: lakeOverlook,
      town: 'Petit lac',
      routes: lakeResidentRoutes(),
      colors: ['#77866e', '#91724f', '#637689'],
      looks: lakeResidentLooks,
    },
  ].flatMap(({ center, town, routes, colors, pace, stand, looks }) =>
    routes.map((route, index) => {
      const actor = fieldPedestrian(colors[index], index, looks?.[index])
      actor.root.name = (residentNames[town] ?? `Passant de ${town}`) + ' ' + (index + 1)
      scene.add(actor.root)
      return { actor, center, pace, walk: streetWalker(route, index, { stand }) }
    }),
  )
  let lastTime = 0

  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - lastTime)
    lastTime = time
    for (const { actor, center, pace, walk } of neighborhoods) {
      actor.root.visible = distance(center, focus) < 54
      if (!actor.root.visible) continue
      const speed = pace?.() ?? 1
      const { point, pose } = walk(focus, elapsed * speed)
      actor.root.position.copy(worldPoint(point))
      actor.root.rotation.y = easeHeading(actor.root.rotation.y, pose.yaw, elapsed)
      actor.animate({ ...pose, speed: pose.speed * speed }, time, distance(focus, point))
    }
    for (const { actor, walk, yaw, phase, jogger } of residents) {
      const { root } = actor
      root.visible = Math.hypot(walk.from.x - focus.x, (walk.from.y - focus.y) / aspect) < 70
      if (!root.visible) continue
      const clock = time + phase
      const jog = jogger ? (1 + Math.cos(clock * 0.52)) * 0.5 : 0
      const progress = jogger ? 1.45 * clock + 1.11 * Math.sin(clock * 0.52) : 0.86 * clock
      const lap = progress / walk.length
      const t = 1 - Math.abs(1 - (lap % 2))
      const here = {
        x: THREE.MathUtils.lerp(walk.from.x, walk.to.x, t),
        y: THREE.MathUtils.lerp(walk.from.y, walk.to.y, t),
      }
      root.position.copy(worldPoint(here))
      root.rotation.y = yaw + (lap % 2 > 1 ? Math.PI : 0)
      actor.animate({ progress, speed: 0.86 + jog * 1.16 }, time, distance(focus, here))
    }
  }
}
