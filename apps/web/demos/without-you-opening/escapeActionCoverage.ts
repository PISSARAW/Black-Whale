import * as THREE from 'three'
import { ease, face } from './cast'
import { concertStairFrame, concertStairStage, poseConcertStair } from './concertRun'
import { frame, v, type Coverage } from './escapeCamera'
import { escapeAtSeaStage, sailAtNight } from './escapeAtSea'
import { claspHands } from './escapeReturnStaging'
import { keeneyMemoryStage, poseKeeneyMemory } from './keeneyMemory'
import { launchBayStage, positionCast } from './launchBay'

export function corridorCoverage(detail: 'grip' | 'stairs'): Coverage {
  const { route, runners } = concertStairStage()
  return (t, camera) => {
    const play = Math.min(22.5, Math.max(0, t - 20))
    poseConcertStair(play, { route, runners })
    const { kacho, fugetsu } = runners
    const between = kacho.root.position.clone().lerp(fugetsu.root.position, 0.52)
    if (detail === 'grip') {
      const p = kacho.rig.arms[0]!.getWorldPosition(v()).lerp(
        fugetsu.rig.arms[1]!.getWorldPosition(v()),
        0.49,
      )
      const takes = ease(21.3, 22.04, t)
      const lifts = ease(22.08, 22.42, t)
      const releases = ease(23.73, 24.44, t)
      const point = p.add(v(0, -0.32 + 0.029 * lifts - 0.036 * releases, 0.1))
      claspHands(
        { who: kacho, hand: 0 },
        { who: fugetsu, hand: 1 },
        {
          center: point,
          squeeze: 0.18 + 0.65 * takes - 0.67 * releases,
          separation: 0.11 * (1 - takes) + 0.12 * releases,
        },
      )
      frame(camera, {
        at: point.clone().add(v(0.72, 0.25 + 0.035 * releases, -0.66)),
        look: point,
        fov: 35 + 3 * releases,
      })
    } else if (t < 31) {
      concertStairFrame(play, camera, runners)
    } else {
      frame(camera, {
        at: between.clone().add(v(-0.73, 0.45, 1.24)),
        look: between.clone().add(v(0.21, 0.42, -0.45)),
        fov: 64,
      })
    }
    return route.scene
  }
}

export function gateCoverage(): Coverage {
  const { bay, cast } = launchBayStage()
  return (t, camera) => {
    const local = t - 40
    bay.gate.pose(local)
    positionCast(local, cast)
    const move = ease(44.5, 49, t)
    frame(camera, {
      at: [-7.43 + 1.35 * move, 0.63 + 0.13 * move, 0.76],
      look: [-8.23 + 1.38 * move, 0.92, 0.12 - 0.3 * move],
      fov: 58,
    })
    return bay.scene
  }
}

export function watchCoverage(renderer: THREE.WebGLRenderer): Coverage {
  const stage = keeneyMemoryStage(renderer)
  return (time, camera) => {
    const t = 12.05 + 2.1 * ease(66, 75, time) + 0.34 * Math.sin(time * 0.23)
    poseKeeneyMemory(t, stage, () => undefined)
    if (time >= 105 && time < 108) {
      const eyes = stage.who.head.getWorldPosition(v()).add(v(0, -0.054, 0))
      face(stage.who, { t: time, details: { brow: 0.46, frown: 0.18, gazeY: -0.01 } })
      frame(camera, { at: eyes.clone().add(v(0.11, 0.04, -1.02)), look: eyes, fov: 32 })
    } else {
      const origin = stage.watch.root.localToWorld(v(-0.095, 0, 0))
      frame(camera, {
        at: origin.clone().add(v(-0.25, 0.18, 0.24)),
        look: origin.clone().add(v(0.01, -0.015, 0)),
        fov: 35,
      })
    }
    return stage.scene
  }
}

export function seaCoverage(): Coverage {
  const sea = escapeAtSeaStage()
  return (t, camera) => {
    const local = Math.max(0, t - 116.5)
    sailAtNight(local, camera, sea)
    const near = t < 132
    const hull = sea.boat.position
    if (near)
      frame(camera, {
        at: hull.clone().add(v(-3.9, 1.41, 11.9)),
        look: hull.clone().add(v(0, 0.71, -4.8)),
        fov: 50,
      })
    else
      frame(camera, {
        at: hull.clone().add(v(-6.1, 2.3, 15.9)),
        look: hull.clone().add(v(0, 0.25, 0)),
        fov: 46,
      })
    sea.skyDome.position.copy(camera.position)
    return sea.scene
  }
}

export function keeneyCoverage(): Coverage {
  const { bay, cast } = launchBayStage()
  const { keeney, kacho, fugetsu } = cast
  positionCast(18, cast)
  kacho.root.visible = fugetsu.root.visible = false
  bay.gate.pose(18)
  return (t, camera) => {
    keeney.update(43.4 + t * 0.6)
    const absence = ease(110.3, 111.38, t)
    keeney.head.rotation.x += 0.18 + 0.29 * absence
    const at = keeney.root.position.clone()
    const look = at.clone().add(v(0.2, 1.16 - 0.31 * absence, -0.41))
    frame(camera, {
      at: at.add(v(-2.65 - 0.35 * absence, 1.43, 1.58 - 0.32 * absence)),
      look,
      fov: 53,
    })
    return bay.scene
  }
}
