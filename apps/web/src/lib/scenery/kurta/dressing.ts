import * as T from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../tour/banquetDetailBuilder'
const walnut = 0x53392d,
  oak = 0x855b3c,
  bronze = 0xad8254
function finish(p: T.Object3D, b: BanquetDetailBuilder, name: string) {
  const g = b.finish(name)
  g.traverse((m) => {
    if (m instanceof T.Mesh) m.castShadow = m.receiveShadow = true
  })
  p.add(g)
  return g
}
export function archive(p: T.Object3D) {
  addShelving()
  function addShelving() {
    for (const side of [-1, 1]) {
      const b = new BanquetDetailBuilder(T)
      b.box([2.31, 2.38, 0.06], { at: [0, 1.19, -0.25], colour: 0x37291f })
      for (const x of [-1.14, 0, 1.14])
        b.box([0.078, 2.39, 0.53], { at: [x, 1.195, 0], colour: walnut })
      for (let i = 0; i < 6; i++) {
        const y = 0.12 + i * 0.45
        b.box([2.39, 0.066, 0.57], { at: [0, y, 0], colour: oak })
        b.box([2.39, 0.015, 0.018], { at: [0, y, 0.287], colour: bronze })
        if (i === 5) continue
        for (let j = 0; j < 20; j++) {
          const k = i * 20 + j + side,
            x = (j % 10) * 0.103 + 0.108 + (j < 10 ? -1.14 : 0),
            h = 0.25 + 0.11 * Math.abs(Math.sin(k * 17)),
            z = 0.068 + 0.024 * Math.sin(k * 32)
          if (j > 15 && i % 2 === 0) continue
          b.box([0.098, h, 0.29], {
            at: [x, y + 0.035 + h / 2, z],
            colour: [0x683c31, 0x405453, 0x413334, 0x95764c, 0x574b36][Math.abs(k * 13 + i) % 5],
          })
          for (const dy of [0.068, h - 0.024])
            b.box([0.084, 0.011, 0.005], { at: [x, y + dy, z + 0.146], colour: 0xc2a370 })
        }
      }
      const shelf = finish(p, b, 'Registres du conseil')
      shelf.position.set(side * 1.6, 0, -4.07)
      shelf.rotation.y = -side * 0.385
    }
  }

  const b = new BanquetDetailBuilder(T)
  for (let i = -21; i <= 21; i++) {
    const z = i * 0.235,
      len = 2 * Math.sqrt(5.25 ** 2 - z * z)
    b.box([len, 0.032, 0.23], {
      at: [0, 0.001, z],
      colour: [0x8e674a, 0x936a49, 0x9d7350, 0x855e46][Math.abs(i) % 4],
    })
  }
  for (let i = -8; i <= 8; i++) {
    b.box([0.184, 0.38, 0.093], {
      at: [i * 0.187, 0.552, -0.319],
      colour: i % 2 ? walnut : 0x654332,
    })
    b.box([0.069, 0.069, 0.021], {
      at: [i * 0.187, 0.558, -0.261],
      rotation: [0, 0, Math.PI / 4],
      colour: bronze,
    })
  }
  for (const y of [0.35, 0.74]) b.box([3.21, 0.046, 0.16], { at: [0, y, -0.31], colour: oak })
  for (let i = 0; i < 11; i++)
    b.box([0.39 + 0.17 * Math.sin(i), 0.002, 0.007], {
      at: [-0.038, 0.917, -1.03 + i * 0.031],
      colour: 0x73604b,
    })
  for (let j = 0; j < 76; j++) {
    const a = (j * Math.PI) / 38
    b.box([0.111, 0.006, 0.111], {
      at: [2.51 * Math.sin(a), 0.089, 2.51 * Math.cos(a)],
      rotation: [0, a + 0.785, 0],
      colour: 0xc59961,
    })
  }
  finish(p, b, 'Marqueterie et parquet')
}
export function villageDetail(p: T.Object3D, opening = false) {
  const b = new BanquetDetailBuilder(T)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const x = s * 2.34 + 0.42 * Math.sin(j * 0.5),
        z = j * 0.9 - 1.42
      b.add(new T.CylinderGeometry(0.056, 0.076, 0.57, 8), { at: [x, 0.28, z], colour: walnut })
      for (let i = 0; i < 3; i++)
        b.add(new T.CylinderGeometry(0.074, 0.074, 0.013, 8), {
          at: [x, 0.43 + i * 0.021, z],
          colour: 0xc49f6f,
        })
      if (j === 0 || (opening && j >= 3 && j <= 7)) continue
      const a = new T.Vector3(s * 2.34 + 0.42 * Math.sin((j - 1) * 0.5), 0.44, z - 0.9)
      const c = new T.Vector3(x, 0.44, z)
      const rope = new T.CatmullRomCurve3([a, a.clone().lerp(c, 0.5).setY(0.33), c])
      b.add(new T.TubeGeometry(rope, 10, 0.017, 5), { at: [0, 0, 0], colour: 0xa98961 })
    }
    plantFlowers()
    function plantFlowers() {
      for (let i = 0; i < 3; i++) {
        const x = s * (2.5 + 0.54 * i),
          z = -1.85 - 0.24 * i
        b.add(new T.CylinderGeometry(0.2, 0.14, 0.32, 10), { at: [x, 0.16, z], colour: 0x934e39 })
        for (let k = 0; k < 12; k++) {
          const angle = k * 2.4,
            r = 0.08 + 0.13 * Math.cos(k)
          const at: Point3 = [
            x + r * Math.cos(angle),
            0.42 + 0.13 * Math.sin(k * 1.4),
            z + r * Math.sin(angle),
          ]
          b.add(new T.IcosahedronGeometry(0.106, 0), {
            at,
            colour: k % 4 === 0 ? 0xd4a03e : 0x51673b,
          })
        }
      }
    }
  }
  finish(p, b, 'Clôtures et jardinières')
}
