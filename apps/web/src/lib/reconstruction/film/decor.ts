import * as T from 'three'
import { distanceToBoundary } from '$lib/tour/geometry'
import type { Space, Structure, Vec2 } from '@black-whale/scene-kit/tour/types'

// Design choices for the reconstruction, separate from the documented plan.
// The suite number selects the trim throughout its connecting rooms.
const fabrics = [0x30505c, 0x714338, 0x465747, 0x673343, 0x323d64, 0x815939, 0x55395a]
const utility = {
  medical: 0x436a68,
  military: 0x495545,
  prison: 0x535e6b,
  storage: 0x96623d,
  infrastructure: 0x826137,
}
export function finish(room: Space) {
  const suite = Number(room.id.match(/room-(10\d\d)/)?.[1] ?? 0)
  const enamel = utility[room.category as keyof typeof utility]
  const tint = enamel ?? fabrics[(suite || room.category.length) % fabrics.length]
  return { tint: new T.Color(tint), motif: enamel ? 0 : 1 + (suite % 3), suite }
}
export function inlay(room: Space, center: Vec2) {
  const { tint, motif } = finish(room)
  return {
    fabric: { value: tint },
    styleId: { value: room.openAir ? -1 : motif },
    rug: {
      value: new T.Vector3(
        ...center,
        Math.min(3.55, distanceToBoundary(center, room.footprint) * 0.89),
      ),
    },
  }
}
export const textile = /*glsl*/ `
  uniform vec3 rug, fabric;
  uniform float styleId;
  vec3 carpet(vec3 c,vec2 x){
    if(styleId<0.)return c;
    vec2 p=x-rug.xy;
    float r=rug.z;
    if(styleId==0.){
      float seam=abs(fract(x.x*.5)-.5);
      return mix(c,fabric,.17)*(1.-.25*edge(seam,.008));
    }
    vec2 q=abs(p);
    float d=styleId==1.?length(q):max(q.x,q.y);
    if(styleId>2.)d=max(d,(q.x+q.y)*.71);
    if(d>r)return c;
    vec2 cell=abs(fract((p)*2.)-.5);
    float weave=edge(cell.x+cell.y-.48,.012);
    float gold=edge(r-d-.04,.019)+edge(r-d-.17,.008)+edge(r-d-.20,.007);
    float flower=edge(length(p)-.38-.086*cos(8.*atan(p.y,p.x)),.016);
    vec3 silk=fabric*(1.12+.09*weave+.35*edge(r-d-.1,.04));
    return mix(silk,vec3(.75,.51,.24),.83*min(1.,gold+flower));
  }
`
export function fittings(room: Space, structures: Structure[], floor: number) {
  const group = new T.Group()
  const { tint } = finish(room)
  for (const s of structures) {
    if (!['bed', 'cabinet', 'counter', 'table', 'seat'].includes(s.kind) || s.sides) continue
    const obj = new T.Group()
    obj.position.set(s.at[0], floor + s.base + s.height, s.at[1])
    obj.rotation.y = (-s.rotation * Math.PI) / 180
    const [w, d] = s.size
    const block = (
      size: [number, number, number],
      at: [number, number, number],
      color: T.ColorRepresentation,
    ) => {
      const mesh = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color }))
      mesh.position.fromArray(at)
      obj.add(mesh)
    }
    block([w + 0.012, 0.018, d + 0.012], [0, -0.045, 0], 0xb0905c)
    if (s.kind === 'bed') {
      block([w * 0.93, 0.04, d * 0.39], [0, 0.02, d * 0.28], tint)
      block([w * 0.68, 0.105, d * 0.19], [0, 0.044, -d * 0.34], 0xd9cdb6)
    } else if (s.kind === 'seat') block([w * 0.96, 0.05, d * 0.94], [0, 0.025, 0], tint)
    else if (s.kind === 'cabinet') {
      for (const side of [-1, 1])
        block([w * 0.23, 0.025, d + 0.035], [side * w * 0.24, -0.17, 0], 0xc6a06a)
    }
    group.add(obj)
  }
  return group
}
