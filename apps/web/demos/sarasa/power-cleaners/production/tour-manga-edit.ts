import { thirdExcerptEnd, type PrologueCue } from './prologue-edit'
import { fourthExcerptEnd, remixCues } from './tour-remix-edit'

const frame = (n: number) => thirdExcerptEnd + n / 24
const ending: PrologueCue[] = [
  { start: frame(0), stop: frame(36), id: 'P2-08', move: 'push' },
  { start: frame(36), stop: frame(75), id: 'P3-06', move: 'push' },
  { start: frame(75), stop: frame(108), id: 'P2-05', move: 'push', color: 'ffd774' },
  { start: frame(108), stop: frame(174), id: 'P3-10', move: 'fly', color: 'ffcf9c' },
  { start: frame(174), stop: fourthExcerptEnd, id: 'P3-09', move: 'fly', color: 'f0bb70' },
]
export const mangaCues = [...remixCues, ...ending]
