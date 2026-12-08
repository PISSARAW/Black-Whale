import * as THREE from 'three'
import { gateX } from './baySimulation'
import type { BayEntity } from './bayEntities'

type Vec3 = [number, number, number]
type Prop = {
  at: Vec3
  size: Vec3
  color: number
  shape?: 'ball' | 'cylinder' | 'ring'
  onBoat?: true
}

export const props: Partial<Record<BayEntity, Prop>> = {
  port: {
    at: [0.85, 1.26, -0.75],
    size: [0.28, 0.28, 0.28],
    color: 0xc36a56,
    shape: 'ring',
    onBoat: true,
  },
  starboard: {
    at: [0.85, 1.26, 0.75],
    size: [0.28, 0.28, 0.28],
    color: 0x78a584,
    shape: 'ring',
    onBoat: true,
  },
  gate: { at: [gateX - 0.3, 1.25, 2.64], size: [0.35, 0.32, 0.28], color: 0xc8af85 },
  lock: { at: [0.17, 1.94, -3.09], size: [0.25, 0.32, 0.22], color: 0xcfb168, shape: 'ring' },
  winch: { at: [-0.32, 0.82, -3.35], size: [0.78, 0.52, 0.57], color: 0xb69b69, shape: 'cylinder' },
  pump: { at: [0.4, 0.79, -4.85], size: [0.65, 0.55, 0.6], color: 0x538396, shape: 'cylinder' },
  ballast: { at: [1.86, 0.92, -4.84], size: [0.33, 0.32, 0.33], color: 0x638d9d, shape: 'ring' },
  flange: { at: [1.5, 0.88, -3.68], size: [0.33, 0.32, 0.33], color: 0xbd9268, shape: 'ring' },
  cargo: { at: [-1.6, 0.69, -4.91], size: [0.65, 0.62, 0.62], color: 0x956b44 },
  plate: { at: [-0.81, 0.66, 0.86], size: [0.6, 0.29, 0.07], color: 0xc9ae6b, onBoat: true },
  sample: { at: [-2.48, 0.57, -3.71], size: [0.35, 0.33, 0.14], color: 0x899da0 },
  antenna: { at: [-2.6, 0.63, -4.83], size: [0.26, 0.44, 0.24], color: 0xa59c78 },
  radio: { at: [0.76, 0.89, -3.59], size: [0.32, 0.42, 0.31], color: 0x719781 },
  lamp: { at: [1.95, 1.14, -3.29], size: [0.45, 0.4, 0.48], color: 0xddc080, shape: 'cylinder' },
  mooring: { at: [-3.32, 0.42, -2.72], size: [0.34, 0.38, 0.34], color: 0xb69b67, shape: 'ring' },
  cleat: {
    at: [2.4, 0.94, 0],
    size: [0.32, 0.24, 0.31],
    color: 0xc8a65e,
    shape: 'ring',
    onBoat: true,
  },
  fender: { at: [-1.3, 0.24, -2.51], size: [0.8, 0.38, 0.54], color: 0x987247, shape: 'ball' },
  float: { at: [-4.56, 0.34, 0], size: [0.92, 0.33, 0.74], color: 0xc5904e, onBoat: true },
  floatAft: { at: [-5.62, 0.34, 0], size: [0.85, 0.32, 0.72], color: 0xa67449, onBoat: true },
  buoyPort: { at: [3.7, 0.29, -6.1], size: [0.65, 0.49, 0.65], color: 0xd9806e, shape: 'ball' },
  buoyStarboard: { at: [3.7, 0.29, 5.2], size: [0.65, 0.49, 0.65], color: 0x7aae97, shape: 'ball' },
  bench: { at: [-1.84, 0.64, -3.82], size: [0.67, 0.38, 0.47], color: 0x987e5e },
  book: { at: [-2.44, 0.64, -4.26], size: [0.4, 0.13, 0.32], color: 0x946454 },
  card: { at: [-1.31, 0.58, -4.35], size: [0.26, 0.13, 0.37], color: 0xe7dcbf },
  plant: { at: [-4.23, 0.73, -4.74], size: [0.45, 0.66, 0.5], color: 0x7d9965, shape: 'ring' },
  stem: { at: [-3.77, 0.82, -4.75], size: [0.23, 0.52, 0.24], color: 0x9a6d4d, shape: 'cylinder' },
  eyelet: { at: [-2.74, 0.62, -3.03], size: [0.24, 0.24, 0.24], color: 0xd0ae6d, shape: 'ring' },
  insect: { at: [-2.26, 1.14, -4.72], size: [0.26, 0.16, 0.23], color: 0x8e6e44, shape: 'ball' },
  bird: { at: [-3.1, 1.25, -5.14], size: [0.39, 0.28, 0.32], color: 0xd8d4b8, shape: 'ball' },
  partition: { at: [2.49, 1.03, -5.31], size: [0.79, 1.32, 0.14], color: 0x5e7478 },
  passage: { at: [2.47, 0.54, -3.7], size: [0.61, 0.18, 0.8], color: 0x789592 },
  cabin: { at: [3.27, 1.08, -4.82], size: [0.21, 1.43, 0.66], color: 0xa18a6d },
  threshold: { at: [2.97, 0.46, -4.36], size: [0.86, 0.13, 0.49], color: 0xc5ac78 },
  drydock: { at: [2.36, 0.14, -2.27], size: [0.9, 0.38, 1.34], color: 0x7a898b },
  bundle: { at: [-0.47, 0.63, -4.45], size: [0.42, 0.4, 0.53], color: 0x745e86, shape: 'ball' },
  puppet: { at: [-2.22, 0.83, -5.28], size: [0.39, 0.74, 0.39], color: 0xa58661 },
  puppet2: { at: [-1.45, 0.83, -5.28], size: [0.38, 0.73, 0.38], color: 0x88745d },
  beacon: { at: [-0.9, 0.44, 2.71], size: [0.48, 0.6, 0.5], color: 0xd3a95b, shape: 'cylinder' },
  breaker: { at: [1.51, 0.72, -4.4], size: [0.3, 0.34, 0.27], color: 0x6daaa0 },
  breaker1: { at: [1.1, 0.72, -4.43], size: [0.3, 0.34, 0.27], color: 0xc39065 },
  relay1: { at: [-3.48, 0.67, -4.31], size: [0.54, 0.46, 0.54], color: 0x6b7896, shape: 'ring' },
  relay2: { at: [-1.8, 0.67, -4.31], size: [0.54, 0.46, 0.54], color: 0x6b7896, shape: 'ring' },
  relay3: { at: [0, 0.67, -4.31], size: [0.54, 0.46, 0.54], color: 0x6b7896, shape: 'ring' },
  fan: { at: [1.66, 1.2, -4.14], size: [0.54, 0.54, 0.54], color: 0x677d8b, shape: 'ring' },
  airInlet: { at: [-0.6, 0.73, -4.75], size: [0.64, 0.63, 0.31], color: 0x75918b },
  rail: { at: [0.15, 0.42, -2.99], size: [1.95, 0.13, 0.19], color: 0x939fa1 },
  gap: { at: [-2.1, 0.42, -2.98], size: [0.82, 0.13, 0.18], color: 0xb17b65 },
  quay: { at: [0.25, 0.41, -2.72], size: [1.32, 0.42, 0.33], color: 0x7e8f8e },
  sightMonkey: {
    at: [-3.63, 0.72, -3.49],
    size: [0.38, 0.47, 0.37],
    color: 0xcaa961,
    shape: 'ball',
  },
  hearingMonkey: {
    at: [-2.26, 0.71, -3.52],
    size: [0.37, 0.46, 0.37],
    color: 0x9ea17c,
    shape: 'ball',
  },
  speechMonkey: {
    at: [-0.97, 0.72, -3.54],
    size: [0.37, 0.45, 0.37],
    color: 0xc58468,
    shape: 'ball',
  },
  kit: { at: [-1.17, 0.66, -3.4], size: [0.46, 0.39, 0.45], color: 0xb18458 },
}

export function bayProp(spec: Prop) {
  const shape = spec.shape ?? 'box'
  const mesh = new THREE.Mesh(
    geometries[shape](),
    new THREE.MeshStandardMaterial({
      color: spec.color,
      roughness: 0.59,
      metalness: 0.15,
    }),
  )
  mesh.scale.set(...spec.size)
  mesh.position.set(...spec.at)
  return mesh
}

const geometries = {
  box: () => new THREE.BoxGeometry(1, 1, 1),
  ring: () => new THREE.TorusGeometry(0.39, 0.14, 8, 24),
  ball: () => new THREE.SphereGeometry(0.5, 20, 12),
  cylinder: () => new THREE.CylinderGeometry(0.48, 0.49, 1, 20),
}
