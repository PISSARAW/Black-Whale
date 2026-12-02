import * as THREE from 'three'
import { WAKE_LIFETIME, WATER_CURRENT, type WakeSample } from './bungeeSimulation'

const MAX_SAMPLES = 250
const ACROSS = 8

/** The foam stays where it was deposited, then spreads and drifts with the water. */
export function createBungeeWake(heightAt: (x: number, z: number) => number) {
  const geometry = new THREE.BufferGeometry()
  const count = MAX_SAMPLES * (ACROSS + 1)
  const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(
    THREE.DynamicDrawUsage,
  )
  const foam = new THREE.BufferAttribute(new Float32Array(count * 2), 2).setUsage(
    THREE.DynamicDrawUsage,
  )
  const triangles = []
  for (let row = 0; row < MAX_SAMPLES - 1; row++) {
    for (let col = 0; col < ACROSS; col++) {
      const a = row * (ACROSS + 1) + col
      const b = a + ACROSS + 1
      triangles.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  geometry.setAttribute('position', position)
  geometry.setAttribute('foam', foam)
  geometry.setIndex(triangles)
  geometry.setDrawRange(0, 0)
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      attribute vec2 foam;
      varying vec2 wash;
      varying vec2 waterPoint;
      void main() {
        wash = foam;
        waterPoint = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 wash;
      varying vec2 waterPoint;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = smoothstep(0., 1., fract(p));
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x),
          mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
      }
      void main() {
        float side = abs(wash.x);
        float churning = noise(waterPoint * 3.) + .42 * noise(waterPoint * 10.);
        float churn = (1. - smoothstep(.13, .65, side)) * .65;
        float crest = (1. - smoothstep(.05, .24, abs(side - .66))) * .8;
        float alpha = wash.y * (churn + crest) * smoothstep(.23, .95, churning);
        gl_FragColor = vec4(vec3(.71, .91, .94), alpha);
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false

  function update(samples: WakeSample[], time: number) {
    // At 20 Hz the twelve-second history fits inside the preallocated buffer.
    samples.forEach((sample, row) => {
      const age = time - sample.time
      const width = 0.54 + Math.min(age, WAKE_LIFETIME) * (0.12 + 0.08 * sample.speed)
      const opacity = Math.max(0, 1 - age / WAKE_LIFETIME) ** 1.5 * Math.min(1, sample.speed / 1.5)
      const sin = Math.sin(sample.heading)
      const cos = Math.cos(sample.heading)
      for (let col = 0; col <= ACROSS; col++) {
        const across = (2 * col) / ACROSS - 1
        const x = sample.x + WATER_CURRENT.x * age - sin * across * width
        const z = sample.z + WATER_CURRENT.z * age + cos * across * width
        const vertex = row * (ACROSS + 1) + col
        position.setXYZ(vertex, x, heightAt(x, z) + 0.045, z)
        foam.setXY(vertex, across, opacity)
      }
    })
    position.needsUpdate = true
    foam.needsUpdate = true
    geometry.setDrawRange(0, Math.max(0, samples.length - 1) * ACROSS * 6)
  }

  return { mesh, update }
}
