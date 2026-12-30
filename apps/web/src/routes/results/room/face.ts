import * as T from 'three'
import { form, group, oval, line, ring, panel, cream, gold, ink, skin, type P } from './model'

const hair = 0x252031,
  silver = 0x908896,
  shadow = 0x9f5139
function eye(head: T.Group, s: number) {
  const corner = group(head, [s * 0.049, 0.004, 0.119])
  corner.rotation.y = s * 0.37
  corner.rotation.z = s * 0.062
  const socket = group(corner)
  oval(socket, [0, 0, 0.001], { size: [0.032, 0.013, 0.007], color: cream })
  const iris = group(socket)
  oval(iris, [0, 0, 0.006], { size: [0.011, 0.012, 0.003], color: ink })
  oval(iris, [0, -0.001, 0.008], { size: [0.009, 0.01, 0.002], color: 0x277478 })
  oval(iris, [0, 0.001, 0.01], { size: [0.005, 0.008, 0.0015], color: 0x141522 })
  oval(iris, [-0.003, 0.005, 0.012], { size: [0.0028, 0.0028, 0.001], color: 0xffffff })
  line(
    socket,
    [
      [-s * 0.031, -0.001, 0.006],
      [-s * 0.015, 0.011, 0.008],
      [s * 0.008, 0.013, 0.009],
      [s * 0.035, 0.005, 0.003],
    ],
    { r: 0.0027, color: ink },
  )
  line(
    socket,
    [
      [s * 0.01, -0.013, 0.003],
      [s * 0.025, -0.009, 0.004],
      [s * 0.033, -0.003, 0.002],
    ],
    { r: 0.0013, color: shadow },
  )
  const brow = group(corner, [0, 0.028, -0.001])
  line(
    brow,
    [
      [-s * 0.032, 0.002, 0.006],
      [-s * 0.01, 0.01, 0.008],
      [s * 0.015, 0.013, 0.006],
      [s * 0.032, 0.009, 0.002],
    ],
    { r: 0.0057, color: hair },
  )
  panel(
    brow,
    [
      [s * 0.012, 0.018, 0.006],
      [s * 0.034, 0.014, 0.006],
      [s * 0.046, 0.002, 0],
      [s * 0.016, 0.007, 0.006],
    ],
    hair,
  )
  line(
    corner,
    [
      [s * 0.012, -0.024, -0.003],
      [s * 0.027, -0.02, -0.005],
      [s * 0.036, -0.015, -0.007],
    ],
    { r: 0.0014, color: shadow },
  )
  return { socket, iris, brow }
}
function coif(head: T.Group) {
  oval(head, [0, 0.072, -0.033], { size: [0.153, 0.131, 0.163], color: hair })
  oval(head, [0, -0.026, -0.074], { size: [0.123, 0.12, 0.099], color: hair })
  for (const s of [-1, 1]) {
    oval(head, [s * 0.123, 0.065, -0.006], { size: [0.037, 0.078, 0.099], color: hair })
    oval(head, [s * 0.124, 0.012, 0.035], {
      size: [0.016, 0.069, 0.043],
      color: silver,
    }).rotation.x = 0.29
    for (let i = 0; i < 5; i++) {
      const x = s * (0.098 + i * 0.009),
        z = 0.096 - i * 0.014
      line(
        head,
        [
          [x, 0.092, z],
          [s * 0.141, 0.062 - i * 0.008, z - 0.054],
          [s * 0.135, 0.031 - i * 0.01, -0.086],
        ],
        { r: 0.005, color: i % 2 ? silver : 0x54475a },
      )
    }
    oval(head, [s * 0.13, -0.023, 0.008], { size: [0.025, 0.043, 0.023], color: skin }).rotation.z =
      -s * 0.18
    oval(head, [s * 0.137, -0.023, 0.025], { size: [0.012, 0.025, 0.008], color: shadow })
    oval(head, [s * 0.133, -0.031, 0.031], { size: [0.008, 0.016, 0.005], color: skin })
  }
  oval(head, [0, 0.111, 0.092], { size: [0.128, 0.054, 0.046], color: hair })
  for (let i = 0; i < 8; i++) {
    const x = -0.099 + i * 0.028
    const curl = oval(head, [x, 0.129 - 0.019 * Math.abs(x) * 9, 0.077 - i * 0.002], {
      size: [0.051, 0.077 - i * 0.002, 0.092],
      color: i === 6 ? 0x4c4051 : hair,
    })
    curl.rotation.set(-0.35, 0.27, -0.67)
    line(
      head,
      [
        [x - 0.026, 0.078, 0.133 - i * 0.003],
        [x + 0.014, 0.134, 0.161 - i * 0.003],
        [x + 0.036, 0.158, 0.104 - i * 0.003],
        [x + 0.029, 0.148, 0.042],
      ],
      { r: i === 6 ? 0.004 : 0.0016, color: i === 6 ? 0xcfc3b5 : 0x645668 },
    )
  }
  line(
    head,
    [
      [-0.073, 0.122, 0.143],
      [-0.086, 0.092, 0.146],
      [-0.063, 0.062, 0.141],
      [-0.051, 0.067, 0.137],
    ],
    { r: 0.008, color: hair },
  )
  ring(head, [0.137, -0.065, 0.024], { r: 0.014, width: 0.003, color: gold })
}
function moustache(head: T.Group, s: number) {
  const pts: P[] = [
    [0.001, -0.059, 0.141],
    [0.019, -0.057, 0.136],
    [0.042, -0.067, 0.126],
    [0.068, -0.066, 0.108],
    [0.047, -0.077, 0.123],
    [0.018, -0.07, 0.139],
  ]
  panel(
    head,
    pts.map(([x, y, z]) => [x * s, y, z]),
    hair,
  )
  line(
    head,
    [
      [s * 0.009, -0.062, 0.137],
      [s * 0.03, -0.065, 0.133],
      [s * 0.056, -0.072, 0.12],
      [s * 0.07, -0.064, 0.108],
    ],
    { r: 0.004, color: hair },
  )
}
export function portrait(parent: T.Group) {
  const head = group(parent, [0, 1.653, 0.042])
  form(
    head,
    [
      [-0.159, 0.008, 0.018, 0.055],
      [-0.149, 0.049, 0.067, 0.032],
      [-0.113, 0.09, 0.092, 0.018],
      [-0.074, 0.111, 0.111, 0.007],
      [-0.023, 0.132, 0.125, 0.001],
      [0.03, 0.135, 0.13],
      [0.102, 0.128, 0.127],
      [0.155, 0.09, 0.09],
      [0.167, 0.001, 0.001],
    ],
    skin,
  )
  coif(head)
  const eyes = [eye(head, -1), eye(head, 1)]
  const nose = group(head)
  form(
    nose,
    [
      [-0.05, 0.006, 0.008, 0.136],
      [-0.043, 0.021, 0.018, 0.136],
      [-0.032, 0.015, 0.022, 0.14],
      [0.018, 0.006, 0.007, 0.122],
    ],
    0xe39c71,
  )
  for (const s of [-1, 1]) {
    moustache(head, s)
    oval(head, [s * 0.015, -0.044, 0.149], { size: [0.005, 0.002, 0.003], color: shadow })
  }
  const mouth = group(head, [0, -0.087, 0.119])
  line(
    mouth,
    [
      [-0.042, 0.006, -0.007],
      [-0.021, 0, 0.001],
      [0.005, -0.002, 0.003],
      [0.026, 0.001, 0.001],
      [0.043, 0.009, -0.007],
    ],
    { r: 0.0026, color: 0x542729 },
  )
  const lips = oval(mouth, [0, -0.003, 0.002], { size: [0.032, 0.001, 0.004], color: 0x53242b })
  const teeth = oval(mouth, [0, -0.002, 0.006], { size: [0.027, 0.001, 0.001], color: cream })
  line(
    head,
    [
      [-0.019, -0.111, 0.11],
      [0, -0.114, 0.112],
      [0.016, -0.111, 0.11],
    ],
    { r: 0.0019, color: shadow },
  )
  oval(head, [0, -0.14, 0.097], { size: [0.032, 0.02, 0.012], color: hair })
  const frames = group(head)
  for (const s of [-1, 1]) {
    const glass = ring(frames, [s * 0.055, -0.008, 0.146], { r: 0.043, width: 0.0022, color: gold })
    glass.rotation.y = s * 0.27
    line(
      frames,
      [
        [s * 0.096, -0.003, 0.136],
        [s * 0.122, 0.002, 0.085],
        [s * 0.137, 0.011, 0.005],
      ],
      { r: 0.0022, color: gold },
    )
  }
  line(
    frames,
    [
      [-0.014, -0.003, 0.157],
      [0, 0.002, 0.159],
      [0.014, -0.003, 0.157],
    ],
    { r: 0.0022, color: gold },
  )
  return (
    time: number,
    voice: number,
    { look, bow, lift }: { look: number; bow: number; lift: number },
  ) => {
    frames.position.set(0, 0.01 * lift, -0.003 * lift)
    frames.rotation.z = lift * 0.018
    head.rotation.set(
      0.025 + bow * 0.19 + voice * 0.022 - lift * 0.055,
      look + 0.032 * Math.sin(time * 0.95),
      -0.033 + Math.sin(time * 0.76) * 0.021,
    )
    for (const { socket, iris, brow } of eyes) {
      socket.scale.y = 1 - 0.96 * Math.pow(Math.max(0, Math.cos(1.71 * time + 1.6)), 170)
      iris.position.x = look * 0.013
      brow.position.y = 0.028 + voice * 0.004 + bow * 0.006 + lift * 0.005
    }
    lips.scale.y = 0.001 + voice * 0.01
    lips.position.y = -0.003 - voice * 0.005
    teeth.scale.y = 0.0001 + voice * 0.0033
    teeth.visible = voice > 0.24
  }
}
