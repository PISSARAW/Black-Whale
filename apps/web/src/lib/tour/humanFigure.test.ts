import { describe, expect, it } from 'vitest'
import { MeshBasicMaterial, MeshPhysicalMaterial } from 'three'
import * as THREE from 'three'
import type { Apparition } from './apparitions'
import { buildHumanFigure } from '@black-whale/scene-kit/tour/humanFigure'
import { animateDealerFace } from '@black-whale/scene-kit/tour/dealer'
import type { HumanAnimationLayer } from '@black-whale/scene-kit/tour/humanAnimation'
import type { AuraSight } from '@black-whale/scene-kit/tour/auraSight'
import { auraFor, CALM } from './cast/nen'
import type { CastMember, CastNenProfile, Post } from './cast/types'

const glow = (colour: number, opacity: number) =>
  new MeshBasicMaterial({ color: colour, opacity, transparent: opacity < 1 })

const glass = (worn: { ior: number; thickness: number; roughness: number }) =>
  new MeshPhysicalMaterial({ transmission: 1, ...worn })

describe('shared human figure', () => {
  it.each(['morena-prudo', 'borksen', 'prince-fugetsu', 'melody', 'kaiser'])(
    'keeps %s’s shoulder anchors when sitting',
    (identity) => {
      const figure = (pose: 'idle' | 'seated') =>
        buildHumanFigure({
          THREE,
          glow,
          seen: {
            id: identity,
            kind: 'avatar',
            spaceId: 'office',
            tierId: 'interior-heilly-hideout',
            at: [0, 0],
            y: 0,
            size: 0.42,
            colour: 0x45515e,
            stage: 0,
            hidden: false,
            human: { identity, role: 'witness', pose, aura: 'none' },
          },
        })
      const sitting = figure('seated')
      const standing = figure('idle')
      sitting.animate(1.25, 'seated')
      for (const side of ['left', 'right']) {
        const name = `shoulder-${side}`
        const arm = sitting.root.getObjectByName(name)!
        expect(arm.position.equals(standing.root.getObjectByName(name)!.position)).toBe(true)
        if (identity === 'morena-prudo' || identity === 'borksen') {
          expect(arm.getObjectByName('attached-upper-sleeve')).toBeDefined()
        }
      }
    },
  )

  it('forwards locomotion poses and combat motion to the articulated rig', () => {
    const seen: Apparition & { kind: 'combatant' } = {
      id: 'combatant-animation',
      kind: 'combatant',
      spaceId: 'black-whale-clash',
      tierId: 'arcade-stage',
      at: [0, 0],
      y: 0,
      size: 1,
      colour: 0xd8b49a,
      stage: 0,
      hidden: false,
      human: { role: 'fighter', pose: 'idle', aura: 'none' },
    }
    const human = buildHumanFigure({ THREE, glow, seen })
    const hip = human.root.getObjectByName('hip-left')!
    const shoulder = human.root.getObjectByName('shoulder-left')!

    human.animate(0.3, 'walk')
    expect(Math.abs(hip.rotation.x)).toBeGreaterThan(0.3)

    const strike: HumanAnimationLayer = {
      transitionKey: 'light:test',
      motion: (rig) => {
        rig.arms[0].rotation.x = -1.25
      },
    }
    human.animate(0.5, 'idle', strike)
    human.animate(0.61, 'idle', strike)
    expect(shoulder.rotation.x).toBeCloseTo(-1.25)
  })

  it('draws Morena as one seated silhouette at the negotiation table', () => {
    const seen: Apparition & { kind: 'avatar' } = {
      id: 'morena-dealer-human',
      kind: 'avatar',
      spaceId: 'office',
      tierId: 'interior-heilly-hideout',
      at: [0, 0],
      y: 0,
      size: 0.42,
      colour: 0xd94f68,
      stage: 0,
      hidden: false,
      human: {
        role: 'morena',
        identity: 'morena-prudo',
        pose: 'seated',
        aura: 'none',
      },
    }

    const human = buildHumanFigure({
      THREE,
      glow: (colour, opacity) =>
        new MeshBasicMaterial({ color: colour, opacity, transparent: opacity < 1 }),
      seen,
    })

    expect(human.root.getObjectByName('morena-seated-lap')).toBeTruthy()
    expect(human.root.getObjectByName('morena-standing-gown')).toBeUndefined()
    expect(human.root.getObjectByName('morena-decolletage')).toBeTruthy()
    expect(human.root.getObjectByName('morena-thorn-crown')).toBeTruthy()
    expect(human.root.getObjectByName('morena-scar')).toBeTruthy()
    expect(human.root.getObjectByName('face-eye-left')).toBeTruthy()
    expect(human.root.getObjectByName('face-eye-right')).toBeTruthy()
    expect(human.root.getObjectByName('knee-left')?.rotation.x).toBeCloseTo(Math.PI / 2)
    expect(human.root.getObjectByName('knee-right')?.rotation.x).toBeCloseTo(Math.PI / 2)
    const mouth = human.root.getObjectByName('face-mouth') as THREE.Mesh
    const geometry = mouth.geometry
    animateDealerFace(human.root, 2, 0)
    expect(mouth.scale.y).toBeGreaterThan(1)
    animateDealerFace(human.root, 3, 1)
    expect(mouth.scale.y).toBeLessThan(0)
    animateDealerFace(human.root, 4, 2)
    expect(human.root.getObjectByName('face-eye-left')!.visible).toBe(false)
    animateDealerFace(human.root, 0, 3)
    expect(human.root.getObjectByName('face-eye-left')!.visible).toBe(true)
    expect(mouth.position.y).toBeCloseTo(-0.108)
    expect(mouth.geometry).toBe(geometry)
  })
})

/**
 * The asymmetry these two describe used to be structural: the visitor had the
 * whole vocabulary and the cast had three modes, so the branches below — En
 * rings, Gyo eyes, a Ryu distribution, a refractive shell — existed in the
 * builder and were unreachable from a body standing in a room.
 */
describe('the aura a passenger of the walk is wearing', () => {
  function figureOf(
    role: string,
    situation: Parameters<typeof auraFor>[1],
    {
      refracts = true,
      observerSight = 'gyo',
      nen = {
        techniques: [],
        awakenedFromChapter: null,
        conduct: { mode: 'ten', concealedWithIn: false, enRadius: null },
      },
    }: { refracts?: boolean; observerSight?: AuraSight; nen?: CastNenProfile | null } = {},
  ) {
    const member: CastMember = {
      characterId: 'sakata',
      name: 'Sakata',
      locations: ['tier-1-royal-residential-sector-room-1014'],
      role,
      since: 'ch-358',
      nen,
      hatsu: [],
      beast: null,
    }
    const post: Post = {
      member,
      spaceId: 'room',
      tierId: 'tier-1',
      at: [0, 0],
      costume: { role: 'guard' },
    }
    const seen: Apparition & { kind: 'avatar' } = {
      id: 'cast:sakata',
      kind: 'avatar',
      spaceId: 'room',
      tierId: 'tier-1',
      at: [0, 0],
      y: 0,
      size: 0.42,
      colour: 0xd8b49a,
      stage: 0,
      hidden: false,
      human: { role: 'guard', pose: 'guard', identity: 'sakata', ...auraFor(post, situation) },
    }
    return buildHumanFigure({ THREE, glow, ...(refracts ? { glass } : {}), seen, observerSight })
  }

  const CALM_ROOM = CALM
  const CASTING = { ...CALM, visitorIn: 'room', visitorCasting: true }

  it('lays the standing En of a guard on the floor', () => {
    const guard = figureOf('Royal Bodyguard for Prince Woble', CALM_ROOM, {
      refracts: true,
      observerSight: 'gyo',
      nen: {
        techniques: ['En'],
        awakenedFromChapter: null,
        conduct: { mode: 'ten', concealedWithIn: false, enRadius: 4 },
      },
    })
    expect(guard.root.getObjectByName('nen-en-0')).toBeTruthy()
    expect(guard.root.getObjectByName('nen-en-2')).toBeTruthy()
  })

  /** The sweep is the fine grain of an aura: without Gyo, the floor is just a floor. */
  it("keeps a guard's En, Ryu and Gyo out of sight of a visitor not in Gyo", () => {
    const alarmed = figureOf('Royal Bodyguard for Prince Woble', CASTING, {
      refracts: true,
      observerSight: 'sight',
    })
    expect(alarmed.root.getObjectByName('nen-en-0')).toBeUndefined()
    expect(alarmed.root.getObjectByName('nen-en-dome')).toBeUndefined()
    expect(alarmed.root.getObjectByName('nen-gyo-left')).toBeUndefined()
    expect(alarmed.root.getObjectByName('nen-ryu-torso')).toBeUndefined()
  })

  it('lights the eyes and the covered zones of a body the visitor has alarmed', () => {
    const alarmed = figureOf('Royal Bodyguard for Prince Woble', CASTING)
    expect(alarmed.root.getObjectByName('nen-gyo-left')).toBeTruthy()
    expect(alarmed.root.getObjectByName('nen-gyo-right')).toBeTruthy()
    expect(alarmed.root.getObjectByName('nen-ryu-torso')).toBeTruthy()
    expect(alarmed.root.getObjectByName('nen-ryu-feet')).toBeTruthy()
  })

  it('wraps a raised aura in the shell that bends the corridor behind it', () => {
    const shell = figureOf('Nen teacher', CASTING).root.getObjectByName('nen-aura-glass')
    expect(shell).toBeTruthy()
    expect((shell as THREE.Mesh).material).toBeInstanceOf(MeshPhysicalMaterial)
  })

  it('wraps nothing on a palier that cannot pay for a transmissive material', () => {
    const figure = figureOf('Nen teacher', CASTING, { refracts: false })
    expect(figure.root.getObjectByName('nen-aura-glass')).toBeUndefined()
  })

  /** A shimmer around a hidden body would be a detector for Zetsu itself. */
  it('wraps nothing around a body that has put its aura away', () => {
    const hidden = figureOf('undercover assassin', CASTING, {
      refracts: true,
      observerSight: 'gyo',
      nen: {
        techniques: ['Zetsu'],
        awakenedFromChapter: null,
        conduct: { mode: 'zetsu', concealedWithIn: false, enRadius: null },
      },
    })
    expect(hidden.root.getObjectByName('nen-aura-glass')).toBeUndefined()
    expect(hidden.root.getObjectByName('nen-en-0')).toBeUndefined()
  })
})
