import * as T from 'three'
import { cable, oval } from '../models/geometry'
import { playBall } from '../models/sets'
import {
  amber,
  elevatedMarket,
  fabricProp,
  grafinoScrap,
  instance,
  iron,
  ladderTower,
  lamp,
  overheadLine,
  salvageKit,
  slab,
  tapStation,
} from './workshop'
import { type DirectionData } from './frames'
import {
  deck,
  grip,
  hero,
  industrialBackdrop,
  kid,
  ringEffect,
  shot,
  softCloud,
  spark,
  world,
} from './frame-dressing'

export const framesThree: DirectionData[] = [
  shot('P3-01', 'Red et le ballon au marché', {
    mood: 'dusk',
    at: [0.66, 1.52, 4.0],
    target: [0.09, 1.12, -0.17],
    fov: 40,
    build: (s) => {
      instance(s, elevatedMarket(), { at: [0, -0.17, -2.14], scale: 0.74 })
      industrialBackdrop(s, 'dusk', { at: [0, -2, -9], size: 0.82 })
      const player = hero(s, 'red', {
        suit: false,
        at: [0.06, 0, 0.24],
        style: 'stand',
        direction: -0.21,
        extra: {
          'shoulder-left': [-0.28, 0.16, 1.21],
          'elbow-left': [-1.81, 0, 0],
          head: [-0.1, -0.27, 0.05],
        },
      })
      grip(player, 'left', { at: new T.Vector3(-0.57, 1.66, 0.35), amount: 0.54 })
      const ball = world(player.getObjectByName('hand-left')!).add(
        new T.Vector3(-0.015, 0.082, 0.041),
      )
      instance(s, playBall(), { at: ball.toArray(), scale: 1.04, angle: -0.28 })
      const towel = instance(s, fabricProp(), { at: [-0.2, 1.22, 0.31], scale: 0.43, angle: 0.14 })
      towel.rotation.z = -0.55
      kid(s, 0, { at: [-1.04, 0.02, 0.57], direction: 0.67 })
      kid(s, 1, { at: [0.65, 0.03, -0.2], direction: -0.38 })
      kid(s, 2, { at: [1.15, 0.02, 0.49], direction: -0.65 })
    },
  }),
  shot('P3-02', 'Red au câble', {
    mood: 'amber',
    at: [0.36, 0.41, 4.08],
    target: [0.06, 1.35, 0.04],
    fov: 42,
    build: (s) => {
      industrialBackdrop(s, 'dusk', { at: [0, -6, -10], size: 0.9 })
      instance(s, overheadLine(), { at: [-3.61, -4.99, -4.63], scale: 0.88, angle: 0.18 })
      const h = hero(s, 'red', {
        suit: true,
        at: [0.02, 0.37, 0.11],
        style: 'leap',
        direction: 0.17,
        extra: {
          'shoulder-right': [-2.2, 0, -0.43],
          'elbow-right': [-0.19, 0, 0],
          'shoulder-left': [0.48, 0, 0.92],
        },
      })
      h.rotation.z = -0.38
      cable(s, 'cable-aerien-tendu', {
        points: [
          [-4.7, 1.6, -0.41],
          world(h.getObjectByName('hand-right')!).toArray(),
          [4.5, 3.54, 0.46],
        ],
        radius: 0.035,
        color: iron,
      })
      ringEffect(s, [0.6, 1.47, -1.89], {
        radius: 1.74,
        color: 0xd66a48,
        type: 'energy',
        angle: [0, 0.12, 0.43],
      })
    },
  }),
  shot('P3-03', 'Blue répare le robinet', {
    mood: 'sun',
    at: [0.62, 1.52, 3.84],
    target: [0.16, 1.18, 0.05],
    fov: 42,
    build: (s) => {
      instance(s, elevatedMarket(), { at: [0, -0.15, -3.04], scale: 0.75 })
      industrialBackdrop(s, 'sun', { at: [0, -2, -8], size: 0.86 })
      instance(s, tapStation(), { at: [-0.38, -0.16, 0.52], scale: 0.62, angle: 0.28 })
      hero(s, 'blue', {
        suit: false,
        at: [0.43, 0.03, 0.18],
        style: 'work',
        direction: -0.33,
        extra: { head: [0.14, 0.28, 0.05] },
      })
      kid(s, 0, { at: [-1.08, 0.04, 0.62], direction: 0.48 })
      kid(s, 1, { at: [-0.62, 0.04, -0.23], direction: 0.39 })
      kid(s, 2, { at: [1.17, 0.03, 0.57], direction: -0.47 })
      cable(s, 'filet-deau', {
        points: [
          [-0.08, 0.92, 0.75],
          [-0.04, 0.66, 0.85],
          [-0.01, 0.46, 0.88],
        ],
        radius: 0.028,
        color: 0xa7d9de,
      })
    },
  }),
  shot('P3-04', 'Blue plonge dans l’anneau d’eau', {
    mood: 'night',
    at: [0.37, 1.01, 5.75],
    target: [0.08, 1.42, 0.05],
    fov: 42,
    build: (s) => {
      industrialBackdrop(s, 'night', { at: [0, -3.4, -8], size: 0.93 })
      instance(s, ladderTower(7), { at: [3.71, -4.46, -6.8], scale: 1.13 })
      const diver = hero(s, 'blue', {
        suit: true,
        at: [-0.15, 0.75, 0.32],
        style: 'leap',
        direction: 0.37,
        extra: {
          'shoulder-left': [-1.81, 0, 0.2],
        },
      })
      diver.rotateZ(-0.69)
      diver.rotateX(0.48)
      ringEffect(s, [0.68, 1.45, -0.58], {
        radius: 1.3,
        color: 0x85c3ed,
        type: 'water',
        angle: [0.12, 0.24, 0.14],
      })
    },
  }),
  shot('P3-05', 'Grafino émerge', {
    mood: 'night',
    at: [0.56, 1.49, 6.62],
    target: [0, 2.06, 0],
    fov: 44,
    build: (s) => {
      deck(s, { y: 0, z: -0.2, width: 16 })
      industrialBackdrop(s, 'night', { at: [0, -2, -9], size: 0.85 })
      const monster = instance(s, grafinoScrap(), {
        at: [0, 0.01, 0.03],
        scale: 1.09,
        angle: -0.13,
      })
      monster.getObjectByName('shoulder-left')?.rotateX(-0.68)
      monster.getObjectByName('shoulder-right')?.rotateX(-0.34)
      instance(s, salvageKit(), { at: [-1.86, 0.19, 0.68], scale: 0.46, angle: -0.22 })
      instance(s, salvageKit(), { at: [2.15, 0.13, 0.61], scale: 0.4, angle: 0.58 })
      softCloud(s, [-1.81, 2.05, -2.07], { size: 0.96, color: 0x545365 })
      softCloud(s, [1.72, 2.48, -1.91], { size: 0.89, color: 0x505568 })
    },
  }),
  shot('P3-06', 'Orange au projecteur', {
    mood: 'room',
    at: [1.0, 1.56, 1.85],
    target: [0.2, 1.53, 0.13],
    fov: 34,
    build: (s) => {
      slab(s, 'fond-nocturne', { dimensions: [9, 5.3, 0.14], at: [0, 1.5, -2.87], color: 0x293848 })
      const l = instance(s, lamp(), { at: [-0.82, 0.11, -0.62], scale: 1.2, angle: 0.12 })
      l.rotation.z = 0.21
      hero(s, 'orange', {
        suit: true,
        at: [0.25, 0, 0.23],
        style: 'stand',
        direction: -0.58,
        extra: { head: [-0.1, 0.26, -0.04] },
      })
      const bg = instance(s, ladderTower(6.6), {
        at: [-2.0, -2.8, -2.44],
        scale: 0.71,
        angle: 0.12,
      })
      bg.visible = true
    },
  }),
  shot('P3-07', 'Sprint latéral des sept', {
    mood: 'amber',
    at: [1.73, 0.51, 5.19],
    target: [0.06, 1.08, -0.31],
    fov: 45,
    build: (s) => {
      deck(s)
      industrialBackdrop(s, 'dusk', { at: [0, -2, -8.25], size: 0.89 })
      const ids = ['orange', 'red', 'pink', 'purple', 'yellow', 'blue', 'green']
      ids.forEach((id, i) => {
        const h = hero(s, id, {
          suit: true,
          at: [(i - 3) * 0.65, 0.06 + (i % 2) * 0.12, 0.58 - i * 0.28],
          style: 'run',
          direction: 0.96,
        })
        h.rotateX(0.29 + (i % 4) * 0.03)
      })
      spark(s, [0.2, 0.1, -1.73], { color: amber, seed: 832, amount: 91, scale: 1.02 })
    },
  }),
  shot('P3-08', 'Deux anneaux autour de la ferraille', {
    mood: 'night',
    at: [0.01, 0.68, 5.81],
    target: [0.05, 2.1, -0.32],
    fov: 47,
    build: (s) => {
      industrialBackdrop(s, 'night', { at: [0, -4.2, -9.6], size: 0.97 })
      hero(s, 'green', { suit: true, at: [-1.59, -0.6, 0.95], style: 'reach', direction: 2.4 })
      hero(s, 'red', { suit: true, at: [1.68, -0.58, 0.85], style: 'reach', direction: -2.44 })
      const trash = instance(s, salvageKit(), { at: [0.0, 2.43, -0.97], scale: 0.42, angle: 0.74 })
      trash.rotation.set(0.38, 0.72, 0.44)
      ringEffect(s, [-0.93, 2.71, -0.79], {
        radius: 0.86,
        color: 0xe6e1d8,
        type: 'smoke',
        angle: [0.16, 0.35, -0.18],
      })
      ringEffect(s, [0.92, 2.64, -0.83], {
        radius: 0.88,
        color: 0xe3e0e6,
        type: 'smoke',
        angle: [0.09, -0.46, 0.21],
      })
    },
  }),
  shot('P3-09', 'Les sept devant le lever du soleil', {
    mood: 'dusk',
    at: [0.08, 0.6, 5.14],
    target: [0.02, 1.08, -0.53],
    fov: 43,
    build: (s) => {
      deck(s)
      industrialBackdrop(s, 'dusk', { at: [0, -5.5, -13.6], size: 1.05 })
      s.getObjectByName('disque-solaire')?.removeFromParent()
      const sun = oval(s, 'contrejour-disque', {
        radii: [3.9, 3.9, 0.05],
        at: [0, 3.09, -14.9],
        color: 0xffcd6e,
      })
      ;(sun as T.Mesh).material = new T.MeshBasicMaterial({ color: 0xffc777 })
      const ids = ['green', 'blue', 'yellow', 'red', 'orange', 'pink', 'purple']
      ids.forEach((id, i) =>
        hero(s, id, {
          suit: true,
          at: [(i - 3) * 0.79, 0.02, -0.2 - Math.abs(i - 3) * 0.09],
          style: 'stand',
          direction: (3 - i) * 0.043,
          extra: {
            'shoulder-left': [-0.12, 0.02, 0.23],
            'shoulder-right': [-0.1, -0.02, -0.23],
          },
        }),
      )
    },
  }),
]
