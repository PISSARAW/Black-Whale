import { expect, test, type Page } from 'playwright/test'
import { TOUR_AWAKENING_STORAGE_KEY } from '../apps/web/src/lib/tour/awakening'
import {
  engageTourCamera,
  engageTourDrag,
  installTourCameraCapture,
  walkTour,
} from './helpers/tour-camera'
import { LOOK_SENSITIVITY } from '../packages/scene-kit/src/tour/sceneOptics'

// A software-rendered frame can outlast an entire contact or line. Advance
// the browser clock only after the previous frame has been observed.
async function advanceUntil(page: Page, ready: () => boolean) {
  await expect
    .poll(
      async () => {
        await page.clock.fastForward(250)
        return page.evaluate(ready)
      },
      { intervals: [0], timeout: 90_000 },
    )
    .toBe(true)
}

async function openBookmarkTour(page: Page, route: string) {
  // Pause on the blank document so a slow first render cannot race pauseAt.
  const time = new Date('2027-01-01T12:00:00Z')
  await page.clock.install({ time })
  await page.clock.pauseAt(new Date(time.getTime() + 60_000))
  await installTourCameraCapture(page)
  await page.addInitScript((key) => localStorage.setItem(key, 'true'), TOUR_AWAKENING_STORAGE_KEY)
  await page.goto(route)
  const canvas = page.locator('#tour-stage-container canvas[data-engine]').first()
  await engageTourCamera(page, canvas, () =>
    advanceUntil(page, () => window.tourCameraCapture.current !== null),
  )
}

test(
  'Skill Hunter opens and Double Face places its ribbon before turning to the second page',
  { tag: '@keyboard' },
  async ({ page }) => {
    test.slow()
    await installTourCameraCapture(page)
    await page.addInitScript((key) => localStorage.setItem(key, 'true'), TOUR_AWAKENING_STORAGE_KEY)
    await page.goto(
      '/tour?world=free&space=tier-1-banquet-hall&mangaView=banquet-inaugural-hall&hatsu=secret-window',
    )
    await engageTourCamera(page)
    await page.waitForFunction(
      () => window.tourCameraCapture.current?.spaceId === 'tier-1-banquet-hall',
    )
    await page.keyboard.press('t')
    await page.keyboard.press('h')

    const select = (id: string) =>
      page.evaluate((ability) => {
        window.dispatchEvent(new CustomEvent('black-whale:activate-hatsu', { detail: ability }))
      }, id)
    const book = () => page.evaluate(() => window.tourCameraCapture.current?.skillHunter)

    // The book caps animation progress at 300 ms per rendered frame.
    const transition = { timeout: 45_000 }
    await select('skill-hunter')
    await expect.poll(book, transition).toMatchObject({ coverOpen: 1, ribbon: 'hidden' })
    await page.keyboard.press('h')
    await expect.poll(book).toMatchObject({ open: 'surveillance', bookmark: null })

    await select('indoor-fish')
    await expect.poll(book).toBeUndefined()
    await page.keyboard.press('h')
    await page.waitForFunction(() => Boolean(window.tourCameraCapture.current?.fishRooms?.length))

    await page.keyboard.press('b')
    await expect.poll(book, transition).toMatchObject({ coverOpen: 1, open: 'surveillance' })
    await page.keyboard.press('h')
    await expect.poll(book).toMatchObject({ open: 'devour', bookmark: null })
    await page.keyboard.press('b')
    await page.waitForFunction(() =>
      window.tourCameraCapture.frames.some((frame) => frame.skillHunter?.turning),
    )
    await expect.poll(book, transition).toMatchObject({
      open: 'surveillance',
      bookmark: 'devour',
      ribbon: 'placed',
      turning: false,
    })

    const stages = await page.evaluate(() => {
      const books = window.tourCameraCapture.frames.flatMap((frame) =>
        frame.skillHunter ? [frame.skillHunter] : [],
      )
      return {
        opening: books.findIndex((state) => state.coverOpen > 0 && state.coverOpen < 1),
        opened: books.findIndex((state) => state.coverOpen === 1),
        carrying: books.findIndex((state) => state.ribbon === 'in-hand'),
        sliding: books.findIndex((state) => state.ribbonSlide > 0.1 && state.ribbonSlide < 0.9),
        placed: books.findIndex((state) => state.ribbon === 'placed'),
        turning: books.findIndex((state) => state.turning),
      }
    })
    expect(stages.opening).toBeGreaterThanOrEqual(0)
    expect(stages.opened).toBeGreaterThan(stages.opening)
    expect(stages.carrying).toBeGreaterThan(stages.opened)
    expect(stages.sliding).toBeGreaterThan(stages.carrying)
    expect(stages.placed).toBeGreaterThan(stages.sliding)
    expect(stages.turning).toBeGreaterThan(stages.placed)
    await page.mouse.up()
  },
)

test(
  'Double Face reopens in POV and teleports while Indoor Fish remains active',
  { tag: '@keyboard' },
  async ({ page }) => {
    test.slow()
    await installTourCameraCapture(page)
    await page.addInitScript((key) => localStorage.setItem(key, 'true'), TOUR_AWAKENING_STORAGE_KEY)
    const banquet = 'tier-1-banquet-hall'
    await page.goto(
      '/tour?world=free&space=tier-1-banquet-hall&mangaView=banquet-inaugural-hall&hatsu=double-face&double-face=fish-teleport',
    )
    await engageTourCamera(page)
    await page.keyboard.press('t')
    await page.waitForFunction(
      () => window.tourCameraCapture.current?.skillHunter?.ribbon === 'placed',
    )

    const face = async (target: number) => {
      await page.evaluate(
        ({ target, sensitivity }) => {
          const yaw = window.tourCameraCapture.current!.yaw
          document.querySelector('#tour-stage-container canvas')!.dispatchEvent(
            new MouseEvent('mousemove', {
              bubbles: true,
              movementX: Math.round((yaw - target) / sensitivity),
            }),
          )
        },
        { target, sensitivity: LOOK_SENSITIVITY },
      )
      await page.waitForFunction(
        (yaw) => Math.abs((window.tourCameraCapture.current?.yaw ?? Infinity) - yaw) < 0.01,
        target,
      )
    }
    await face(0.313)
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('black-whale:activate-hatsu', { detail: 'indoor-fish' }))
    })
    await page.waitForFunction(() => !window.tourCameraCapture.current?.skillHunter)
    await page.keyboard.press('h')
    await page.waitForFunction(
      (room) => window.tourCameraCapture.current?.fishRooms?.includes(room),
      banquet,
    )
    const fishCast = await page.evaluate(() => window.tourCameraCapture.frames.length - 1)

    await page.keyboard.press('b')
    await page.waitForFunction(() => {
      const book = window.tourCameraCapture.current?.skillHunter
      return book?.open === 'teleport' && book.coverOpen === 1 && book.ribbon === 'hidden'
    })
    const placement = await page.evaluate(() => window.tourCameraCapture.frames.length)
    await page.keyboard.press('b')
    await page.waitForFunction(
      (start) =>
        window.tourCameraCapture.frames
          .slice(start)
          .some((frame) => frame.skillHunter?.ribbon === 'in-hand'),
      placement,
    )
    await page.waitForFunction(() => {
      const book = window.tourCameraCapture.current?.skillHunter
      return book?.bookmark === 'devour' && book.ribbon === 'placed' && !book.turning
    })
    await face(0)
    await page.keyboard.press('Shift+h')
    await page.waitForFunction(() =>
      window.tourCameraCapture.current?.fishRooms?.includes('tier-1-banquet-side-room-port'),
    )
    await page.keyboard.press('h')
    await page.waitForFunction((room) => {
      const frame = window.tourCameraCapture.current
      return frame?.spaceId && frame.spaceId !== room && frame.fishRooms?.includes(room)
    }, banquet)
    const stayedActive = await page.evaluate(
      ({ fishCast, banquet }) =>
        window.tourCameraCapture.frames
          .slice(fishCast)
          .every((frame) => frame.fishRooms?.includes(banquet)),
      { fishCast, banquet },
    )
    expect(stayedActive).toBe(true)
    await page.mouse.up()
  },
)

test(
  'Gallery Fake waits for the left-hand contact before creating a copy',
  { tag: '@keyboard' },
  async ({ page }) => {
    test.slow()
    await installTourCameraCapture(page)
    await page.addInitScript((key) => localStorage.setItem(key, 'true'), TOUR_AWAKENING_STORAGE_KEY)
    await page.goto(
      '/tour?world=free&space=tier-3-observation-deck&mangaView=observation-deck-panorama&hatsu=double-face&double-face=gallery-autopilot',
    )
    await engageTourCamera(page)
    await page.keyboard.press('t')
    await page.waitForFunction(
      () => window.tourCameraCapture.current?.skillHunter?.ribbon === 'placed',
    )
    const face = async (target: number) => {
      await page.evaluate(
        ({ target, sensitivity }) => {
          const { yaw } = window.tourCameraCapture.current!
          const delta = Math.atan2(Math.sin(target - yaw), Math.cos(target - yaw))
          document.querySelector('#tour-stage-container canvas')!.dispatchEvent(
            new MouseEvent('mousemove', {
              bubbles: true,
              movementX: Math.round(-delta / sensitivity),
            }),
          )
        },
        { target, sensitivity: LOOK_SENSITIVITY },
      )
      await page.waitForFunction((target) => {
        const delta = (window.tourCameraCapture.current?.yaw ?? 0) - target
        return Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) < 0.02
      }, target)
    }
    await face(2.678)
    await page.keyboard.press('b')
    await page.waitForFunction(() => {
      const book = window.tourCameraCapture.current?.skillHunter
      return book?.bookmark === 'clone' && book.ribbon === 'placed' && !book.turning
    })
    await page.keyboard.press('Shift+h')
    await expect(
      page.getByText('Get close enough to touch the original with your left hand.').first(),
    ).toBeVisible()
    await walkTour(page, [
      // Round the lounger before entering the one-metre aisle beside the bar.
      { label: 'clear of the lounger', at: [-150.75, 6.25], tolerance: 0.08 },
      { label: 'touching distance from the counter', at: [-150.75, 9.3], tolerance: 0.08 },
    ])
    await face(Math.PI / 2)
    await page.keyboard.press('Shift+h')
    await page.waitForFunction(
      () =>
        window.tourCameraCapture.frames.some(
          (frame) => frame.galleryFake === 'contact' && frame.galleryCopyCount === 1,
        ),
      undefined,
      { timeout: 20_000 },
    )
    const order = await page.evaluate(() => {
      const frames = window.tourCameraCapture.frames
      return {
        closedBeforeCopy: frames.some(
          (frame) =>
            frame.galleryFake === 'reaching' &&
            frame.skillHunter?.coverOpen === 0 &&
            !frame.galleryCopyCount,
        ),
        copiedBeforeContact: frames.some(
          (frame) =>
            ['closing', 'reaching'].includes(frame.galleryFake ?? '') && !!frame.galleryCopyCount,
        ),
      }
    })
    expect(order.closedBeforeCopy).toBe(true)
    expect(order.copiedBeforeContact).toBe(false)
    await page.mouse.up()
  },
)

test(
  'the Black Voice bookmark plants the antenna before walking without input',
  { tag: '@keyboard' },
  async ({ page }) => {
    test.slow()
    await openBookmarkTour(
      page,
      '/tour?world=free&space=tier-3-observation-deck&mangaView=observation-deck-panorama&hatsu=double-face&double-face=gallery-autopilot',
    )
    await advanceUntil(
      page,
      () => window.tourCameraCapture.current?.skillHunter?.bookmark === 'puppet',
    )
    await page.keyboard.press('t')
    await advanceUntil(
      page,
      () => window.tourCameraCapture.current?.skillHunter?.ribbon === 'placed',
    )
    await page.keyboard.press('Shift+h')
    await advanceUntil(page, () => {
      const capture = window.tourCameraCapture
      const origin = capture.frames.find((frame) => frame.blackVoice === 'raising')
      const walking = capture.current
      return (
        origin !== undefined &&
        walking?.blackVoice === 'automatic' &&
        Math.hypot(walking.at[0] - origin.at[0], walking.at[1] - origin.at[1]) > 1
      )
    })

    const stages = await page.evaluate(() => {
      const frames = window.tourCameraCapture.frames
      return {
        raising: frames.findIndex((frame) => frame.blackVoice === 'raising'),
        planting: frames.findIndex((frame) => frame.blackVoice === 'planting'),
        contact: frames.findIndex((frame) => frame.blackVoice === 'contact'),
        automatic: frames.findIndex((frame) => frame.blackVoice === 'automatic'),
        aura: frames.findIndex((frame) => frame.blackVoiceAura),
      }
    })
    expect(stages.raising).toBeGreaterThanOrEqual(0)
    expect(stages.planting).toBeGreaterThan(stages.raising)
    expect(stages.contact).toBeGreaterThan(stages.planting)
    expect(stages.automatic).toBeGreaterThan(stages.contact)
    expect(stages.aura).toBe(stages.contact)
    await page.mouse.up()
  },
)

test(
  'the Convert Hands mirror reflects the visitor’s exchanged appearance',
  { tag: '@keyboard' },
  async ({ page }) => {
    test.slow()
    await installTourCameraCapture(page)
    await page.addInitScript((key) => localStorage.setItem(key, 'true'), TOUR_AWAKENING_STORAGE_KEY)
    await page.goto(
      '/tour?world=free&space=tier-1-king-living-quarters-living&mangaView=nasubi-living-landscape&hatsu=double-face&double-face=hands-sun-moon',
    )
    await engageTourDrag(page)
    await page.keyboard.press('t')
    await page.waitForFunction(
      () => window.tourCameraCapture.current?.skillHunter?.bookmark === 'identity-swap',
    )
    await walkTour(page, [{ label: 'the salon mirror', at: [-1.42, 3.8], tolerance: 0.13 }])
    const aim = async (target: [number, number]) => {
      const frameCount = await page.evaluate(
        ({ target, sensitivity }) => {
          const current = window.tourCameraCapture.current!
          const angle = Math.atan2(current.at[0] - target[0], current.at[1] - target[1])
          const error = Math.atan2(Math.sin(angle - current.yaw), Math.cos(angle - current.yaw))
          document.querySelector('#tour-stage-container canvas')!.dispatchEvent(
            new MouseEvent('mousemove', {
              bubbles: true,
              movementX: Math.round(-error / sensitivity),
            }),
          )
          return window.tourCameraCapture.frames.length
        },
        { target, sensitivity: LOOK_SENSITIVITY },
      )
      await page.waitForFunction(
        (count) => window.tourCameraCapture.frames.length >= count + 8,
        frameCount,
      )
    }

    const reflection = () =>
      page.evaluate(() => {
        const frame = window.tourCameraCapture.current
        return { identity: frame?.reflectedIdentity, book: frame?.reflectedBook }
      })
    await aim([0.85, 3.8])
    await expect.poll(reflection).toEqual({ identity: 'chrollo-lucilfer', book: true })
    await aim([-3.2, 2.15])
    await page.keyboard.press('Shift+h')
    await page.waitForFunction(() => window.tourCameraCapture.current?.convertHands === 'missed')
    expect(
      await page.evaluate(() => window.tourCameraCapture.current?.convertedWith),
    ).toBeUndefined()
    await walkTour(page, [
      { label: 'within arm’s reach of Halkenburg', at: [-2.64, 2.79], tolerance: 0.095 },
    ])
    await aim([-3.2, 2.15])
    await page.keyboard.press('Shift+h')
    await page.waitForFunction(
      () => window.tourCameraCapture.current?.convertedWith === 'prince-halkenburg',
    )
    const sequence = await page.evaluate(() => {
      const frames = window.tourCameraCapture.frames
      return {
        markedBefore: frames.some(
          (frame) => frame.convertHands === 'marked' && !frame.convertedWith,
        ),
        contact: frames.findIndex((frame) => frame.convertHands === 'contact'),
        exchanged: frames.findIndex((frame) => frame.convertedWith === 'prince-halkenburg'),
      }
    })
    expect(sequence.markedBefore).toBe(true)
    expect(sequence.contact).toBeGreaterThanOrEqual(0)
    expect(sequence.exchanged).toBeGreaterThanOrEqual(sequence.contact)
    await walkTour(page, [{ label: 'back to the mirror', at: [-0.81, 3.8], tolerance: 0.12 }])
    await aim([0.85, 3.8])
    await expect.poll(reflection).toEqual({ identity: 'prince-halkenburg', book: true })
    await page.waitForFunction(
      () => window.tourCameraCapture.current?.skillHunter?.ribbon === 'placed',
    )
    await page.keyboard.press('b')
    await page.waitForFunction(() => {
      const frame = window.tourCameraCapture.current
      return frame?.skillHunter?.turning && frame.reflectedPageTurning
    })
    await page.mouse.up()
  },
)

test(
  'Lovely Ghostwriter writes all four lines from the bookmarked page in POV',
  { tag: '@keyboard' },
  async ({ page }) => {
    test.slow()
    await openBookmarkTour(
      page,
      '/tour?world=free&space=tier-1-banquet-hall&mangaView=banquet-inaugural-hall&hatsu=double-face&double-face=ghostwriter-cloth',
    )
    await page.keyboard.press('t')
    await advanceUntil(page, () => {
      const book = window.tourCameraCapture.current?.skillHunter
      return book?.bookmark === 'prophecy' && book.ribbon === 'placed' && !book.turning
    })

    await page.evaluate(
      ({ target, sensitivity }) => {
        const yaw = window.tourCameraCapture.current!.yaw
        document.querySelector('#tour-stage-container canvas')!.dispatchEvent(
          new MouseEvent('mousemove', {
            bubbles: true,
            movementX: Math.round((yaw - target) / sensitivity),
          }),
        )
      },
      { target: 0.313, sensitivity: LOOK_SENSITIVITY },
    )
    await advanceUntil(
      page,
      () => Math.abs((window.tourCameraCapture.current?.yaw ?? 0) - 0.313) < 0.01,
    )
    await page.keyboard.press('Shift+h')
    await advanceUntil(page, () => window.tourCameraCapture.current?.ghostwriter?.written === 4)
    const writing = await page.evaluate(() =>
      window.tourCameraCapture.frames.flatMap((frame) =>
        frame.ghostwriter ? [frame.ghostwriter.written] : [],
      ),
    )
    expect([...new Set(writing)]).toEqual([0, 1, 2, 3, 4])
    await page.mouse.up()
  },
)
