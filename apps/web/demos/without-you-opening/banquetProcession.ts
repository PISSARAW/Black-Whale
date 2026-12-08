import { type Wave } from './greeting'
import { type Point } from './film'

// Chapter 358 stages Beyond with the fourteen heirs. Nasubi's address is on the main stage.
export const procession: { id: string; at: Point; turn?: number; wave?: Wave }[] = [
  { id: 'prince-tserriednich', at: [-5.78, 0, -0.19], turn: 0.18 },
  {
    id: 'prince-benjamin',
    at: [-4.65, 0, 0.34],
    wave: { hand: 0, phase: 1.49, size: 0.38, lift: 0.2, hold: true },
  },
  {
    id: 'prince-tubeppa',
    at: [-3.69, 0, -0.52],
    wave: { hand: 0, phase: 0.74, size: 0.41, hold: true },
  },
  { id: 'prince-halkenburg', at: [-2.74, 0, -0.61], wave: { hand: 1, phase: -0.32, size: 0.7 } },
  {
    id: 'prince-momoze',
    at: [-3.3, 0, 0.02],
    wave: { hand: 0, phase: 2.8, size: 0.65, lift: -0.12 },
  },
  {
    id: 'prince-marayam',
    at: [-2.53, 0, 0.43],
    turn: 0.13,
    wave: { hand: 0, phase: 0.97, size: 0.7, lift: -0.14 },
  },
  { id: 'prince-zhanglei', at: [-1.62, 0, 0.13], turn: 0.06 },
  {
    id: 'beyond-netero',
    at: [1.64, 0, 0.29],
    wave: { hand: 1, phase: 0.59, size: 0.57, lift: 0.23, hold: true },
  },
  { id: 'prince-camilla', at: [3.06, 0, 0.13], turn: -0.15 },
  {
    id: 'prince-salesale',
    at: [4.13, 0, -0.47],
    turn: -0.05,
    wave: { hand: 1, phase: 0.2, size: 0.76 },
  },
  {
    id: 'prince-tyson',
    at: [4.27, 0, 0.39],
    wave: { hand: 1, phase: 1.18, size: 1.05, lift: -0.1 },
  },
  { id: 'prince-luzurus', at: [5.43, 0, -0.02], turn: -0.18 },
]
