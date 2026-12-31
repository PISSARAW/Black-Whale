import { expect, test } from 'playwright/test'

test('Arena audio starts from a gesture and follows a rush into range', async ({
  page,
  isMobile,
}) => {
  test.slow()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (args[2] === 0.86) document.documentElement.dataset.breath = 'yes'
      return start.apply(this, args)
    }
    const play = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      if (this.type === 'triangle' && this.frequency.value === 110)
        document.documentElement.dataset.duelNote = 'yes'
      return play.apply(this, args)
    }
    const room = Object.getOwnPropertyDescriptor(ConvolverNode.prototype, 'buffer')!
    Object.defineProperty(ConvolverNode.prototype, 'buffer', {
      ...room,
      set(buffer) {
        if (buffer) document.documentElement.dataset.room = 'yes'
        room.set!.call(this, buffer)
      },
    })
  })
  await page.goto('/arena?play=1&terrain=tier-3-observation-deck')
  const enter = page.getByRole('button', { name: 'Enter the arena' })
  await expect(enter).toBeVisible({ timeout: 45000 })
  const html = page.locator('html')
  await expect(html).not.toHaveAttribute('data-breath', 'yes')
  await enter.click()
  await expect(page.locator('canvas[aria-label][tabindex="0"]')).toBeVisible({ timeout: 45000 })
  await expect(html).toHaveAttribute('data-room', 'yes')
  await expect(html).not.toHaveAttribute('data-duel-note', 'yes')
  if (isMobile) await page.getByRole('button', { name: /Rush/ }).tap()
  else await page.keyboard.press('KeyF')
  await expect(html).toHaveAttribute('data-breath', 'yes')
  await expect(html).toHaveAttribute('data-duel-note', 'yes')
  expect(errors).toEqual([])
})

test('Arena audio honours a saved mute until the player turns it on', async ({
  page,
  isMobile,
}) => {
  test.slow()
  await page.addInitScript(() => localStorage.setItem('black-whale:tour-sound', 'off'))
  await page.goto('/arena?play=1')
  await page.getByRole('button', { name: 'Enter the arena' }).click()
  const restore = page.getByRole('button', { name: /Hear the walk/ })
  await expect(restore).toHaveAttribute('aria-pressed', 'false', { timeout: 45000 })
  if (isMobile) await restore.tap({ timeout: 10000 })
  else await restore.click({ timeout: 10000 })
  const silence = page.getByRole('button', { name: 'Silence the walk' })
  await expect(silence).toHaveAttribute('aria-pressed', 'true')
  const levels = page.getByRole('button', { name: 'Levels', exact: true })
  await levels.click({ timeout: 10000 })
  await expect(page.locator('.sound-controls input[type=range]')).toHaveCount(3)
  await levels.click({ timeout: 10000 })
  if (isMobile) await silence.tap({ timeout: 10000 })
  else await silence.click({ timeout: 10000 })
  await expect(restore).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => localStorage.getItem('black-whale:tour-sound'))).toBe('off')
})
