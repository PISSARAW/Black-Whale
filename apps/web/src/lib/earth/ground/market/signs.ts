import {
  CanvasTexture,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Group,
} from 'three'
import { trades, type Shop } from './plan'
export function signage(root: Group, shops: Shop[]) {
  const panels: Mesh<PlaneGeometry, MeshBasicMaterial>[] = []
  const plane = new PlaneGeometry(4.4, 1.05)
  for (const s of shops) {
    if (typeof document === 'undefined') break
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (!ctx) continue
    ctx.fillStyle = '#192e36'
    ctx.fillRect(0, 0, 512, 128)
    ctx.strokeStyle = '#e2b875'
    ctx.lineWidth = 4
    ctx.strokeRect(6, 6, 500, 116)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffe0a2'
    ctx.font = 'bold 54px serif'
    const [en, fr] = trades[s.trade]!
    ctx.fillText(fr, 256, 64, 480)
    ctx.font = '25px sans-serif'
    ctx.fillStyle = '#ecf2e5'
    ctx.fillText(en.toUpperCase(), 256, 102)
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    const panel = new Mesh(plane, new MeshBasicMaterial({ map, toneMapped: false }))
    panel.position.set(s.side * 4.2, 3.6, s.z)
    panel.rotation.y = (-s.side * Math.PI) / 2
    const indoor = panel.clone()
    indoor.position.set(s.side * 12.7, 2.25, s.z)
    root.add(panel, indoor)
    panels.push(panel)
  }
  return () => {
    plane.dispose()
    for (const p of panels) {
      p.material.map?.dispose()
      p.material.dispose()
    }
  }
}
