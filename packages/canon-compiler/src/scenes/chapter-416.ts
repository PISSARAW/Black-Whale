import type { PrismaClient } from '@prisma/client'
import { requiredCharacter, requiredEvent } from '../identity/writes.js'
import type { ChapterScenes } from './apply.js'

/** Room 302 is in the VVIP residences. Keep legacy presence IDs stable. */
const DETAINED = [
  'prince-camilla',
  'furykov',
  'butch',
  'mozbe',
  'taler',
  'fukataki',
]

/**
 * A previous version of this chapter's script closed the detained camp's
 * room-1001 presence at the *breach* rather than at the confrontation, which
 * left room 1001 and the residence overlapping for the first three events of the
 * chapter. Production has run that version, so the boundary is pulled back
 * here rather than only avoided going forward.
 */
async function pullBackDetentionBoundary(prisma: PrismaClient): Promise<void> {
  const [confrontation, breach] = await Promise.all([
    requiredEvent(prisma, 'Benjamin confronts Camilla under special martial law'),
    requiredEvent(prisma, 'Benjamin breaches room 1004 and shoots Tserriednich'),
  ])
  for (const slug of DETAINED) {
    const character = await requiredCharacter(prisma, slug)
    await prisma.presence.updateMany({
      where: {
        entityId: character.originalBody.id,
        untilEventId: breach.id,
        id: { notIn: [`ch416-presence-${slug}-vip-jail`, `ch416-presence-${slug}-room1004`] },
      },
      data: { untilEventId: confrontation.id },
    })
  }
}

export const CHAPTER_416: ChapterScenes = {
  chapter: 416,
  idPrefix: 'ch416',
  // The first version of this backfill read Camilla's detention scene as room
  // 1002. It is the VIP jail.
  retiredPresenceIds: [
    // Replaying earlier moves would close the later ch. 410 hearing.
    'ch416-presence-prince-benjamin-room1002',
    'ch416-presence-prince-benjamin-vip-jail',
    'ch416-presence-prince-benjamin-room1004',
    ...DETAINED.map((slug) => `ch416-presence-${slug}-room1002`),
    'ch416-presence-moswana-room1002',
    // He never moved in this scene. The catalogue owns his room-1004 stay
    // and its end at Route A; a second open record hid his later escape.
    'ch416-presence-prince-tserriednich-room1004',
  ],
  repair: pullBackDetentionBoundary,
  scenes: [
    {
      event: 'Benjamin confronts Camilla under special martial law',
      location: 'tier-1-vvip-living-quarters',
      participants: [
        ['prince-benjamin', 'ACTIVE'],
        ['prince-camilla', 'ACTIVE'],
        ['furykov', 'OBSERVER'],
        ['butch', 'OBSERVER'],
        ['mozbe', 'OBSERVER'],
        ['taler', 'OBSERVER'],
        ['fukataki', 'VICTIM'],
      ],
      moves: DETAINED.map((slug) => ({
        slug,
        location: 'tier-1-vvip-living-quarters',
        id: `ch416-presence-${slug}-vip-jail`,
      })),
      bodyStates: [{ slug: 'fukataki', state: 'DEAD', id: 'ch416-fukataki-dead' }],
    },
    {
      event: 'Moswana sacrifices herself and curses Benjamin',
      location: 'tier-1-vvip-living-quarters',
      participants: [
        ['moswana', 'ACTIVE'],
        ['prince-benjamin', 'VICTIM'],
        ['prince-camilla', 'OBSERVER'],
        ['furykov', 'OBSERVER'],
        ['butch', 'OBSERVER'],
      ],
      moves: [
        {
          slug: 'moswana',
          location: 'tier-1-vvip-living-quarters',
          id: 'ch416-presence-moswana-vip-jail',
        },
      ],
      bodyStates: [{ slug: 'moswana', state: 'DEAD', id: 'ch416-moswana-dead' }],
    },
    {
      event: 'Tserriednich prepares Salkov to witness his false death',
      location: 'tier-1-royal-residential-sector-room-1004',
      participants: [
        ['prince-tserriednich', 'ACTIVE'],
        ['salkov', 'OBSERVER'],
      ],
      moves: ['salkov', 'danjin'].map((slug) => ({
        slug,
        location: 'tier-1-royal-residential-sector-room-1004',
        id: `ch416-presence-${slug}-room1004`,
      })),
    },
    {
      event: 'Benjamin breaches room 1004 and shoots Tserriednich',
      location: 'tier-1-royal-residential-sector-room-1004',
      participants: [
        ['prince-benjamin', 'ACTIVE'],
        ['prince-tserriednich', 'VICTIM'],
        ['furykov', 'ACTIVE'],
        ['butch', 'ACTIVE'],
        ['salkov', 'OBSERVER'],
        ['danjin', 'PASSIVE'],
      ],
      moves: ['furykov', 'butch'].map((slug) => ({
        slug,
        location: 'tier-1-royal-residential-sector-room-1004',
        id: `ch416-presence-${slug}-room1004`,
      })),
    },
  ],
}
