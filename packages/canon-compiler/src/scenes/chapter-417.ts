import { requiredEvent } from '../identity/writes.js'
import type { ChapterScenes } from './apply.js'

const successionPlan = 'Benjamin plans to use the emergency succession law'
const bridgeReport = "Onior's private bridge explains Zhang Lei's escape"

export const CHAPTER_417: ChapterScenes = {
  chapter: 417,
  idPrefix: 'ch417',
  // Chapter 418 reveals that this transfer was part of Parallel Future's
  // prediction, not a physical move by either guard.
  retiredPresenceIds: [
    'ch417-presence-prince-benjamin-room1001',
    'ch417-presence-prince-benjamin-justice-bureau',
    'ch417-presence-salkov-justice-bureau',
    'ch417-presence-danjin-justice-bureau',
    // The bridge is the subject of the report, not a meeting point.
    'ch417-presence-onior-longbao-vvip-quarters',
    'ch417-presence-chiyamasi-vvip-quarters',
    'ch417-presence-balsamilco-might-justice-bureau',
    'ch417-presence-coventoba-justice-bureau',
  ],
  async repair(prisma) {
    // The advance party meets Benjamin on Tier 3. His subsequent thoughts
    // do not document a joint arrival at the ministry.
    await prisma.eventParticipation.deleteMany({
      where: {
        id: {
          in: [
            'ch417-participation-3-prince-halkenburg',
            'ch417-participation-5-balsamilco-might',
            'ch417-participation-5-coventoba',
          ],
        },
      },
    })
    // The location of this thought is inferred from 410, not a second sighting.
    const plan = await requiredEvent(prisma, successionPlan)
    await prisma.narrativeEvent.update({ where: { id: plan.id }, data: { locationId: null } })
    const report = await requiredEvent(prisma, bridgeReport)
    await prisma.narrativeEvent.update({
      where: { id: report.id },
      data: { locationId: null },
    })
    await prisma.eventParticipation.deleteMany({
      where: { eventId: report.id, id: 'ch417-participation-4-onior-longbao' },
    })
  },
  scenes: [
    {
      event: 'Benjamin believes he has executed Tserriednich and detains his guards',
      location: 'tier-1-royal-residential-sector-room-1004',
      participants: [
        ['prince-benjamin', 'ACTIVE'],
        ['prince-tserriednich', 'VICTIM'],
        ['salkov', 'OBSERVER'],
        ['danjin', 'PASSIVE'],
      ],
    },
    {
      event: 'Benjamin infects Tubeppa and Tyson with TSK-17',
      location: 'tier-1-royal-residential-sector-room-1001',
      participants: [
        ['prince-benjamin', 'ACTIVE'],
        ['prince-tubeppa', 'VICTIM'],
        ['prince-tyson', 'VICTIM'],
      ],
      moves: ['prince-tubeppa', 'prince-tyson'].map((slug) => ({
        slug,
        location: 'tier-1-royal-residential-sector-room-1001',
        id: `ch417-presence-${slug}-room1001`,
      })),
    },
    {
      event: 'Balsamilco and Coventoba are held under surveillance',
      participants: [
        ['balsamilco-might', 'VICTIM'],
        ['coventoba', 'PASSIVE'],
      ],
    },
    {
      event: bridgeReport,
      participants: [['chiyamasi', 'ACTIVE']],
    },
    {
      event: successionPlan,
      participants: [['prince-benjamin', 'ACTIVE']],
    },
  ],
}
