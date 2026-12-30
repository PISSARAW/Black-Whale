import * as T from 'three'

/** Individual, deterministic ballistic drops along both sides of the bow wave. */
export function spray() {
  const points = new T.BufferGeometry()
  const data = new Float32Array(1500 * 3)
  for (let i = 0; i < data.length; i++) data[i] = (i * 0.61803398875 + i * i * 0.000347) % 1
  points.setAttribute('position', new T.BufferAttribute(data, 3))
  const time = { value: 0 },
    sun = { value: 1 }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time, sun },
    vertexShader: `
      uniform float time;
      varying float strength;
      void main(){
        float x=position.x;
        float age=fract(position.y+time*(.8+.6*x));
        float angle=.035+.99*x;
        float side=position.z<.5?-1.:1.;
        float force=.7+fract(position.z*2.)*1.5;
        float dt=age*sqrt(8.*force/9.81);
        vec3 p=vec3(-1.-55.*cos(angle),.19,side*30.5*sin(angle));
        p+=vec3(3.2*age,dt*(sqrt(19.62*force)-4.905*dt),side*5.25*age);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(345./max(-mv.z,1.),1.,7.);
        strength=sin(age*3.14159)*(.84-.58*x);
      }`,
    fragmentShader: `
      uniform float sun;
      varying float strength;
      void main(){
        float a=1.-smoothstep(.13,.5,distance(gl_PointCoord,vec2(.5)));
        gl_FragColor=vec4(mix(vec3(.19,.31,.38),vec3(.94,1.,1.),sun),a*strength);
        #include <colorspace_fragment>
      }`,
  })
  const drops = new T.Points(points, material)
  drops.frustumCulled = false
  return {
    drops,
    update(t: number, light: number) {
      time.value = t
      sun.value = light
    },
  }
}
