export function drawPaper({ T, mesh, PI, sin, v }) {
  function sheet(kind, w, h) {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 960
    const ctx = canvas.getContext('2d'),
      map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const m = mesh(new T.PlaneGeometry(w, h), 0xffffff)
    m.material.map = map
    m.material.side = T.FrontSide
    const back = mesh(m.geometry, 0xf6e6c6, m)
    back.material.side = T.BackSide
    back.position.z = -0.0005
    m.rotation.x = -PI / 2
    const ink = '#253e4a',
      red = '#a24b35',
      green = '#508977'
    const text = (...[x, y, str, size = 31, c = ink]) => {
      ctx.fillStyle = c
      ctx.font = 'bold ' + size + 'px Georgia'
      ctx.fillText(str, x, y)
    }
    const line = (...[x, y, X, Y, c, l = 3]) => {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(X, Y)
      ctx.lineWidth = l
      ctx.strokeStyle = c
      ctx.stroke()
    }
    ctx.fillStyle = '#ffefc9'
    ctx.fillRect(0, 0, 768, 960)
    ctx.strokeStyle = '#c39855'
    ctx.lineWidth = 4
    ctx.strokeRect(26, 26, 716, 908)
    text(
      66,
      109,
      ['THE ROAD NORTH', 'TRAVEL NOTES', 'I   /   ANSWER IN FRENCH', 'II   /   THE WORLD'][kind],
      43,
    )
    line(65, 139, 700, 139, red, 6)
    const _paths = []
    if (kind === 0 || kind === 3) {
      text(67, 207, kind === 3 ? 'How can you cross the river?' : 'Follow the river upstream.', 34)
      ctx.fillStyle = '#ded9a5'
      ctx.fillRect(66, 247, 635, 421)
      for (let j = 0; j < 52; j++) {
        const x = 94 + ((j * 147) % 568),
          y = 289 + ((j * 91) % 323)
        if (Math.abs(x - 370) < 114) continue
        ctx.fillStyle = j % 3 ? green : '#8b9a65'
        ctx.beginPath()
        ctx.moveTo(x - 13, y)
        ctx.lineTo(x, y - 34)
        ctx.lineTo(x + 13, y)
        ctx.fill()
      }
      for (let i = 0; i < 420; i++) {
        const x = 370 + sin(i * 0.018) * 61
        line(x - 52, 247 + i, x + 52, 247 + i, '#699ba0', 2)
      }
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = '#817865'
        ctx.beginPath()
        ctx.ellipse(255 + i * 21, 493 + sin(i) * 10, 9, 6, 0, 0, 2 * PI)
        ctx.fill()
      }
      for (let i = 0; i < 10; i++) line(368 + i * 14, 305, 368 + i * 14, 338, '#925735', 10)
      text(
        75,
        741,
        kind === 3 ? 'A   By bridge         B   By ferry' : 'pont     /     bac     /     gué',
        33,
      )
      text(75, 801, kind === 3 ? 'Other observations' : 'Ask for directions', 27, red)
      line(75, 883, 694, 883, '#ba9b69', 2)
    } else {
      const questions = [
        'A greeting',
        'Asking for water',
        'Asking for directions',
        'Finding a doctor',
        'Asking for help',
        'Saying thank you',
      ]
      for (let i = 0; i < 6; i++) {
        const y = 208 + 120 * i
        text(62, y, i + 1 + '    ' + questions[i], 29, red)
        line(89, y + 66, 694, y + 66, '#c7ae88', 2)
        if (kind === 1)
          text(
            93,
            y + 53,
            [
              'Bonjour.',
              'De l’eau, s’il vous plaît.',
              'Quel chemin prendre ?',
              'Où est le médecin ?',
              'Aidez-moi.',
              'Merci.',
            ][i],
            33,
          )
      }
    }
    if (kind === 1) {
      ctx.fillStyle = '#ffefc9'
      ctx.fillRect(92, 763, 560, 39)
      ctx.fillRect(92, 883, 560, 39)
    }
    const base = ctx.getImageData(0, 0, 768, 960)
    const answers =
      kind === 2
        ? ['Bonjour', 'De l’eau, svp', 'Quel chemin ?', 'Où est le docteur ?', 'Aidez-moi', 'Merci']
        : kind === 1
          ? ['Aidez-moi', 'Merci']
          : ['Par le gué']
    // The ink front and the physical nib share one clock, including pen lifts.
    function pen(p) {
      ctx.putImageData(base, 0, 0)
      ctx.font = 'italic 40px Georgia'
      ctx.fillStyle = '#253e57'
      const u = Math.min(answers.length - 0.000001, Math.max(0, p * answers.length))
      const row = Math.floor(u),
        phase = u - row
      const margin = 102,
        y = (i) => (kind === 2 ? 260 + 120 * i : kind === 1 ? 780 + 120 * i : 865)
      const len = (i) => Math.min(545, ctx.measureText(answers[i]).width)
      const f = Math.min(1, phase / 0.78),
        lift = Math.max(0, (phase - 0.78) / 0.22)
      const move = lift * lift * (3 - 2 * lift),
        next = Math.min(answers.length - 1, row + 1)
      for (let i = 0; i <= row; i++) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(margin - 5, y(i) - 42, i === row ? 5 + f * (len(i) + 4) : 562, 60)
        ctx.clip()
        ctx.fillText(answers[i], margin, y(i), 545)
        ctx.restore()
      }
      map.needsUpdate = true
      const x = margin + len(row) * f * (next === row ? 1 : 1 - move)
      const py = y(row) + (y(next) - y(row)) * move - 9 + 8 * sin(f * answers[row].length * PI * 2)
      return m.localToWorld(
        v((x / 768 - 0.5) * w, (0.5 - py / 960) * h, 0.003 + 0.024 * sin(PI * lift)),
      )
    }
    return { m, pen }
  }
  return { sheet }
}
