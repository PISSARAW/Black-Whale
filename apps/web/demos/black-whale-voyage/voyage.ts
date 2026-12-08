import * as THREE from 'three'
import { gulls } from './gulls'
import { voyageHull } from './hull'
import { openSea } from './water'

const fps = 24
const duration = 10
const width = Number(new URLSearchParams(location.search).get('width') ?? 960)
const height = Math.round((width * 610) / 920 / 2) * 2
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setSize(width, height)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.12
document.body.append(renderer.domElement)

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(38, width / height, 0.3, 1100)
const phase = { value: 0 }
const ship = voyageHull()
const { flock, fly } = gulls()

const sky = new THREE.Mesh(
  new THREE.SphereGeometry(490, 48, 24),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 ray;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x),
          mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
      }
      void main() {
        vec3 dir = normalize(ray);
        float high = smoothstep(-.045, .32, dir.y);
        vec3 color = mix(vec3(.089, .152, .190), vec3(.013, .028, .063), high);
        vec2 layer = vec2(8.*dir.x + 3.*dir.z, 42.*dir.y + 1.4*dir.x);
        float cloud = noise(layer) + .36*noise(layer*2.9) + .13*noise(layer*8.1);
        float glow = pow(max(0., dot(dir, normalize(vec3(-.77, .12, -.77)))), 7.);
        color += (vec3(.11, .073, .046)*glow - .058*smoothstep(.42, 1.22, cloud))
          * smoothstep(-.02, .10, dir.y) * (1.-.75*high);
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }
    `,
  }),
)

const rim = new THREE.DirectionalLight(0xf1dfc4, 3.8)
rim.position.set(-32, 90, -26)
const fill = new THREE.DirectionalLight(0xc3d7ed, 0.61)
fill.position.set(-12, 44, 75)
scene.add(
  sky,
  openSea(phase),
  ship,
  flock,
  rim,
  fill,
  new THREE.HemisphereLight(0xb1cbe0, 0x263e50, 1.44),
)

function draw(frame: number) {
  const angle = (frame / (fps * duration)) * Math.PI * 2
  phase.value = angle
  ship.position.y = 0.19 * Math.sin(angle * 2)
  ship.rotation.set(0.005 * Math.sin(angle * 2 + 0.6), 0, 0.003 * Math.cos(angle * 2))
  const sweep = (1 - Math.cos(angle)) / 2
  const bearing = 0.97 - 0.86 * sweep
  const radius = 150 + 19 * sweep
  camera.position.set(-radius * Math.cos(bearing), 38 - 30 * sweep, radius * Math.sin(bearing))
  camera.lookAt(-5, 23, 0)
  fly(angle)
  sky.position.copy(camera.position)
  renderer.render(scene, camera)
}

Object.assign(window, {
  voyageCapture: {
    fps,
    frames: fps * duration,
    jpeg(frame: number) {
      draw(frame)
      return renderer.domElement.toDataURL('image/jpeg', 0.96).split(',')[1]
    },
  },
})
