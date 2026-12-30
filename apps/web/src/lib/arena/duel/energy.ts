import * as T from 'three'
import type { Beat } from './motion'

const additive = {
  transparent: true,
  blending: T.AdditiveBlending,
  depthWrite: false,
  side: T.DoubleSide,
}
export function haze() {
  const data = new Uint8Array(128 * 128 * 4)
  for (let i = 0; i < 128 * 128; i++) {
    const r = Math.hypot(((i % 128) - 63.5) / 64, (Math.floor(i / 128) - 63.5) / 64)
    data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r * r) ** 4)], i * 4)
  }
  const map = new T.DataTexture(data, 128, 128)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
export function light(map: T.Texture, color: number, opacity: number) {
  return new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
}
export function shade(map: T.Texture) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1.75, 1.1),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      color: 0x03010a,
      opacity: 0.88,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  )
  mesh.rotation.x = -Math.PI * 0.5
  mesh.position.y = 0.018
  return mesh
}

// A ribbon for each filament. The taper and the roll are evaluated in fighter space.
function flame(color: number) {
  const grid = new T.PlaneGeometry(1, 1, 1, 24)
  const geometry = new T.InstancedBufferGeometry()
  geometry.setIndex(grid.index)
  geometry.setAttribute('position', grid.getAttribute('position'))
  geometry.setAttribute('uv', grid.getAttribute('uv'))
  geometry.instanceCount = 56
  geometry.setAttribute(
    'seed',
    new T.InstancedBufferAttribute(
      Float32Array.from({ length: 56 }, (_, i) => i),
      1,
    ),
  )
  const material = new T.ShaderMaterial({
    ...additive,
    uniforms: { t: { value: 0 }, ink: { value: new T.Color(color) }, strength: { value: 0 } },
    vertexShader: `
    attribute float seed;uniform float t,strength;
    varying float alpha;
    void main(){
      float a=seed*2.39996;
      float rnd=fract(seed*0.6187+.65);
      float u=uv.y;
      float life=fract(t*(.42+.37*rnd)+seed*.7736);
      float y=(.025+1.12*life+u*(.29+rnd*.89))*(.77+.28*strength);
      float phase=t*6.+a+y*6.;
      float r=(.29+.21*rnd+.08*strength+.078*sin(phase)+.055*sin(7.*y+t*3.))*(1.-.39*y);
      a+=u*.35*sin(phase*.4)+life*.65;
      float ribbon=(uv.x-.5)*(.012+.048*rnd*rnd)*(1.-u);
      vec3 p=vec3(sin(a)*r,y,cos(a)*r);
      p.x+=sin(phase)*.07*u+ribbon;
      p.z+=ribbon*sin(a);
      alpha=sin(3.14159*life)*sin(3.14159*u)*(.16+.71*rnd)*strength;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `uniform vec3 ink;varying float alpha;
    void main(){gl_FragColor=vec4(ink,alpha);
    #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  return mesh
}
export function aura(map: T.Texture, color: number) {
  const root = new T.Group()
  const fire = flame(color)
  const glow = light(map, color, 0.33)
  glow.scale.set(1.48, 2.52, 1)
  glow.position.set(0, 0.84, -0.14)
  const pool = new T.Mesh(
    new T.PlaneGeometry(2.3, 1.74),
    new T.MeshBasicMaterial({ ...additive, map, color }),
  )
  pool.rotation.x = -Math.PI * 0.5
  pool.position.y = 0.022
  const charge = light(map, color, 0.8)
  root.add(fire, glow, pool, charge)
  function animate(b: Beat) {
    root.visible = b.power > 0
    const amount = b.power * (0.92 + 0.08 * Math.sin(b.time * 7))
    fire.material.uniforms.t.value = b.time
    fire.material.uniforms.strength.value = amount
    glow.material.opacity = 0.26 * amount
    pool.material.opacity = 0.54 * amount
    charge.material.opacity = Math.min(1, b.wind + b.reach)
    charge.position.set((b.left ? 1 : -1) * 0.19, 1.21 + b.high, 0.35 + b.reach * 0.67)
    charge.scale.setScalar(0.41 + 0.68 * b.heavy)
  }
  return { root, animate }
}

export function sparks(color: number, count: number) {
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < pos.length; i++) pos[i] = Math.sin(i * 13.437) * 0.5
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  const mat = new T.ShaderMaterial({
    ...additive,
    uniforms: { t: { value: 0 }, ink: { value: new T.Color(color) } },
    vertexShader: `uniform float t;varying float opacity;
  void main(){
    float k=float(gl_VertexID);
    float h=fract(.06*t*(1.+fract(k*.232))+k*.371);
    vec3 p=vec3(7.*position.x+.32*sin(h*10.+k),h*3.8,position.z*5.);
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp((1.5+17.*pow(fract(k*.43),3.))/-eye.z,1.,7.);
    opacity=sin(3.14*h)*(.61+.39*sin(t*3.+k));
  }`,
    fragmentShader: `uniform vec3 ink;varying float opacity;
    void main(){
    vec2 p=gl_PointCoord-.5;
    float a=1.-smoothstep(.06,.48,length(vec2(p.x*1.6+p.y*.63,p.y)));
    gl_FragColor=vec4(ink,opacity*a);
    #include <colorspace_fragment>
    }`,
  })
  const group = new T.Points(g, mat)
  group.frustumCulled = false
  return group
}

export function release(root: T.Object3D) {
  const materials = new Set<T.Material>(),
    geometries = new Set<T.BufferGeometry>()
  root.traverse((node) => {
    if (node instanceof T.InstancedMesh) node.dispose()
    if (node instanceof T.Sprite) materials.add(node.material)
    if (node instanceof T.Mesh || node instanceof T.Points || node instanceof T.Line) {
      geometries.add(node.geometry)
      materials.add(node.material)
    }
  })
  for (const g of geometries) g.dispose()
  for (const m of materials) m.dispose()
  root.removeFromParent()
}
