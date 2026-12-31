import { flushSync, mount, unmount, type Component } from 'svelte'
import Overview from '$lib/assets/maps/black-whale-overview.svelte'
import type { Point } from '../../../src/lib/scenery/arena/types'
import { paintedPlane, paintedTexture } from './setDecor'

export async function svgImage(
  asset: Component,
  frame: { viewBox: string; width: number; height: number },
) {
  const host = document.createElement('div')
  const component = mount(asset, { target: host })
  try {
    flushSync()
    const section = host.querySelector('svg')!.cloneNode(true) as SVGSVGElement
    section.setAttribute('viewBox', frame.viewBox)
    section.setAttribute('width', String(frame.width))
    section.setAttribute('height', String(frame.height))
    section.style.color = '#fffff0'
    const markup = new XMLSerializer().serializeToString(section)
    const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }))
    try {
      const image = new Image()
      image.src = url
      await image.decode()
      return image
    } finally {
      URL.revokeObjectURL(url)
    }
  } finally {
    await unmount(component)
  }
}

export function sectionImage(wide = false) {
  const width = wide ? 1030 : 976
  return svgImage(Overview, { viewBox: `16 44 ${width} 496`, width, height: 496 })
}

export async function whaleScreen(at: Point, wide = false) {
  const section = await sectionImage(wide)
  const map = paintedTexture([1176, 568], (c) => {
    c.fillStyle = '#101b2b'
    c.fillRect(0, 0, 1176, 568)
    const h = (1040 * section.height) / section.width
    c.drawImage(section, 68, (568 - h) / 2, 1040, h)
    c.fillStyle = '#e4c970'
    c.font = '600 24px system-ui'
    c.fillText('BLACK WHALE 01', 93, 65)
    c.strokeStyle = '#4c5f67'
    c.lineWidth = 2
    c.strokeRect(20, 19, 1136, 530)
  })
  const screen = paintedPlane([1.98, 0.95], at, map)
  screen.name = 'black-whale-overview:/ship'
  return screen
}
