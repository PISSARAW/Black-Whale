import * as THREE from 'three'
import { blackWhaleHull } from './blackWhaleHull'
import { escapePodAtSea } from './launchBaySet'

const haze = new THREE.Color(0x20334b)

function liner() {
  const root = blackWhaleHull()
  root.scale.setScalar(0.73)
  root.position.set(-14, 0, -164)
  root.rotation.y = 1.26
  return root
}

function sky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { haze: { value: haze }, zenith: { value: new THREE.Color(0x10172c) } },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 haze;
      uniform vec3 zenith;
      varying vec3 ray;
      void main() {
        vec3 dir = normalize(ray);
        float high = smoothstep(-.02, .36, dir.y);
        float clouds = sin(dir.x * 21.0 + dir.y * 58.0) * cos(dir.x * 11.0 - dir.y * 45.0);
        vec3 colour = mix(haze, zenith, high) * (1.0 + .045 * clouds);
        gl_FragColor = vec4(colour, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  return new THREE.Mesh(new THREE.SphereGeometry(200, 28, 18), material)
}

function waterSurface() {
  const clock = { value: 0 }
  const wake = { value: new THREE.Vector2() }
  const material = new THREE.ShaderMaterial({
    uniforms: { clock, wake, wakeStrength: { value: 1 }, haze: { value: haze } },
    vertexShader: `
      uniform float clock;
      varying vec3 seaPoint;
      void main() {
        vec3 p = position;
        p.y = .49 * sin(.62*p.x + .43*p.z - 1.94*clock)
          + .23 * sin(-.44*p.x + .86*p.z - 2.72*clock)
          + .105 * sin(1.7*p.x - 1.31*p.z - 4.13*clock);
        seaPoint = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `
      uniform float clock;
      uniform vec3 haze;
      uniform vec2 wake;
      uniform float wakeStrength;
      varying vec3 seaPoint;
      void main() {
        vec3 viewer = cameraPosition - seaPoint;
        float distanceToEye = length(viewer);
        float deep = cos(.62*seaPoint.x + .43*seaPoint.z - 1.94*clock);
        float swell = cos(-.44*seaPoint.x + .86*seaPoint.z - 2.72*clock);
        float ripples = cos(1.7*seaPoint.x - 1.31*seaPoint.z - 4.13*clock);
        vec2 slope = vec2(.62, .43) * (.49 * deep) + vec2(-.44, .86) * (.23 * swell) +
          vec2(1.7, -1.31) * (.066 * ripples);
        float detail = sin(seaPoint.z * 5.1 - seaPoint.x * 3.9 + clock * 2.2);
        slope += vec2(.023, .031) * detail * (1.0 - smoothstep(12.0, 52.0, distanceToEye));
        vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
        vec3 view = normalize(viewer);
        float reflected = pow(clamp(.80 - .57 * dot(view, n), 0.0, 1.0), 3.6);
        float moon = pow(max(0.0, dot(reflect(-view, n), normalize(vec3(.17,.52,-.89)))), 24.0);
        float froth = sin(seaPoint.z * 3.1 + seaPoint.x * 5.4) +
          cos(seaPoint.z * 6.7 - seaPoint.x * 2.7 - clock * 1.2);
        float foam = smoothstep(.48, .80, seaPoint.y) * smoothstep(.6, 1.66, froth);
        vec2 trail = seaPoint.xz - wake;
        float wash = exp(-abs(abs(trail.y - trail.x*.17) - 1.31 - max(-trail.x, 0.0)*.14)*3.2);
        wash *= (1.0-smoothstep(-.7, 5.5, trail.x)) * smoothstep(-13.0, -2.0, trail.x);
        wash *= smoothstep(-.45, 1.24, froth);
        vec3 dark = vec3(.006, .017, .030);
        vec3 colour = dark + vec3(.014, .026, .041) * reflected + vec3(.025,.043,.065) * moon +
          vec3(.046,.069,.094) * (foam + .6 * wash * wakeStrength);
        colour = mix(colour, haze, smoothstep(40.0, 219.0, distanceToEye) * .95);
        gl_FragColor = vec4(colour, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const plane = new THREE.PlaneGeometry(430, 430, 430, 430).rotateX(-Math.PI / 2)
  return {
    root: new THREE.Mesh(plane, material),
    clock,
    wake,
    wakeStrength: material.uniforms.wakeStrength!,
  }
}

export function escapeAtSeaStage(withLiner = true) {
  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(haze, 0.0038)
  const boat = escapePodAtSea()
  const water = waterSurface()
  const back = new THREE.DirectionalLight(0xb4ccff, 2.1)
  back.position.set(7, 8, -13)
  const bounce = new THREE.DirectionalLight(0x809bc3, 0.42)
  bounce.position.set(-6, 4, 6)
  const skyDome = sky()
  scene.add(
    skyDome,
    water.root,
    boat,
    back,
    bounce,
    new THREE.HemisphereLight(0x8199c2, 0x253049, 0.73),
  )
  if (withLiner) scene.add(liner())
  return { scene, boat, water, skyDome }
}

export function sailAtNight(
  t: number,
  camera: THREE.PerspectiveCamera,
  stage: ReturnType<typeof escapeAtSeaStage>,
) {
  const x = -1.3 + 1.42 * t
  const z = 0.42 + 0.34 * t
  const wave = 0.62 * x + 0.43 * z - 1.94 * t
  const cross = -0.44 * x + 0.86 * z - 2.72 * t
  stage.water.clock.value = t
  stage.water.wake.value.set(x, z)
  stage.boat.position.set(x, -0.63 + 0.49 * Math.sin(wave) + 0.23 * Math.sin(cross), z)
  stage.boat.rotation.set(
    0.057 * Math.cos(cross),
    -0.21 + 0.014 * t,
    0.16 * Math.cos(wave) - 0.047 * Math.cos(cross),
  )
  camera.up.set(0, 1, 0)
  camera.position.set(-6.8 + 0.35 * t, 3.56 + 0.12 * Math.cos(t * 1.34), 18.3 + 0.35 * t)
  camera.lookAt(-1.3 + 0.39 * t, 2.98, -0.14)
  camera.fov = 43
  camera.updateProjectionMatrix()
}
