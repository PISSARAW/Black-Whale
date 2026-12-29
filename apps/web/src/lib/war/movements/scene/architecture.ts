import * as T from 'three'
import { metres, paths, plank, slab, Solids, texture, type Plan } from './geometry'

function plating(timber: boolean) {
  return texture((ctx) => {
    ctx.fillStyle = timber ? '#756753' : '#425965'
    ctx.fillRect(0, 0, 512, 512)
    const step = timber ? 32 : 128
    for (let i = 0; i < 512; i += step) {
      ctx.fillStyle = i % (step * 2) ? '#030f1e0e' : '#ffedd70c'
      ctx.fillRect(i, 0, step, 512)
      ctx.fillStyle = '#06172892'
      ctx.fillRect(i, 0, 1.8, 512)
      ctx.fillStyle = '#fff4c833'
      ctx.fillRect(i + 2, 0, 1, 512)
      for (let j = timber ? (i * 7) % 256 : 0; j < 512; j += timber ? 256 : 128) {
        ctx.fillStyle = '#09203399'
        ctx.fillRect(i, j, step, 1.5)
        if (!timber) ctx.fillRect(i + 6, j + 6, 3, 3)
      }
    }
    grain(ctx, timber)
  })
}

function grain(ctx: CanvasRenderingContext2D, timber: boolean) {
  for (let i = 0; i < 3500; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff0d' : '#06121b11'
    ctx.fillRect((i * 149) % 509, (i * i * 251) % 509, 1, timber ? 17 : 3)
  }
}

function decking(plan: Plan) {
  const root = new T.Group()
  const base = slab(
    paths(plan.hull),
    new T.MeshStandardMaterial({ map: plating(false), roughness: 0.7, side: T.DoubleSide }),
  )
  const wood = slab(
    paths(plan.floors),
    new T.MeshStandardMaterial({ map: plating(true), roughness: 0.67, side: T.DoubleSide }),
  )
  wood.position.y = 0.006
  base.receiveShadow = wood.receiveShadow = true
  root.add(base, wood)
  return root
}

type Parts = { shell: Solids; decor: Solids; round: Solids; lamps: Solids }
function bulkhead(parts: Parts, a: T.Vector2, b: T.Vector2) {
  const span = plank(a, b),
    length = a.distanceTo(b)
  if (length < 0.01) return
  span(parts.shell, { y: 0.98, height: 1.96, depth: 0.115, tint: 0x274456 })
  span(parts.shell, { y: 2, height: 0.09, depth: 0.18, tint: 0xb7c9c6 })
  span(parts.shell, { y: 0.09, height: 0.18, depth: 0.19, tint: 0x142932 })
  span(parts.decor, { y: 1.76, height: 0.045, depth: 0.155, tint: 0xd9ad65 })
  span(parts.decor, { y: 0.23, height: 0.035, depth: 0.15, tint: 0xa78852 })
  const count = Math.ceil(length / 1.6)
  for (let i = 0; i < count; i++) {
    const offset = (i + 0.5) / count
    span(
      parts.decor,
      { y: 1, height: 1.93, depth: 0.16, tint: 0x57717a },
      { width: 0.065, offset: i / count },
    )
    if (length < 0.8) continue
    span(
      parts.decor,
      { y: 0.94, height: 1.16, depth: 0.13, tint: i % 2 ? 0x365364 : 0x324f60 },
      { width: length / count - 0.16, offset },
    )
    if (i % 3 === 1)
      span(
        parts.lamps,
        { y: 1.87, height: 0.065, depth: 0.16, tint: 0xffe6aa },
        { width: 0.72, offset },
      )
  }
}

function threshold(parts: Parts, a: T.Vector2, b: T.Vector2) {
  const span = plank(a, b)
  if (a.distanceTo(b) > 7) return
  span(parts.decor, { y: 0.013, height: 0.02, depth: 0.19, tint: 0xa0875c })
  span(parts.decor, { y: 2.12, height: 0.16, depth: 0.22, tint: 0x435762 })
  span(parts.lamps, { y: 2.05, height: 0.035, depth: 0.24, tint: 0xffe5b3 })
  for (const offset of [0, 1]) {
    span(
      parts.shell,
      { y: 1.04, height: 2.08, depth: 0.22, tint: 0xb69b69 },
      { width: 0.12, offset },
    )
    span(
      parts.lamps,
      { y: 1.35, height: 0.56, depth: 0.23, tint: 0xffdf96 },
      { width: 0.06, offset },
    )
  }
}

function fitment(parts: Parts, item: Plan['volumes'][number]) {
  const [kind, x, z, width, depth, angle, base, h, sides] = item
  const batch = sides ? parts.round : parts.decor
  const height = Math.min(h, 2.4 - base)
  const at = { x, z, rotation: (-angle * Math.PI) / 180 }
  const trim = Math.min(height / 4, 0.095)
  const top = kind === 'table' ? 0xc9b99a : kind === 'pillar' ? 0xb79859 : 0x9e774e
  const factor = kind === 'table' ? 0.36 : 0.96
  batch.add({
    ...at,
    y: base + height / 2,
    height: height - trim * 0.75,
    width: width * factor,
    depth: depth * factor,
    tint: 0x253d49,
  })
  batch.add({ ...at, y: base + height - trim / 2, height: trim, width, depth, tint: top })
}

function column(parts: Parts, x: number, z: number) {
  const at = { x, z, rotation: 0 }
  parts.shell.add({ ...at, y: 1.17, height: 2.34, width: 0.76, depth: 0.76, tint: 0x324d5c })
  for (const y of [0.12, 2.24])
    parts.decor.add({ ...at, y, height: 0.17, width: 0.85, depth: 0.85, tint: 0xb39a6a })
  parts.lamps.add({ ...at, y: 2.08, height: 0.07, width: 0.79, depth: 0.79, tint: 0xffe6aa })
}

function suiteRug() {
  const map = texture((ctx) => {
    ctx.fillStyle = '#214049'
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = '#34535a'
    ctx.fillRect(19, 5, 474, 502)
    for (let i = 0; i < 512; i += 5) {
      ctx.fillStyle = i % 2 ? '#07182118' : '#e2cb9910'
      ctx.fillRect(i, 0, 2, 512)
    }
    ctx.fillStyle = '#c19c60'
    for (const x of [12, 26, 38, 472, 484, 498]) ctx.fillRect(x, 2, 3, 508)
    for (const y of [2, 8, 503, 509]) ctx.fillRect(10, y, 492, 1)
    ctx.strokeStyle = '#cdb98047'
    ctx.lineWidth = 1.5
    for (let y = 23; y < 505; y += 36) {
      ctx.beginPath()
      ctx.moveTo(48, y)
      ctx.lineTo(256, y - 12)
      ctx.lineTo(464, y)
      ctx.lineTo(256, y + 12)
      ctx.closePath()
      ctx.stroke()
    }
  })
  return new T.Mesh(
    new T.PlaneGeometry(2.4, 14.8),
    new T.MeshStandardMaterial({ map, roughness: 0.95 }),
  )
}

function suiteNumbers(plan: Plan) {
  const group = new T.Group()
  if (!plan.rooms.length) return group
  const rug = suiteRug()
  for (const room of plan.rooms) {
    const map = texture((ctx) => {
      ctx.fillStyle = '#dac59d'
      ctx.textAlign = 'center'
      ctx.font = '600 170px Georgia'
      ctx.fillText(room.number, 256, 315)
      ctx.fillRect(68, 365, 376, 4)
      ctx.fillRect(68, 150, 376, 4)
    })
    const plate = new T.Mesh(
      new T.PlaneGeometry(2.85, 2.85),
      new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.73, depthWrite: false }),
    )
    const p = metres(room)
    const runner = rug.clone()
    runner.rotation.x = -Math.PI / 2
    runner.position.set(p.x, 0.011, p.y)
    runner.receiveShadow = true
    group.add(runner)
    plate.rotation.x = -Math.PI / 2
    if (+room.number % 2 === 0) plate.rotateZ(Math.PI)
    plate.position.set(p.x, 0.02, p.y + (+room.number % 2 ? -4 : 4))
    group.add(plate)
  }
  return group
}

// Open a sightline through the near wall when the orbit crosses a partition.
// Only fragments between the camera and the passenger are cut away.
function cutaway(target: T.Vector3, lit = true) {
  const material = lit
    ? new T.MeshStandardMaterial({ roughness: 0.7, metalness: 0.18 })
    : new T.MeshBasicMaterial()
  material.onBeforeCompile = (shader) => {
    shader.uniforms.subject = { value: target }
    shader.vertexShader =
      'varying vec3 vDeck;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      vDeck=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    `,
      )
    shader.fragmentShader =
      'varying vec3 vDeck; uniform vec3 subject;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
      #include <clipping_planes_fragment>
      vec3 ray=normalize(cameraPosition-subject);
      vec3 delta=vDeck-subject;
      float t=dot(delta,ray);
      float lateral=abs(dot(delta.xz,normalize(vec2(ray.z,-ray.x))));
      float clearance=length(delta-ray*t);
      if(t>0. && vDeck.y>.11 && lateral<.64 && clearance<1.17) discard;
    `,
      )
  }
  if (lit) {
    const compile = material.onBeforeCompile
    material.onBeforeCompile = (shader, renderer) => {
      compile.call(material, shader, renderer)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float pos = (vDeck.x + vDeck.z) * 1.32;
        float falloff = exp(-2.2 * abs(vDeck.y-1.72));
        outgoingLight += vec3(.24,.14,.05)*pow(.5+.5*cos(pos),6.)*falloff;
        #include <opaque_fragment>
      `,
      )
    }
  }
  return material
}

export function architecture(plan: Plan, target: T.Vector3) {
  const root = decking(plan)
  const parts = {
    shell: new Solids(),
    decor: new Solids(),
    round: new Solids(),
    lamps: new Solids(),
  }
  for (const [a, b] of paths(plan.walls)) bulkhead(parts, a, b)
  for (const [a, b] of paths(plan.doors, false)) threshold(parts, a, b)
  for (const item of plan.volumes) fitment(parts, item)
  for (const [, x, z] of plan.columns.matchAll(/M([\d.-]+),([\d.-]+)m/g)) column(parts, +x, +z)
  const structure = parts.shell.build(cutaway(target))
  const fittings = parts.decor.build(cutaway(target))
  const lights = parts.lamps.build(cutaway(target, false))
  structure.castShadow = true
  structure.receiveShadow = true
  const detail = suiteNumbers(plan)
  const round = parts.round.build(cutaway(target), new T.CylinderGeometry(0.5, 0.5, 1, 16))
  detail.add(fittings, round, lights)
  root.add(structure, detail)
  return { root, detail }
}
