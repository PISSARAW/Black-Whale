import type { BiohazardDevice } from './legacyBiohazardDevices'
import type { PreparedEntity } from './preparationTypes'
import type { FightSide } from './types'
import type { PaperKit } from './kallutoMaterials'
import type { WritingKit } from './bashoMaterials'
import { DEVICE_BATTERY_FRAMES, type PhysicalDeviceKind } from './deviceTypes'

export function scenarioPaperDocument(side: FightSide): PreparedEntity {
  return {
    id: `${side}:scenario-document`,
    kind: 'paper',
    owner: side,
    x: side === 'player' ? 26 : 74,
    y: 0,
    present: true,
    material: 'real',
    health: 2,
    document: { text: 'Document 01 · 18:00' },
  }
}

/** An actual printed cross-section of this arena, not a live tracker or a supplied Hatsu. */
export function scenarioArenaMap(side: FightSide): PreparedEntity {
  return {
    id: `${side}:arena-map`,
    kind: 'paper',
    owner: side,
    x: side === 'player' ? 26 : 74,
    y: 0,
    present: true,
    material: 'real',
    health: 2,
    document: {
      text: 'Plan de l’arène · portes gauche et droite · sol et espace aérien',
      arenaMap: { left: 7, right: 93, bottom: 0, top: 24 },
    },
  }
}

/** Physical duel inventory, never canonical ammunition quotas or Nen-created paper. */
export function createPaperKit(sourceId: string): PaperKit {
  return { sourceId, fan: true, markers: 12, salvos: 6, sheets: 6, serial: 0, integrity: 12 }
}

export function scenarioPaperKit(side: FightSide): PreparedEntity {
  const id = `${side}:paper-kit`
  return {
    id,
    kind: 'crate',
    owner: side,
    x: side === 'player' ? 26 : 74,
    y: 0,
    present: true,
    material: 'real',
    health: 12,
    paperKit: createPaperKit(id),
  }
}

export function scenarioWeakSpirit(target: FightSide): PreparedEntity {
  return {
    id: `${target}:weak-spirit`,
    kind: 'weak-spirit',
    owner: 'neutral',
    x: target === 'player' ? 30 : 70,
    y: 0,
    present: true,
    material: 'nen',
    health: 1,
    weakSpirit: { target, targetMember: 0, attached: false },
  }
}

/** A three-sheet setup is duel inventory, never a canonical daily quota or conjured equipment. */
export function createWritingKit(sourceId: string): WritingKit {
  return { sourceId, sheets: 3, serial: 0, brush: true, ink: true, integrity: 12 }
}

export function scenarioWritingKit(side: FightSide): PreparedEntity {
  const id = `${side}:writing-kit`
  return {
    id,
    kind: 'crate',
    owner: side,
    x: side === 'player' ? 26 : 74,
    y: 0,
    present: true,
    material: 'real',
    health: 12,
    writingKit: createWritingKit(id),
  }
}

export function scenarioDevices(side: FightSide): PreparedEntity[] {
  const x = side === 'player' ? 25 : 75
  const kinds: readonly PhysicalDeviceKind[] = ['camera', 'firearm', 'transmitter', 'receiver']
  return kinds.map((kind, index) => ({
    id: `${side}:device:${kind}`,
    kind: 'device',
    owner: side,
    x: x + index,
    y: 0,
    present: true,
    material: 'real',
    health: 24,
    device: {
      kind,
      batteryFrames: DEVICE_BATTERY_FRAMES,
      facing: side === 'player' ? 1 : -1,
      ...(kind === 'firearm' ? { ammunition: 6 } : {}),
      ...(['transmitter', 'receiver'].includes(kind) ? { channel: `${side}:radio` } : {}),
    },
  }))
}

/** Physical carried equipment. Borrowing the Hatsu does not manufacture this kit. */
export function createBiohazardDevices(): readonly BiohazardDevice[] {
  return ['camera', 'transmitter'].map((kind) => ({
    id: `kit:${kind}`,
    kind: kind as 'camera' | 'transmitter',
    phase: 'carried',
    x: 0,
    y: 0,
    frames: 0,
    life: 0,
  }))
}
