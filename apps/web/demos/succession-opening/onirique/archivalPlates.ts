const columns = 3
const rows = 3
const width = 1920
const height = 720
const frameCount = 58

export const unmaskedPlateCut = 2265

const sheets = [
  new URL('./plates/hisoka-unmasked-hd-0.webp', import.meta.url),
  new URL('./plates/hisoka-unmasked-hd-1.webp', import.meta.url),
  new URL('./plates/hisoka-unmasked-hd-2.webp', import.meta.url),
  new URL('./plates/hisoka-unmasked-hd-3.webp', import.meta.url),
  new URL('./plates/hisoka-unmasked-hd-4.webp', import.meta.url),
  new URL('./plates/hisoka-unmasked-hd-5.webp', import.meta.url),
  new URL('./plates/hisoka-unmasked-hd-6.webp', import.meta.url),
].map((url) => {
  const image = new Image()
  image.src = url.href
  return image
})

export const platesReady = Promise.all(sheets.map((sheet) => sheet.decode()))

export function drawPlate(context: CanvasRenderingContext2D, frame: number) {
  // The frames were interpolated from the supplied video before packing.
  const index = Math.min(frame, frameCount - 1)
  const cellCount = columns * rows
  const cell = index % cellCount
  const x = (cell % columns) * width
  const y = Math.floor(cell / columns) * height
  const { width: outWidth, height: outHeight } = context.canvas
  const inset = Math.min(20, Math.max(0, frame - 47) * 0.9)
  context.drawImage(
    sheets[Math.floor(index / cellCount)],
    x + inset,
    y + inset * 0.4,
    width - 2 * inset,
    height - 0.8 * inset,
    0,
    0,
    outWidth,
    outHeight,
  )
}
