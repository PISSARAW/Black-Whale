import * as T from 'three'
import { clamp } from './curves'

// One instanced draw. The velocity is measured in world space so a sidestep leaves
// its wake to the side and a retreat trails back towards the other fighter.
export function wakeTrail(tint: number) {
  const count = 38
  const grid = new T.PlaneGeometry(1, 1, 1, 8)
  const geometry = new T.InstancedBufferGeometry()
  geometry.setIndex(grid.index)
  geometry.setAttribute('position', grid.getAttribute('position'))
  geometry.setAttribute('uv', grid.getAttribute('uv'))
  geometry.instanceCount = count
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { reach: { value: 0 }, ink: { value: new T.Color(tint) }, time: { value: 0 } },
    vertexShader: `
      uniform float reach,time;
      varying float glow;
      void main(){
        float id=float(gl_InstanceID);
        float a=id*2.39996;
        float r=fract(id*.646);
        float u=uv.y;
        float t=fract(id*.157+time*3.);
        vec3 p=vec3(sin(a)*(.18+r*.22),.78+.68*cos(a),0.);
        p.z=-reach*(.15+.68*r+.6*t)*u;
        p.y+=(uv.x-.5)*(.012+.048*r)*(1.-u)+.17*u*sin(time*6.+a+u);
        p.x+=u*u*.19*cos(a);
        glow=(1.-u)*sin(t*3.14159)*smoothstep(.0,.28,u)*min(1.,reach*1.1);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform vec3 ink;
      varying float glow;
      void main(){
        gl_FragColor=vec4(ink+vec3(.18),glow);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  const previous = new T.Vector3()
  let started = false
  function draw(point: T.Vector3, dt: number, enabled: boolean) {
    const dx = point.x - previous.x,
      dz = point.z - previous.z
    const distance = Math.hypot(dx, dz)
    const speed = distance / Math.max(0.012, dt)
    const fast = enabled && started && distance < 4 && speed > 5.5
    started = true
    previous.copy(point)
    if (fast) mesh.rotation.y = Math.atan2(dx, dz)
    const u = material.uniforms
    const length = fast ? clamp((speed - 5.5) / 9) * 2.12 : 0
    u.reach.value += (length - u.reach.value) * (1 - Math.exp(-dt * (fast ? 36 : 14)))
    u.time.value += dt
    mesh.visible = enabled && u.reach.value > 0.06
  }
  return { mesh, draw }
}
