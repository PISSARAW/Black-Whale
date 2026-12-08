import * as T from 'three'
import { cable, group, material, tube } from '../models/geometry'
import { dog, gantry, waterBowl } from '../models/sets'
import { gauntlets, winch } from '../models/machines'
import {
  adult,
  amber,
  bikeCage,
  carShell,
  cement,
  detailWrist,
  dome,
  electricalShop,
  elevatedMarket,
  fabricProp,
  instance,
  ladderTower,
  navy,
  salvageKit,
  slab,
  spillway,
  toolBench,
  type P,
} from './workshop'
import { type DirectionData } from './frames'
import {
  deck,
  grip,
  hero,
  industrialBackdrop,
  kid,
  pose,
  ringEffect,
  shot,
  spark,
} from './frame-dressing'

export const framesOne: DirectionData[] = [
  shot('P1-01', 'Commande de poignet', {
    mood: 'amber',
    at: [0.4, 0.31, 1.11],
    target: [0, 0.11, 0],
    fov: 32,
    build: (s) => {
      const watch = instance(s, detailWrist(), { at: [-0.13, 0.1, 0.08], scale: 2.45, angle: 0.12 })
      watch.rotation.z = -0.42
      const grip = instance(s, gauntlets(), { at: [0.15, 0.06, 0.24], scale: 1.85, angle: -0.44 })
      const glove = grip.getObjectByName('purple-gauntlet')
      if (glove) glove.visible = false
      tube(s, 'manche-nuit', {
        a: [-0.81, -0.26, -0.04],
        b: [-0.18, 0.13, 0.025],
        ra: 0.12,
        rb: 0.14,
        color: navy,
      })
      spark(s, [-0.17, 0.09, -0.22], { color: amber, seed: 64, amount: 70, scale: 0.41 })
      slab(s, 'fond-datelier', { dimensions: [4, 3, 0.12], at: [0, 0, -1.05], color: 0x392d33 })
    },
  }),
  shot('P1-02', 'Orange sur la terrasse', {
    mood: 'sun',
    at: [0.87, 1.55, 1.84],
    target: [0.1, 1.43, 0.35],
    fov: 37,
    build: (s) => {
      deck(s)
      industrialBackdrop(s, 'sun', {})
      instance(s, toolBench(), { at: [-2.58, 0, -2.36], scale: 0.88 })
      instance(s, toolBench(), { at: [3.2, 0, -3.24], scale: 0.77, angle: -0.32 })
      hero(s, 'orange', {
        suit: false,
        at: [0.04, 0, 0.47],
        style: 'stand',
        direction: -0.54,
        extra: { head: [-0.05, 0.9, -0.08] },
      })
      for (const [x, z, i] of [
        [-2.4, -1.22, 0],
        [-3.4, -1.74, 1],
        [2.65, -1.79, 2],
        [3.3, -2.35, 3],
      ]) {
        instance(s, pose(adult('reparateur-' + i, 0x685c7d, { skin: 0xc4916f }), 'work'), {
          at: [x, 0, z],
          scale: 0.94,
          angle: i < 2 ? 0.53 : -0.72,
        })
      }
    },
  }),
  shot('P1-03', 'Orange franchit une épave', {
    mood: 'sun',
    at: [0.88, 0.64, 3.42],
    target: [0.07, 1.56, 0],
    fov: 44,
    build: (s) => {
      industrialBackdrop(s, 'sun', { at: [0, -2, -5], size: 0.91 })
      const scrap = instance(s, carShell(), { at: [0, -0.72, 0.24], scale: 1.1, angle: -0.31 })
      scrap.rotation.z = -0.09
      const orange = hero(s, 'orange', {
        suit: true,
        at: [0.02, 0.58, 0.23],
        style: 'leap',
        direction: 0.32,
        extra: {
          head: [-0.14, -0.2, 0.12],
        },
      })
      orange.rotation.z = -0.37
      ringEffect(s, [-0.45, 1.64, 0.01], {
        radius: 1.68,
        color: 0xff8840,
        type: 'energy',
        angle: [0.14, 0, -0.54],
      })
    },
  }),
  shot('P1-04', 'Pink abreuve le chien', {
    mood: 'sun',
    at: [1.23, 0.79, 2.58],
    target: [-0.02, 0.64, 0.29],
    fov: 38,
    build: (s) => {
      deck(s)
      instance(s, elevatedMarket(), { at: [0.25, -0.1, -2.9], scale: 0.69 })
      const tender = hero(s, 'pink', {
        suit: false,
        at: [-0.44, -0.41, 0.02],
        style: 'kneel',
        direction: 0.58,
        extra: {
          'shoulder-right': [-1.01, 0, -0.16],
          head: [0.31, 0.27, 0],
        },
      })
      const pet = instance(s, dog(), { at: [0.65, 0, 0.34], scale: 1.02, angle: -1.34 })
      pet.getObjectByName('head')?.rotateX(0.51)
      instance(s, waterBowl(), { at: [0.09, 0.02, 0.66], scale: 1.1 })
      tender.rotateX(0.29)
      grip(tender, 'right', { at: new T.Vector3(0.05, 0.13, 0.69), amount: 0.3 })
      kid(s, 3, { at: [1.45, 0.02, -2.85], direction: Math.PI, style: 'stand' })
      instance(s, adult('vendeuse-de-lallee', 0x94684e, { skin: 0xa77962, hair: 'ponytail' }), {
        at: [-1.8, 0.02, -2.73],
        scale: 0.93,
        angle: 0.44,
      })
    },
  }),
  shot('P1-05', 'Pink protège deux civils', {
    mood: 'sun',
    at: [0.27, 1.13, 4.8],
    target: [0.08, 0.97, 0],
    fov: 47,
    build: (s) => {
      deck(s)
      industrialBackdrop(s, 'sun', { at: [0, -4, -7], size: 0.78 })
      const pink = hero(s, 'pink', {
        suit: true,
        at: [0.42, -0.19, 0.04],
        style: 'kneel',
        direction: 0.03,
        extra: {
          'shoulder-left': [-0.45, 0, 1.41],
          'shoulder-right': [-0.4, 0, -1.39],
          'elbow-left': [-0.14, 0, 0],
          'elbow-right': [-0.14, 0, 0],
        },
      })
      pink.rotation.z = -0.12
      instance(
        s,
        pose(adult('civile-abritee', 0x967f6b, { skin: 0xc29174, hair: 'ponytail' }), 'kneel'),
        { at: [-0.83, -0.31, 0.24], scale: 0.89, angle: 0.34 },
      )
      kid(s, 1, { at: [-0.57, -0.15, 0.66], direction: 0.36, style: 'kneel' })
      instance(s, dome(), { at: [0, -0.03, -0.52], scale: 1.17 })
      instance(s, salvageKit(), { at: [-1.7, 2.35, -1.54], scale: 0.31, angle: 0.44 }).rotation.z =
        0.39
      instance(s, salvageKit(), { at: [1.9, 2.58, -1.39], scale: 0.29, angle: 0.89 }).rotation.z =
        -0.87
      spark(s, [0, 1.16, -1.41], { color: 0xff9edb, seed: 55, amount: 50, scale: 0.84 })
    },
  }),
  shot('P1-06', 'Purple à son établi', {
    mood: 'room',
    at: [1.19, 1.61, 2.04],
    target: [-0.1, 1.4, 0.25],
    fov: 36,
    build: (s) => {
      instance(s, electricalShop(), { at: [0, -0.05, -0.36] })
      hero(s, 'purple', {
        suit: false,
        at: [-0.18, 0, 0.35],
        style: 'work',
        direction: -0.57,
        extra: { head: [0.02, 0.56, -0.11] },
      })
    },
  }),
  shot('P1-07', 'Purple lance son câble', {
    mood: 'sun',
    at: [0.87, 0.74, 4.31],
    target: [0.05, 1.16, -0.26],
    fov: 45,
    build: (s) => {
      instance(s, gantry(), { at: [0, -2.73, -1.16], scale: 1.04 })
      industrialBackdrop(s, 'sun', { at: [0, -4, -8], size: 0.86 })
      hero(s, 'purple', {
        suit: true,
        at: [-0.84, -0.19, 0.34],
        style: 'kneel',
        direction: 0.28,
        extra: {
          'shoulder-right': [-1.66, 0, -0.74],
          'elbow-right': [-0.04, 0, 0],
          'shoulder-left': [-0.43, 0, 0.11],
        },
      })
      instance(s, winch(), { at: [-1.34, 0.04, 0.34], scale: 0.66, angle: -0.19 })
      instance(s, ladderTower(8), { at: [4.9, -4.41, -6.27], scale: 0.94 })
      const path: P[] = [
        [-0.28, 0.98, 0.18],
        [0.16, 1.58, -0.12],
        [1.23, 2.2, -0.61],
        [2.57, 2.26, -1.01],
        [1.87, 1.61, -1.08],
        [1.2, 1.73, -0.84],
        [2.83, 2.31, -2.81],
        [3.71, 2.29, -3.74],
      ]
      cable(s, 'cable-lumineux-violet', { points: path, radius: 0.024, color: 0xc879fb }).material =
        material(0xd78eff, 0, 2.2)
    },
  }),
  shot('P1-08', 'Yellow au soleil bas', {
    mood: 'dusk',
    at: [1.48, 1.64, 3.35],
    target: [0.12, 1.44, 0.1],
    fov: 36,
    build: (s) => {
      deck(s)
      industrialBackdrop(s, 'dusk', { at: [0, -2, -5] })
      instance(s, bikeCage(), { at: [0.2, 0.04, 0.16], scale: 0.91, angle: 0.54 })
      hero(s, 'yellow', {
        suit: false,
        at: [0.18, 0.65, -0.13],
        style: 'ride',
        direction: 0.55,
        extra: { head: [-0.08, -0.39, 0.1] },
      })
      const cloth = instance(s, fabricProp(), { at: [-0.1, 1.47, -0.28], scale: 0.47, angle: 0.52 })
      cloth.rotation.z = -0.91
    },
  }),
  shot('P1-09', 'Yellow roule dans le dévers', {
    mood: 'sun',
    at: [1.32, 2.49, 4.12],
    target: [0.57, 0.96, 0.08],
    fov: 44,
    build: (s) => {
      instance(s, spillway(), { at: [-4.42, -1.57, -5.7], scale: 0.77 })
      industrialBackdrop(s, 'sun', { at: [0, -2.5, -12], size: 0.89 })
      const incline = group('béton-incliné', s, [0, 0, 0])
      incline.rotation.z = 0.51
      slab(incline, 'rive-en-dévers', {
        dimensions: [7.1, 0.2, 11.0],
        at: [0, -0.19, 0],
        color: cement,
      })
      const bike = instance(incline, bikeCage(), {
        at: [0.2, -0.02, 0.11],
        scale: 0.91,
        angle: 0.32,
      })
      bike.rotation.z = -0.16
      hero(incline, 'yellow', {
        suit: true,
        at: [0.13, 0.62, -0.09],
        style: 'ride',
        direction: 0.32,
      })
      spark(incline, [0.34, 0.015, 1.02], { color: amber, seed: 223, amount: 63, scale: 0.68 })
    },
  }),
]
