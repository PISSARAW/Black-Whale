import chapters from './dino-v524.json'
const plates = await Promise.all(
  ['dino-gravures', 'dino-temple'].map(async (name) => {
    const im = new Image()
    im.src = new URL('./' + name + '.png', import.meta.url).href
    await im.decode()
    return im
  }),
)
export function printPage(ctx, num) {
  const [title, i, story] = chapters[num],
    wide = i >= 4,
    img = plates[+wide]
  const w = img.width / (wide ? 1 : 2),
    h = img.height / 2
  ctx.fillStyle = '#ffefcf'
  ctx.fillRect(0, 0, 768, 960)
  ctx.strokeStyle = '#96683e'
  ctx.lineWidth = 2
  ctx.strokeRect(29, 29, 710, 902)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#863b27'
  ctx.font = 'bold 30px Georgia'
  ctx.fillText('D I N O   H U N T E R     ·     ' + (num + 1), 384, 75)
  ctx.fillStyle = '#271f1a'
  ctx.font = 'bold 45px Georgia'
  ctx.fillText(title, 384, 138, 645)
  const x = wide ? 59 : 184,
    y = 163,
    width = 768 - 2 * x,
    height = wide ? 325 : 400
  ctx.globalCompositeOperation = 'multiply'
  ctx.drawImage(
    img,
    wide ? 5 : (i % 2) * w + 5,
    (wide ? i - 4 : i >> 1) * h + 5,
    w - 10,
    h - 10,
    x,
    y,
    width,
    height,
  )
  ctx.globalCompositeOperation = 'source-over'
  ctx.strokeRect(x, y, width, height)
  ctx.textAlign = 'left'
  ctx.font = '36px Georgia'
  let row = '',
    b = y + height + 54
  for (const word of story.split('\n')[0].split(' ')) {
    if (ctx.measureText(row + word).width > 634) {
      ctx.fillText(row, 66, b)
      row = ''
      b += 45
    }
    row += word + ' '
  }
  ctx.fillText(row, 66, b)
  ctx.fillStyle = '#873f2a'
  ctx.font = 'italic 25px Georgia'
  ctx.textAlign = 'center'
  ctx.fillText('—  ' + (num + 1) + '  —', 384, 903)
}
