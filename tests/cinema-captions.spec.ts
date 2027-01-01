import { expect, test, type CDPSession, type Locator, type Page } from 'playwright/test'

const pilots = ['hisoka-vs-chrollo', 'silent-majority', 'morenas-game'] as const
const languages = { fr: 'Français', en: 'English' }
const captionsControl = /closed captions|subtitles|sous.titres/i
const overflowControl = /more (?:media )?controls|plus de commandes multimédias/i

async function focusedMediaControl(session: CDPSession) {
  // Chromium native media controls live in a user-agent shadow root.
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  return nodes.find(
    (node) =>
      node.role?.value !== 'RootWebArea' &&
      node.properties?.some(({ name, value }) => name === 'focused' && value.value === true),
  )?.name?.value as string | undefined
}

async function focusWithKeys(
  page: Page,
  session: CDPSession,
  options: { key: 'Tab' | 'ArrowDown'; name: RegExp },
) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const focused = await focusedMediaControl(session)
    if (focused && options.name.test(focused)) return focused
    await page.keyboard.press(options.key)
  }
  throw new Error(`The keyboard did not reach ${options.name}`)
}

async function enableCaptions(page: Page, video: Locator, language: keyof typeof languages) {
  const session = await page.context().newCDPSession(page)
  try {
    // Keep the entire player in view so Chromium does not close its menu when the page scrolls.
    await video.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
    await video.focus()
    await focusWithKeys(page, session, { key: 'Tab', name: /^(play|lire)$/i })
    await page.keyboard.press('Enter')
    await expect
      .poll(() => video.evaluate((node) => (node as HTMLVideoElement).currentTime))
      .toBeGreaterThan(0.1)
    await page.keyboard.press('Enter')
    await video.focus()
    const control = await focusWithKeys(page, session, {
      key: 'Tab',
      name: new RegExp(`${captionsControl.source}|${overflowControl.source}`, 'i'),
    })
    await page.keyboard.press('Enter')
    if (overflowControl.test(control)) {
      await focusWithKeys(page, session, { key: 'ArrowDown', name: captionsControl })
      await page.keyboard.press('Enter')
    }
    await focusWithKeys(page, session, {
      key: 'ArrowDown',
      name: new RegExp(languages[language], 'i'),
    })
    await page.keyboard.press('Enter')
  } finally {
    await session.detach()
  }
}

type CueTiming = { start: number; end: number }

async function playThroughEdge(video: Locator, cue: CueTiming, entering: boolean) {
  return video.evaluate(
    async (node, { cue, entering }) => {
      const media = node as HTMLVideoElement
      const track = Array.from(media.textTracks).find((candidate) => candidate.mode === 'showing')!
      const includesCue = () =>
        Array.from(track.activeCues ?? []).some(
          ({ startTime, endTime }) => startTime === cue.start && endTime === cue.end,
        )
      const boundary = entering ? cue.start : cue.end
      const lead = Math.min(0.35, (cue.end - cue.start) / 2)
      const seeked = new Promise<void>((resolve) =>
        media.addEventListener('seeked', () => resolve(), { once: true }),
      )
      media.currentTime = Math.max(0, boundary - lead)
      await seeked
      const before = includesCue()
      const time = new Promise<number>((resolve, reject) => {
        const onCueChange = () => {
          if (includesCue() !== entering) return
          clearTimeout(timeout)
          track.removeEventListener('cuechange', onCueChange)
          resolve(media.currentTime)
        }
        const timeout = setTimeout(() => {
          track.removeEventListener('cuechange', onCueChange)
          reject(new Error(`Caption cue did not cross ${boundary} s while playing`))
        }, 5000)
        track.addEventListener('cuechange', onCueChange)
        void media.play().catch(reject)
      })
      try {
        return { before, time: await time }
      } finally {
        media.pause()
      }
    },
    { cue, entering },
  )
}

for (const slug of pilots) {
  for (const language of ['fr', 'en'] as const) {
    test(
      `activates ${language} captions by keyboard and plays their first and last boundaries for ${slug}`,
      { tag: '@chromium-keyboard' },
      async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 840 })
        const prefix = language === 'fr' ? '/fr' : ''
        await page.goto(`${prefix}/cinema/${slug}`, { waitUntil: 'domcontentloaded' })
        const video = page.locator('#watch video')
        await expect(video.locator('source')).toHaveAttribute('src', `/cinema-media/${slug}.mp4`)
        await expect(video.locator('track')).toHaveCount(2)
        await expect(video.locator(`track[srclang="${language}"]`)).toHaveAttribute(
          'src',
          `/cinema-media/${slug}.${language}.vtt`,
        )

        await enableCaptions(page, video, language)
        const selected = video.locator(`track[srclang="${language}"]`)
        await expect
          .poll(() => selected.evaluate((node) => (node as HTMLTrackElement).track.mode))
          .toBe('showing')
        await expect
          .poll(() =>
            selected.evaluate((node) => (node as HTMLTrackElement).track.cues?.length ?? 0),
          )
          .toBeGreaterThan(1)
        const cues = await selected.evaluate((node) =>
          Array.from((node as HTMLTrackElement).track.cues ?? [], ({ startTime, endTime }) => ({
            start: startTime,
            end: endTime,
          })),
        )
        const first = cues[0]!
        const last = cues.at(-1)!
        const duration = await video.evaluate((node) => (node as HTMLVideoElement).duration)
        expect(last.end).toBeLessThanOrEqual(duration)

        if (first.start > 0) {
          const onset = await playThroughEdge(video, first, true)
          expect(onset.before).toBe(false)
          expect(Math.abs(onset.time - first.start)).toBeLessThan(0.3)
        } else {
          const firstEnd = await playThroughEdge(video, first, false)
          expect(firstEnd.before).toBe(true)
          expect(Math.abs(firstEnd.time - first.end)).toBeLessThan(0.3)
        }
        const lastOnset = await playThroughEdge(video, last, true)
        expect(lastOnset.before).toBe(false)
        expect(Math.abs(lastOnset.time - last.start)).toBeLessThan(0.3)
        const lastEnd = await playThroughEdge(video, last, false)
        expect(lastEnd.before).toBe(true)
        expect(Math.abs(lastEnd.time - last.end)).toBeLessThan(0.3)
      },
    )
  }
}
