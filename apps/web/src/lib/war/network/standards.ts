import * as T from 'three'

const devices: Record<string, [string, string]> = {
  'mafia-char': ['#984833', 'C'],
  'mafia-xiyu': ['#206b69', 'X'],
  'mafia-heilly': ['#752337', 'H'],
  'kakin-royal-army': ['#403c6c', 'K'],
  'phantom-troupe': ['#332c42', ''],
  'woble-guard': ['#255974', 'XIV'],
  'class-envoys': ['#7a3d2c', ''],
  'justice-bureau': ['#345870', ''],
}

function crest(id: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 320
  const ink = canvas.getContext('2d')!
  const [field, mark] = devices[id] ?? ['#285465', 'K']
  ink.fillStyle = field
  ink.fillRect(0, 0, 256, 320)
  ink.strokeStyle = ink.fillStyle = '#ffdfa1'
  ink.lineWidth = 5
  ink.strokeRect(12, 10, 232, 298)
  ink.lineWidth = 2
  ink.strokeRect(20, 18, 216, 282)
  ink.translate(128, 156)
  ink.rotate(Math.PI / 4)
  ink.fillRect(-10, -10, 20, 20)
  ink.rotate(-Math.PI / 4)
  if (id === 'phantom-troupe') {
    for (let i = 0; i < 12; i++) {
      ink.rotate(Math.PI / 6)
      ink.stroke(new Path2D('M0 0 L-12 57 0 94'))
    }
    ink.beginPath()
    ink.ellipse(0, 12, 31, 45, 0, 0, Math.PI * 2)
    ink.fill()
  } else if (id === 'class-envoys') {
    ink.lineWidth = 9
    ink.stroke(
      new Path2D('M0 -46 Q-40 -69 -78 -54 V41 Q-35 33 0 57 Q35 33 78 41 V-54 Q40 -69 0 -46 V57'),
    )
  } else if (id === 'justice-bureau') {
    ink.lineWidth = 7
    ink.stroke(
      new Path2D(
        'M0 -80 V70 M-44 70 H44 M-75 -47 H75 M-51 -47 L-82 21 H-20 Z M51 -47 L82 21 H20 Z',
      ),
    )
  } else {
    ink.fillStyle = field
    ink.fillRect(-25, -25, 50, 50)
    ink.fillStyle = '#ffdfa1'
    ink.font = 'bold 98px Georgia'
    ink.textAlign = 'center'
    ink.fillText(mark, 0, 35)
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function standard(id: string) {
  const piece = new T.Group()
  const gold = new T.MeshStandardMaterial({ color: 0xe9bd69, metalness: 0.48, roughness: 0.32 })
  const staff = new T.Mesh(new T.CylinderGeometry(0.019, 0.024, 1, 14), gold)
  staff.position.set(-0.21, 0.5, 0)
  const tip = new T.Mesh(new T.OctahedronGeometry(0.055), gold)
  tip.scale.y = 1.6
  tip.position.set(-0.21, 1, 0)
  const cloth = new T.PlaneGeometry(0.54, 0.65, 20, 5)
  const pos = cloth.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getX(i) + 0.27
    pos.setXYZ(
      i,
      t - 0.205,
      pos.getY(i) + 0.58 - 0.095 * t + 0.025 * Math.sin(t * 12),
      0.065 * Math.sin(t * 13),
    )
  }
  cloth.computeVertexNormals()
  const flag = new T.Mesh(
    cloth,
    new T.MeshStandardMaterial({ map: crest(id), side: T.DoubleSide, roughness: 0.84 }),
  )
  piece.add(flag, staff, tip)
  return piece
}
