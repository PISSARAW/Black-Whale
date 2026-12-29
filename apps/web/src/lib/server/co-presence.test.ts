import { describe, expect, it } from 'vitest'
import { readDataFile } from './data-files'
import { sharedCanonEvents, wereCoPresent, type ChapterWithScenes } from './co-presence'

const chapters = await readDataFile<ChapterWithScenes[]>('chapters/chapters.json')

describe('canon co-presence', () => {
  it('finds characters shown in the same atomic scene', () => {
    expect(wereCoPresent(chapters, 'chrollo-lucilfer', 'illumi')).toBe(true)
    expect(wereCoPresent(chapters, 'nobunaga-hazama', 'phinks-magcub')).toBe(true)
  })

  it('does not turn a discussed target into a physical participant', () => {
    const meetings = sharedCanonEvents(chapters, 'hisoka', 'chrollo-lucilfer')
    expect(meetings.some(({ chapter }) => chapter === 351)).toBe(true)
    expect(meetings.filter(({ chapter }) => chapter >= 357 && chapter <= 380)).toEqual([])
  })

  it('separates the royal ritual, phone calls and the actual negotiation', () => {
    const princes = sharedCanonEvents(chapters, 'prince-tserriednich', 'prince-benjamin')
    expect(princes.filter(({ chapter }) => chapter === 348 || chapter === 349)).toEqual([])
    expect(sharedCanonEvents(chapters, 'morena-prudo', 'borksen')).toContainEqual(
      expect.objectContaining({ chapter: 407 }),
    )
  })

  it('does not merge simultaneous rooms in the chapter 380 cutaway', () => {
    const meetings = sharedCanonEvents(chapters, 'chrollo-lucilfer', 'nobunaga-hazama')
    expect(meetings.some((event) => event.chapter === 380)).toBe(false)
  })

  it('returns the room and time used as evidence', () => {
    expect(sharedCanonEvents(chapters, 'chrollo-lucilfer', 'shizuku-murasaki')).toContainEqual(
      expect.objectContaining({
        chapter: 380,
        storyDate: 'Day 4 · Wednesday · 10:00',
        locationId: 'tier-4-central-passage',
      }),
    )
  })

  it('records verified upper-deck encounters without merging adjacent scenes', () => {
    expect(sharedCanonEvents(chapters, 'prince-kacho', 'prince-fugetsu')).toContainEqual(
      expect.objectContaining({
        chapter: 377,
        locationId: 'tier-1-royal-residential-sector-room-1010',
      }),
    )
    expect(
      sharedCanonEvents(chapters, 'prince-fugetsu', 'illumi').some(
        ({ chapter }) => chapter === 380,
      ),
    ).toBe(false)
    expect(sharedCanonEvents(chapters, 'botobai-gigante', 'illumi')).toContainEqual(
      expect.objectContaining({
        chapter: 380,
        locationId: 'tier-3-observation-deck',
      }),
    )
  })

  it('keeps the volume 37 operational rooms separate', () => {
    expect(
      sharedCanonEvents(chapters, 'rihan', 'yushohi').some(({ chapter }) => chapter === 381),
    ).toBe(false)
    expect(
      sharedCanonEvents(chapters, 'prince-salesale', 'prince-benjamin').some(
        ({ chapter }) => chapter === 382,
      ),
    ).toBe(false)
    expect(sharedCanonEvents(chapters, 'prince-salesale', 'yushohi')).toContainEqual(
      expect.objectContaining({
        chapter: 382,
        locationId: 'tier-1-royal-residential-sector-room-1008',
      }),
    )
  })

  it('identifies the chapter 385 and 387 replay as the same canonical event', () => {
    const shot = sharedCanonEvents(chapters, 'prince-tserriednich', 'theta').filter(
      ({ eventId }) => eventId === 'day8-1935-theta-shot',
    )
    expect(shot.map(({ chapter }) => chapter)).toEqual([385, 387])
    expect(new Set(shot.map(({ storyDate }) => storyDate))).toEqual(
      new Set(['Day 8 · Sunday · during the banquet']),
    )
  })

  it('does not place the reporter with the owner of the reported bridge', () => {
    expect(
      sharedCanonEvents(chapters, 'chiyamasi', 'onior-longbao').some(
        ({ chapter }) => chapter === 417,
      ),
    ).toBe(false)
  })

  it('does not turn portraits, orders or adjoining rooms into meetings', () => {
    expect(
      sharedCanonEvents(chapters, 'prince-camilla', 'sarahell').some(
        ({ chapter }) => chapter === 389,
      ),
    ).toBe(false)
    expect(
      sharedCanonEvents(chapters, 'queen-oito', 'kurapika').some(({ chapter }) => chapter === 388),
    ).toBe(false)
    expect(
      sharedCanonEvents(chapters, 'prince-zhanglei', 'hinrigh-biganduffno').some(
        ({ chapter }) => chapter === 390,
      ),
    ).toBe(false)
  })

  it('returns room and movement evidence for the volume 37 route changes', () => {
    expect(sharedCanonEvents(chapters, 'prince-zhanglei', 'onior-longbao')).toContainEqual(
      expect.objectContaining({
        chapter: 390,
        eventId: 'day10-zhanglei-visits-onior',
        locationId: 'tier-1-vvip-living-quarters',
        movement: 'Room 1003 → royal corridor → guarded VVIP corridor → Xi-Yu patriarch apartment',
      }),
    )
  })

  it('preserves the separate present-day and flashback events in volume 38', () => {
    expect(
      sharedCanonEvents(chapters, 'nobunaga-hazama', 'chrollo-lucilfer').some(
        ({ chapter }) => chapter === 395,
      ),
    ).toBe(false)
    expect(
      sharedCanonEvents(chapters, 'hinrigh-biganduffno', 'morena-prudo').some(
        ({ chapter }) => chapter >= 394 && chapter <= 400,
      ),
    ).toBe(false)
  })
})

it('distinguishes simultaneous posts, escort handoffs and group departures', () => {
  const together = (a: string, b: string, n: number) =>
    sharedCanonEvents(chapters, a, b).some((e) => e.chapter === n)
  expect(together('yushohi', 'chiyamasi', 413)).toBe(true)
  expect(together('coventoba', 'saquelle', 413)).toBe(false)
  expect(together('otocin', 'momolly', 407)).toBe(true)
  expect(together('zakuro-custard', 'lynch-fullbokko', 406)).toBe(true)
  expect(together('tajao', 'feitan-portor', 406)).toBe(true)
  expect(together('prince-tyson', 'giuliano', 415)).toBe(true)
  expect(together('seiko-hui-guo-rou', 'bachaem', 415)).toBe(true)
  expect(together('seiko-hui-guo-rou', 'prince-fugetsu', 415)).toBe(false)
  expect(together('butch', 'moswana', 416)).toBe(true)
  expect(together('danjin', 'theta', 418)).toBe(false)
  expect(together('prince-benjamin', 'coventoba', 417)).toBe(false)
})

it('keeps Bharate at the door while Rice reports to Luzurus and Ridge', () => {
  const atReport = (a: string, b: string) =>
    sharedCanonEvents(chapters, a, b).filter((e) => e.chapter === 414)
  expect(atReport('bharate', 'rice')[0]?.location).toContain('Outside')
  expect(atReport('bharate', 'prince-luzurus')).toEqual([])
  expect(atReport('ridge', 'rice')).toHaveLength(1)
})

it('separates the interrogation from the protected suite and the post-mortem double', () => {
  const office = (id: string) =>
    sharedCanonEvents(chapters, 'melody', id).some(
      (e) => e.eventId === 'day10-justice-room1010-conference',
    )
  expect(office('kaiser')).toBe(true)
  for (const id of ['steiner', 'prince-fugetsu', 'prince-kacho']) expect(office(id)).toBe(false)
  const meetings = sharedCanonEvents(chapters, 'melody', 'prince-fugetsu').filter(
    (e) => e.chapter === 400,
  )
  expect(meetings.map((e) => e.eventId)).toEqual(['day10-fugetsu-room1014-visit'])
})

it('keeps the soldiers and the office scene out of the 3101 transfer', () => {
  const atTransfer = (id: string) =>
    sharedCanonEvents(chapters, 'tassi', id).some(
      (e) => e.eventId === 'day10-tassi-heilly-transfer',
    )
  for (const id of ['morena-prudo', 'gipper', 'momolly', 'otocin', 'voconte'])
    expect(atTransfer(id)).toBe(false)
  for (const id of ['bille', 'matvere', 'gelato']) expect(atTransfer(id)).toBe(true)
  expect(sharedCanonEvents(chapters, 'keni-wang', 'maizan')).toContainEqual(
    expect.objectContaining({
      eventId: 'day10-hinrigh-heilly-office-inspection',
      locationId: 'tier-3-residential-standard',
    }),
  )
})

it('separates Wang’s investigation from Luini’s opening at the Cha-R office', () => {
  const office = (id: string) =>
    sharedCanonEvents(chapters, 'luini', id).filter((e) => e.chapter === 392 || e.chapter === 393)
  expect(office('keni-wang')).toEqual([])
  expect(office('feitan-portor').map((e) => e.chapter)).toEqual([392, 393])
})

it('keeps the original swap but separates the two identities sharing a body afterwards', () => {
  const events = sharedCanonEvents(chapters, 'prince-halkenburg', 'balsamilco-might')
  expect(events.filter((row) => row.chapter >= 404).map((row) => row.chapter)).toEqual([404])
  const returned = sharedCanonEvents(chapters, 'prince-kacho', 'prince-fugetsu')
  expect(returned.some((row) => row.eventId === 'day8-without-you-return')).toBe(false)
})
