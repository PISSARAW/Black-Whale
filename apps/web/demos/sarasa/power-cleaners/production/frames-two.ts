import * as T from 'three'
import { brass, cable, group, tube } from '../models/geometry'
import { gantry } from '../models/sets'
import { gauntlets, shield, winch } from '../models/machines'
import {
  amber,
  beam,
  cab,
  circularTank,
  couplingStation,
  flightRing,
  instance,
  rescueTwin,
  rust,
  salvageKit,
  scrapVortex,
  slitBridge,
  wheelHall,
} from './workshop'
import { type DirectionData } from './frames'
import {
  deck,
  grip,
  hero,
  industrialBackdrop,
  ringEffect,
  shot,
  spark,
  world,
} from './frame-dressing'

export const framesTwo: DirectionData[] = [
  shot('P2-01', 'Green à la porte de la grue', {
    mood: 'sun',
    at: [0.98, 1.69, 2.85],
    target: [-0.13, 1.37, 0.13],
    fov: 39,
    build: (s) => {
      industrialBackdrop(s, 'sun', { at: [0, -3, -5], size: 0.88 })
      const cockpit = cab()
      cockpit.getObjectByName('porte-ouvrante')!.rotation.y = -1.24
      instance(s, cockpit, { at: [0, 0, -0.33], scale: 1, angle: 0.18 })
      hero(s, 'green', {
        suit: false,
        at: [-0.17, -0.03, 0.2],
        style: 'work',
        direction: 0.23,
        extra: {
          'shoulder-left': [-1.42, 0, 0.51],
          head: [-0.14, 0.13, -0.09],
        },
      })
    },
  }),
  shot('P2-02', 'Green casqué au levier', {
    mood: 'room',
    at: [1.08, 1.49, 2.27],
    target: [-0.07, 1.24, 0.12],
    fov: 41,
    build: (s) => {
      industrialBackdrop(s, 'dusk', { at: [0, -2, -8], size: 0.84 })
      const controls = instance(s, cab(), { at: [0.02, 0, -0.4], scale: 1, angle: 0.09 })
      const operator = hero(s, 'green', {
        suit: true,
        at: [-0.33, -0.18, -0.21],
        style: 'ride',
        direction: 0.4,
        extra: {
          'shoulder-right': [-1.27, 0, -0.16],
          head: [0.025, 0.17, -0.04],
        },
      })
      grip(operator, 'right', { at: world(controls.getObjectByName('poignee-levier')!) })
    },
  }),
  shot('P2-03', 'Cinq Cleaners chargent', {
    mood: 'amber',
    at: [0.13, 0.37, 4.49],
    target: [0.06, 1.06, -0.34],
    fov: 46,
    build: (s) => {
      instance(s, gantry(), { at: [0, -2.78, -1.55], scale: 1, angle: Math.PI / 2 })
      industrialBackdrop(s, 'dusk', { at: [0, -3, -7], size: 0.85 })
      const lineup = [
        ['orange', -1.96, -0.39],
        ['pink', -0.99, -0.75],
        ['green', 0.06, 0.4],
        ['purple', 1.18, -0.53],
        ['yellow', 2.2, -0.91],
      ] as const
      lineup.forEach(([id, x, z], i) => {
        const h = hero(s, id, {
          suit: true,
          at: [x, 0.04 + (i % 2) * 0.1, z],
          style: 'run',
          direction: 0.11 * (2 - i),
        })
        h.rotateX(0.2 + i * 0.025)
      })
      spark(s, [0, 0.1, -1.09], { color: amber, seed: 5, amount: 131, scale: 1.13 })
    },
  }),
  shot('P2-04', 'Cuve et cyclone de ferraille', {
    mood: 'night',
    at: [8.7, 14.2, 10.64],
    target: [0.02, 3.48, 0],
    fov: 46,
    build: (s) => {
      instance(s, circularTank(), {})
      instance(s, scrapVortex(), { at: [0.44, -0.58, 0.14], scale: 0.94, angle: 0.04 })
      const bridge = instance(s, gantry(), { at: [-5.19, 0.68, -2.13], scale: 0.77, angle: -0.39 })
      bridge.rotation.z = 0.02
      hero(s, 'orange', {
        suit: true,
        at: [-5.46, 2.92, -0.94],
        style: 'run',
        direction: 0.51,
      }).scale.setScalar(0.71)
      const ripple = ringEffect(s, [0.32, -0.36, 0.15], {
        radius: 5.05,
        color: 0xb7d6df,
        type: 'water',
        angle: [Math.PI / 2, 0, 0],
      })
      ripple.scale.set(1, 1, 0.28)
    },
  }),
  shot('P2-05', 'Couplage Orange et Purple', {
    mood: 'amber',
    at: [0.04, 1.76, 3.77],
    target: [0, 1.61, 0],
    fov: 38,
    build: (s) => {
      instance(s, couplingStation(), {})
      const hands = instance(s, gauntlets(), { at: [0, 2.15, 0.16], scale: 2.85 })
      hands.rotation.z = 0.025
      instance(s, wheelHall(), { at: [0, -2.22, -7.41], scale: 0.73 })
      spark(s, [0, 1.35, -0.67], { color: amber, seed: 4, amount: 50, scale: 0.6 })
    },
  }),
  shot('P2-06', 'Au pied du pont fracturé', {
    mood: 'night',
    at: [1.21, 0.73, 5.65],
    target: [0.07, 1.48, -0.58],
    fov: 49,
    build: (s) => {
      industrialBackdrop(s, 'night', { at: [0, -2.7, -8.4], size: 0.85 })
      instance(s, slitBridge(), { at: [0.03, -0.79, -2.6], scale: 1.05, angle: -0.17 })
      hero(s, 'pink', {
        suit: true,
        at: [-1.25, -0.24, 0.46],
        style: 'kneel',
        direction: 0.54,
        extra: {
          'shoulder-right': [-1.48, 0, -0.29],
        },
      })
      const sh = instance(s, shield(), { at: [-0.93, 0.86, 1.12], scale: 0.92, angle: 0.58 })
      sh.traverse((part) => {
        if (part instanceof T.Mesh && !Array.isArray(part.material)) {
          const colored = part.material.clone()
          if ('color' in colored) (colored as T.MeshStandardMaterial).color.set(0xfcc576)
          if ('emissive' in colored) (colored as T.MeshStandardMaterial).emissive.set(0xc79150)
          part.material = colored
        }
      })
      hero(s, 'purple', { suit: true, at: [1.16, -0.23, 0.1], style: 'kneel', direction: -0.37 })
      instance(s, winch(), { at: [1.3, 0.01, 0.58], scale: 0.67, angle: -0.23 })
      const h = hero(s, 'orange', {
        suit: true,
        at: [2.59, 3.71, -2.23],
        style: 'leap',
        direction: 0.61,
      })
      h.rotation.z = -0.45
      cable(s, 'corde-en-charge', {
        points: [
          [1.4, 0.42, 0.49],
          [1.92, 1.41, -0.49],
          [2.26, 2.6, -1.44],
          [2.53, 3.76, -2.17],
        ],
        radius: 0.028,
        color: brass,
      })
    },
  }),
  shot('P2-07', 'La grue à deux brosses', {
    mood: 'dusk',
    at: [4.67, 1.45, 11.75],
    target: [-0.31, 4.63, 0.03],
    fov: 49,
    build: (s) => {
      industrialBackdrop(s, 'dusk', { at: [0, -3, -20], size: 1.23 })
      deck(s, { y: 0, z: 0, width: 43 })
      instance(s, rescueTwin(), { at: [-1.57, 0.1, -0.28], scale: 0.91, angle: 0.18 })
      instance(s, salvageKit(), { at: [-3.9, 0.19, 2.1], scale: 0.72, angle: 0.33 })
      const ids = ['orange', 'pink', 'purple', 'yellow', 'green']
      ids.forEach((id, i) =>
        hero(s, id, {
          suit: true,
          at: [1.24 + i * 0.61, 0.02, 3.63 + i * 0.075],
          style: 'stand',
          direction: Math.PI + 0.1,
        }).scale.setScalar(0.73),
      )
      spark(s, [-1.9, 0.09, 2.46], { color: 0xffbb69, seed: 262, amount: 93, scale: 1.15 })
    },
  }),
  shot('P2-08', 'L’appel des cinq', {
    mood: 'dusk',
    at: [0.05, 0.81, 4.48],
    target: [0, 1.24, 0.12],
    fov: 40,
    build: (s) => {
      industrialBackdrop(s, 'dusk', { at: [0, -5, -9], size: 0.96 })
      deck(s)
      const ids = ['orange', 'pink', 'purple', 'yellow', 'green']
      ids.forEach((id, i) =>
        hero(s, id, {
          suit: true,
          at: [(i - 2) * 0.9, -0.025, i === 2 ? -0.17 : 0.03],
          style: 'call',
          direction: (2 - i) * 0.3,
          extra: {},
          open: true,
        }),
      )
      beam(s, 'rambarde-avant', {
        a: [-3.65, 0.43, 1.26],
        b: [3.65, 0.43, 1.26],
        width: 0.083,
        color: rust,
      })
      for (const [x, y, z, scale] of [
        [-3.6, 4.39, -8, 0.89],
        [0.17, 5.67, -9, 1.44],
        [4.3, 3.87, -7.1, 1.0],
      ]) {
        instance(s, flightRing(), { at: [x, y, z], scale })
      }
    },
  }),
  shot('P2-09', 'Le grand volant', {
    mood: 'amber',
    at: [0.3, 4.28, 12.76],
    target: [0.01, 4.85, -0.22],
    fov: 44,
    build: (s) => {
      instance(s, wheelHall(), {})
      spark(s, [0, 1.85, 0.64], { color: amber, seed: 15, amount: 113, scale: 2.2 })
      const ray = group('fx-faisceaux-diagonaux', s, [3.79, 7.32, 1.14])
      for (let i = 0; i < 3; i++) {
        const beamMesh = tube(ray, 'faisceau-volumetrique', {
          a: [0, 0, 0],
          b: [-4.5 - i * 0.43, -4.3, 0.38 + i * 0.22],
          ra: 0.04,
          rb: 0.25,
          color: 0xffc875,
          sides: 22,
        })
        ;(beamMesh as T.Mesh).material = new T.MeshBasicMaterial({
          color: 0xffc875,
          transparent: true,
          opacity: 0.09,
          depthWrite: false,
          side: T.DoubleSide,
        })
      }
    },
  }),
]
