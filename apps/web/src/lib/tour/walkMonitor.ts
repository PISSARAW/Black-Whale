import type { Ship } from './blueprint'
import { inspectSpace, stalled, walkAudit, type WalkSample } from './walkAudit'
import type { Vec2 } from './types'

export function mountMonitor(ship: Ship, parent: HTMLElement) {
  const box = document.createElement('details')
  box.style.cssText =
    'position:absolute;top:8rem;left:1rem;background:#101926ed;color:white;z-index:45;padding:8px;max-width:90%;pointer-events:auto;font:12px monospace'
  box.innerHTML =
    '<summary>Diagnostic Tour</summary><canvas width="300" height="230" style="max-width:100%"></canvas><div>Blanc murs · jaune mobilier · vert portes<br>Violet liaisons · bleu apparition · rouge joueur</div><pre></pre><button type="button">Exporter JSON</button>'
  parent.append(box)
  const ctx = box.querySelector('canvas')!.getContext('2d')!
  const log: (WalkSample & { time: string })[] = []
  let last = -Infinity,
    drawAt = -Infinity
  let row: ReturnType<typeof inspectSpace> | undefined
  box.querySelector('button')!.onclick = () => {
    const blob = new Blob(
      [
        JSON.stringify({
          origin: 'tier-1-banquet-hall',
          scope: 'static graph only',
          rooms: walkAudit(ship),
          stalls: log,
        }),
      ],
      { type: 'application/json' },
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'tour-audit.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  function mark(at: Vec2, color: string) {
    ctx.fillStyle = color
    ctx.fillRect(at[0] - 0.3, at[1] - 0.3, 0.6, 0.6)
  }
  function line(points: Vec2[], color: string) {
    ctx.strokeStyle = color
    ctx.beginPath()
    for (const [x, z] of points) ctx.lineTo(x, z)
    ctx.stroke()
  }
  function sample(s: WalkSample) {
    const now = performance.now()
    if (stalled(s) && now - last > 500) {
      if (log.length >= 500) log.shift()
      log.push({ ...s, time: new Date().toISOString() })
      last = now
    }
    if (!box.open || now < drawAt) return
    drawAt = now + 100
    draw(s)
  }
  function draw(s: WalkSample) {
    const room = s.room && ship.spaces.get(s.room)
    if (!room) return
    if (row?.id !== room.id) row = inspectSpace(ship, room)
    const xs = room.footprint.map((p) => p[0]),
      zs = room.footprint.map((p) => p[1])
    const scale = Math.min(
      280 / (Math.max(...xs) - Math.min(...xs)),
      210 / (Math.max(...zs) - Math.min(...zs)),
    )
    ctx.resetTransform()
    ctx.clearRect(0, 0, 300, 230)
    ctx.translate(150, 115)
    ctx.scale(scale, scale)
    ctx.translate(
      -(Math.min(...xs) + Math.max(...xs)) / 2,
      -(Math.min(...zs) + Math.max(...zs)) / 2,
    )
    ctx.lineWidth = 1.5 / scale
    for (const w of row.walls) line([w.start, w.end], 'white')
    for (const f of row.furniture) line([...f.polygon, f.polygon[0]], '#fc4')
    for (const d of row.doors) line([d.start, d.end], '#4f8')
    for (const l of row.links) mark(l.at, '#d7f')
    mark(row.spawn, '#39f')
    mark(s.at, '#f43')
    box.querySelector('pre')!.textContent = [
      s.tier,
      room.id,
      s.at.map((x) => x.toFixed(2)).join(' / '),
      'Arrêts enregistrés ' + log.length,
      row.unsafe ? 'Apparition à vérifier' : '',
    ].join('\n')
  }
  return { sample, dispose: () => box.remove() }
}
