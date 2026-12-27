module.exports = async function capture(i) {
  const { rows, frames: _frames, showCase, setup } = window.qa
  const record = window.building ? { ...window.timeline[i] } : window.timeline[i],
    ref = record.base,
    n = record.n,
    key = record.ref
  const start = rows.findIndex((row) => row[0] === ref),
    file = rows[start][1]
  showCase(start, true)
  const render = file ? setup(start, n, record) : null
  if (window.measure) {
    if (!render) return []
    for (let j = 0; j < n; j++) render(j / (n - 1))
    return window.building ? [] : window.stats
  }
  const c = document.createElement('canvas')
  c.width = 1280
  c.height = 720
  const ctx = c.getContext('2d')
  const small = document.createElement('canvas')
  small.width = 224
  small.height = 126
  const parts = []
  let error,
    count = 0
  const enc = new VideoEncoder({
    output(chunk) {
      const a = new Uint8Array(chunk.byteLength)
      chunk.copyTo(a)
      parts.push(a)
      count++
    },
    error: (e) => (error = e.message),
  })
  enc.configure({
    codec: 'avc1.420028',
    width: 1280,
    height: 720,
    bitrate: 6800000,
    framerate: record.fps || 24,
    latencyMode: 'realtime',
    avc: { format: 'annexb' },
  })
  const lines = record.en
    ? {
        'P63.01': ['Six weeks after Kurapika left,', 'a traveler found the Kurta village.'],
        'P63.02': ['All 128 villagers had been killed.'],
        'P63.03': ['The scarlet eyes of the Kurta', 'had been taken.'],
        'P63.04': ['“We accept everything you leave us.', 'But take nothing from us.”'],
      }[ref] || []
    : {
        'P12.07': [
          'À le voir si satisfait, on croirait presque',
          'qu’il a écrit ce livre lui-même.',
        ],
        'P63.01': [
          'Six semaines après le départ de Kurapika,',
          'une voyageuse découvre le village des Kurta.',
        ],
        'P63.02': ['Les 128 habitants ont été massacrés.'],
        'P63.03': ['Les yeux écarlates des membres du clan', 'ont été dérobés.'],
        'P63.04': [
          '« Nous acceptons tout ce que vous nous laissez.',
          'Mais ne nous prenez rien. »',
        ],
      }[ref] || []
  for (let j = 0; j < n; j++) {
    const u = j / (n - 1)
    let src = render ? render(u) : c
    if (!file) {
      ctx.globalAlpha = 1
      ctx.fillStyle = '#08090c'
      ctx.fillRect(0, 0, 1280, 720)
      ctx.globalAlpha = Math.min(1, j / 12, (n - 1 - j) / 12)
      ctx.textAlign = 'center'
      if (ref === 'P63.04') {
        ctx.font = '20px Georgia'
        ctx.fillStyle = '#d5b688'
        ctx.fillText(
          record.en
            ? 'MESSAGE FOUND ON THE ELDER’S BODY'
            : 'MESSAGE RETROUVÉ SUR LE CORPS DU DOYEN',
          640,
          258,
        )
      }
      ctx.font = '40px Georgia'
      ctx.fillStyle = '#f9f4e9'
      lines.forEach((s, k) => ctx.fillText(s, 640, 374 + (k - (lines.length - 1) / 2) * 57))
    }
    if (key === 'P62.03' && u > 0.3) {
      ctx.globalAlpha = 1
      ctx.drawImage(src, 0, 0)
      ctx.fillStyle = 'rgba(8,9,12,' + Math.min(1, (u - 0.3) * 1.6) + ')'
      ctx.fillRect(0, 0, 1280, 720)
      src = c
    }
    if (window.cut && file) {
      const all = record.caption.split(' ~ ')
      const index = Math.min(all.length - 1, Math.floor(u * all.length))
      const cap = all[index]
      const local = j - (index * n) / all.length,
        duration = n / all.length
      ctx.globalAlpha = 1
      if (src !== c) ctx.drawImage(src, 0, 0)
      src = c
      if (record.rejet) {
        const t = (record.start + j) / 24
        const rise = (a, b) => {
          const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
          return x * x * (3 - 2 * x)
        }
        const fear =
          record.retour === 'exil'
            ? 0.67 * rise(37, 39.6) * (1 - rise(42.4, 44.1))
            : Math.max(
                rise(7.7, 8.75) * (1 - rise(10.47, 12.9)),
                rise(26.55, 27.88) * (1 - rise(29.24, 32.4)),
              )
        if (fear > 0) {
          const frame = ctx.getImageData(0, 0, c.width, c.height),
            p = frame.data
          for (let k = 0; k < p.length; k += 4) {
            const r = p[k],
              g = p[k + 1],
              b = p[k + 2],
              grey = 0.23 * r + 0.65 * g + 0.12 * b
            const red = Math.max(0, Math.min(1, (r - 1.42 * g - 21) / 78)) * Math.min(1, r / 130)
            const f = fear * (1 - red)
            p[k] = r + f * (0.54 * grey - r) + fear * red * 47
            p[k + 1] = g + f * (0.64 * grey - g) - fear * red * 24
            p[k + 2] = b + f * (0.72 * grey + 5 - b) - fear * red * 19
          }
          ctx.putImageData(frame, 0, 0)
          const shade = ctx.createRadialGradient(640, 350, 112, 640, 350, 730)
          shade.addColorStop(0, 'rgba(3,5,12,0)')
          shade.addColorStop(1, 'rgba(3,5,12,' + 0.93 * fear + ')')
          ctx.fillStyle = shade
          ctx.fillRect(0, 0, 1280, 720)
        }
      }
      const first = [
        'P03.05',
        'P05.01',
        'P09.02-B',
        'P11.01',
        'P17.01',
        'P26.06',
        'P27.05',
        'P27.07',
        'P30.01',
        'P54.07',
        'P55.08',
        'P55.07',
        'P56.03-A',
        'P58.01',
        'P63.03-A',
      ]
      const last = [
        'P11.02',
        'P10.05',
        'P15.02',
        'P26.02',
        'P28.04',
        'P53.06',
        'P55.11',
        record.retour === 'elder' && record.start >= 65 * 24 ? 'foret-58' : 'P57.07',
        'P63.03-A',
      ]
      const dark = Math.max(
        first.includes(window.v32 ? key : ref) ? 1 - j / (ref === 'P03.05' ? 36 : 14) : 0,
        last.includes(window.v32 ? key : ref) ? 1 - (n - 1 - j) / 19 : 0,
        0,
      )
      if (dark) {
        ctx.fillStyle = 'rgba(8,9,12,' + dark + ')'
        ctx.fillRect(0, 0, 1280, 720)
      }
      if (cap && (!record.en || cap.startsWith('@'))) {
        const place = cap.startsWith('@')
        const text = place ? [cap.slice(1)] : cap.split('|')
        ctx.globalAlpha = Math.max(
          0,
          Math.min(
            1,
            (local - Math.min(20, duration * 0.13)) / (place ? 14 : 4),
            (duration - Math.min(23, duration * 0.16) - local) / (place ? 15 : 5),
          ),
        )
        const grad = ctx.createLinearGradient(0, 525, 0, 720)
        grad.addColorStop(0, 'rgba(0,0,0,0)')
        grad.addColorStop(1, 'rgba(0,0,0,.69)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 525, 1280, 195)
        ctx.textAlign = place ? 'left' : 'center'
        ctx.font = place ? 'italic 36px Georgia' : '500 36px Helvetica Neue, Arial'
        ctx.save()
        ctx.shadowBlur = 6
        ctx.shadowColor = '#080909'
        ctx.shadowOffsetY = 2
        ctx.fillStyle = '#fffaf1'
        ctx.strokeStyle = 'rgba(0,0,0,.68)'
        ctx.lineWidth = 3
        ctx.lineJoin = 'round'
        text.forEach((line, k) => {
          const y = 653 - (text.length - k - 1) * 46
          ctx.strokeText(line, place ? 80 : 640, y, 1120)
          ctx.fillText(line, place ? 80 : 640, y, 1120)
        })
        ctx.restore()
        ctx.globalAlpha = 1
      }
    }
    if (j === Math.floor(n / 2)) small.getContext('2d').drawImage(src, 0, 0, 224, 126)
    const f = new VideoFrame(src, {
      timestamp: Math.round((j * 1e6) / (record.fps || 24)),
      duration: Math.round(1e6 / (record.fps || 24)),
    })
    enc.encode(f, { keyFrame: !j || j % 96 === 0 })
    f.close()
    if (enc.encodeQueueSize > 8)
      await new Promise((r) => enc.addEventListener('dequeue', r, { once: true }))
    if (error) throw Error(error)
  }
  await enc.flush()
  enc.close()
  if (count !== n) throw Error(ref + ' ' + count + '/' + n)
  const data = await new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.readAsDataURL(new Blob(parts))
  })
  return [data, small.toDataURL('image/jpeg', 0.91).split(',')[1]]
}
