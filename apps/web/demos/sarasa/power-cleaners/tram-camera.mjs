import {
  cableShot,
  clamp,
  duration,
  fall,
  finale,
  hands,
  inside,
  lerp,
  pow1,
  reveal,
  smooth,
} from './tram-insert.mjs'
import { camera, v } from './tram-rig.mjs'

function view(t, start, { end, position, nextPosition, target, nextTarget, fov }) {
  const p = smooth(t, start, end)
  camera.position.copy(v(...position).lerp(v(...nextPosition), p))
  camera.lookAt(v(...target).lerp(v(...nextTarget), p))
  camera.fov = fov
  camera.updateProjectionMatrix()
}

export function cameraAt(t) {
  const openingEnd = reveal + 2.7
  if (t < openingEnd) {
    const roll = clamp(t / (reveal - 0.8))
    const climb = smooth(t, reveal - 2.4, openingEnd)
    camera.position.set(
      lerp(-10.6 + 9.4 * roll, -5.7, climb),
      lerp(0.46, 8.4, climb),
      lerp(2.65, 14.5, climb),
    )
    camera.lookAt(lerp(-8.7 + 8.3 * roll, 1.7, climb), lerp(0.49, -0.18, climb), 0.8)
    camera.fov = lerp(51, 43, climb)
    camera.updateProjectionMatrix()
  } else if (t < inside + 0.2) {
    view(t, openingEnd, {
      end: inside,
      position: [-6.35, 2.55, 4.2],
      nextPosition: [-1.6, 1.82, 3.05],
      target: [-1.62, 1.48, 0.53],
      nextTarget: [-0.92, 1.33, 0.65],
      fov: 43,
    })
  } else if (t < cableShot + 0.08) {
    view(t, inside, {
      end: cableShot,
      position: [-0.24, 1.43, 2.77],
      nextPosition: [-0.47, 1.25, 2.34],
      target: [-1.28, 1.39, 0.55],
      nextTarget: [-0.96, 1.18, 0.64],
      fov: 49,
    })
  } else if (t < fall) {
    view(t, cableShot, {
      end: fall,
      position: [4.1, 0.43, 2.72],
      nextPosition: [6.24, 0.86, 3.0],
      target: [7.46, 1.01, 0.95],
      nextTarget: [7.46, 1.07, 0.89],
      fov: 51,
    })
  } else if (t < pow1 - 0.68) {
    view(t, fall, {
      end: pow1 - 0.68,
      position: [5.02, 1.26, 4.62],
      nextPosition: [3.15, -2.72, 4.47],
      target: [4.57, 0.7, 0.86],
      nextTarget: [4.38, -0.72, 0.54],
      fov: 49,
    })
    camera.rotateZ(-0.49 * Math.sin(Math.PI * smooth(t, fall, pow1 - 0.68)))
  } else if (t < pow1 + 0.48) {
    view(t, pow1 - 0.68, {
      end: pow1 + 0.48,
      position: [6.53, 0.57, 2.42],
      nextPosition: [6.79, 0.64, 2.13],
      target: [7.24, 0.72, 1.12],
      nextTarget: [7.24, 0.72, 1.12],
      fov: 33,
    })
  } else if (t < hands - 1.5) {
    view(t, pow1 + 0.48, {
      end: hands - 1.5,
      position: [3.18, 2.42, 10.2],
      nextPosition: [1.29, 1.14, 6.67],
      target: [2.4, 0.01, 0.63],
      nextTarget: [1.55, 0.65, 0.75],
      fov: 53,
    })
  } else if (t < hands + 2.55) {
    view(t, hands - 1.5, {
      end: hands + 1.2,
      position: [0.08, -2.25, 2.33],
      nextPosition: [0.78, -1.71, 2.55],
      target: [0.56, 1.18, 0.74],
      nextTarget: [0.55, 0.91, 0.75],
      fov: 48,
    })
  } else if (t < finale) {
    view(t, hands + 2.55, {
      end: finale,
      position: [1.59, 0.63, 4.35],
      nextPosition: [6.07, 2.7, 5.75],
      target: [2.65, 0.85, 0.8],
      nextTarget: [7.08, 0.84, 0.82],
      fov: 49,
    })
  } else if (t < finale + 4.8) {
    view(t, finale, {
      end: finale + 4.8,
      position: [3.65, 0.17, 4.76],
      nextPosition: [3.55, -0.29, 3.36],
      target: [2.83, 0.98, 1.17],
      nextTarget: [2.75, 0.82, 1.38],
      fov: 36,
    })
  } else {
    view(t, finale + 4.8, {
      end: duration,
      position: [-5.7, 8.4, 14.5],
      nextPosition: [-2.75, 10.4, 17.9],
      target: [1.7, -0.18, 0.8],
      nextTarget: [2.06, 0.71, 0.8],
      fov: 43,
    })
  }
}
