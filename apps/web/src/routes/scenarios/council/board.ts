import * as T from 'three'
import { directed, type Model, type Row, type Tie } from '$lib/scenarios/model'
import type { Person } from '../people'
import { piece } from './pieces'

export type BoardState = {
  model: Model
  story: Tie
  rows: Row[]
  focus: string
  split: boolean
  paused: boolean
  follow: string
  bare: boolean
}
export type Cast = { leaders: Person[]; ties: Tie[] }
type Metal = { brass: T.Material; halo: T.Texture }

function strand(tie: Tie, halo: T.Texture) {
  const root = new T.Group()
  const color = tie.type === 'conflict' ? 0xff8664 : 0x7fe3ec
  const shader = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      ink: { value: new T.Color(color) },
      gap: { value: 0 },
      glint: { value: 0 },
      dash: { value: tie.type === 'conflict' ? 1 : 0 },
    },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 v;uniform vec3 ink;uniform float gap,glint,dash,time;
      void main(){
        float x=v.x;
        if(gap>.5&&abs(x-.5)<.097)discard;
        float m=abs(v.y-.5);
        float head=fract(.53*time);
        float light=exp(-abs(x-head)*31.)*(1.-gap);
        float alpha=1.-smoothstep(.065,.17+glint*.052,m);
        if(dash>.5&&fract(x*19.)>.67)alpha*=.09;
        vec3 hue=mix(ink,vec3(1.,.79,.39),glint*.45);
        gl_FragColor=vec4(hue+light*.69, (.87*alpha+.34*exp(-m*6.))*(1.-gap*.28));
        #include <colorspace_fragment>
      }`,
  })
  const strip = new T.Mesh(new T.PlaneGeometry(1, 0.178, 32, 1).rotateX(-Math.PI / 2), shader)
  const glow = new T.Sprite(
    new T.SpriteMaterial({ map: halo, color, blending: T.AdditiveBlending, depthWrite: false }),
  )
  glow.scale.set(0.36, 0.36, 1)
  const arrow = new T.Mesh(new T.ConeGeometry(0.076, 0.18, 4), new T.MeshBasicMaterial({ color }))
  arrow.rotation.z = -Math.PI * 0.5
  root.add(strip, glow, arrow)
  function draw(
    from: T.Vector3,
    to: T.Vector3,
    state: { cut: boolean; highlight: boolean; seconds: number },
  ) {
    const len = from.distanceTo(to) - 1
    root.position.copy(from).lerp(to, 0.5)
    root.position.y = 0.044
    root.rotation.y = Math.atan2(from.z - to.z, to.x - from.x)
    strip.scale.x = len
    arrow.visible = directed(tie) && !state.cut
    arrow.position.x = len * 0.34
    const u = shader.uniforms
    u.glint.value = Number(state.highlight)
    u.gap.value = Number(state.cut)
    u.time.value = state.seconds
    glow.visible = !state.cut
    glow.position.set((((state.seconds * 0.53) % 1) - 0.5) * len, 0.009, 0)
  }
  return { root, draw, tie }
}

export function arrangement(state: BoardState) {
  const { rows, story, model } = state
  const hero = rows.find((row) => row.id === model.source)!
  const target = story.to === hero.id ? story.from : story.to
  const second = rows.find((row) => row.id === target) ?? rows.find((row) => row !== hero)
  const players = [hero, second, ...rows.filter((row) => row !== hero && row !== second)]
  const points =
    rows.length === 2
      ? [
          [-1.85, 0.2],
          [1.85, -0.42],
        ]
      : [
          [-2.15, 1.03],
          [2.12, 1.1],
          [-1.38, -1.96],
          [1.46, -1.91],
        ]
  if (rows.length === 3) points[2] = [0, -2.16]
  return new Map(
    players.flatMap((p, i) => {
      if (!p) return []
      const [x, z] = points[i]
      return [[p.id, new T.Vector3(x, 0, z)] as const]
    }),
  )
}

function destination(
  row: Row,
  at: Map<string, T.Vector3>,
  settings: { model: Model; reference: boolean },
) {
  const { model, reference } = settings
  const value = (reference ? row.baseline : row.values)[model.steps]
  const p = at.get(row.id)!.clone()
  const direction = at.get(model.source)!.clone().sub(p).normalize()
  return p.addScaledVector(direction, value * 0.0054)
}

export function board(cast: Cast, metal: Metal) {
  const group = new T.Group()
  const players = cast.leaders.map((person) => piece(person, metal.brass))
  const lines = cast.ties.map((tie) => strand(tie, metal.halo))
  group.add(...players.map((p) => p.root), ...lines.map((w) => w.root))
  const byCamp = new Map(players.map((p) => [p.person.camp, p]))
  const now = new Map<string, T.Vector3>(),
    before = new Map<string, T.Vector3>()
  const point = (camp: string) => byCamp.get(camp)!.root.position
  function move(state: BoardState, interpolation: number) {
    const layout = arrangement(state)
    let moving = false
    for (const row of state.rows) {
      for (const path of [now, before]) {
        const end = destination(row, layout, { model: state.model, reference: path === before })
        const at = path.get(row.id) ?? end.clone()
        at.lerp(end, interpolation)
        if (at.distanceToSquared(end) > 0.000001) moving = true
        else at.copy(end)
        path.set(row.id, at)
      }
    }
    return moving
  }
  function show(state: BoardState, reference: boolean, seconds: number) {
    const positions = reference ? before : now
    for (const p of players) {
      const id = p.person.camp
      const spot = positions.get(id)!
      p.root.position.copy(spot)
      p.figure.rotation.y = -spot.x * 0.28
      const highlight = state.focus === id || state.model.source === id
      p.signal.color.setHex(highlight ? 0xffdb82 : 0x91cdd8)
      p.root.scale.setScalar(highlight ? 1.1 : 1)
    }
    for (const line of lines) {
      const { from, to, id } = line.tie
      line.draw(point(from), point(to), {
        cut: !reference && state.model.omitted === id,
        highlight: id === state.story.id,
        seconds,
      })
    }
  }
  return { group, players, lines, point, move, show }
}
