import * as THREE from 'three'
import type { IslandWeather } from '../islandWeather'

export function makeIslandSky(scene: THREE.Scene) {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      horizon: { value: new THREE.Color() },
      zenith: { value: new THREE.Color() },
      sunlight: { value: new THREE.Vector3() },
      time: { value: 0 },
      daylight: { value: 1 },
      overcast: { value: 0 },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 horizon;
      uniform vec3 zenith;
      uniform vec3 sunlight;
      uniform float time;
      uniform float daylight;
      uniform float overcast;
      varying vec3 direction;

      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * 0.1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
                   mix(hash(i + vec2(0,1)), hash(i + 1.0), f.x), f.y);
      }

      void main() {
        vec3 ray = normalize(direction);
        float height = smoothstep(-0.025, 0.77, ray.y);
        float sun = max(dot(ray, sunlight), 0.0);
        float moon = max(dot(ray, -sunlight), 0.0);
        vec3 color = mix(horizon, zenith, height);
        color += vec3(0.56, 0.29, 0.11) * pow(sun, 14.0) * (1.0 - 0.68 * overcast);
        color += vec3(1.0, 0.77, 0.45) * smoothstep(0.9994, 0.9997, sun);
        color += vec3(0.48, 0.64, 0.81) * smoothstep(0.9993, 0.9996, moon) * (1.0 - daylight);
        vec2 angles = vec2(atan(ray.z, ray.x), asin(ray.y)) * 155.0;
        float star = step(0.987, hash(floor(angles))) * (1.0 - smoothstep(0.04, 0.21, length(fract(angles) - 0.5)));
        color += vec3(0.43, 0.52, 0.65) * star * (1.0 - daylight) * height;

        vec2 drift = ray.xz * (4.8 / max(0.12, ray.y + 0.3)) + vec2(time * 0.036, -time * 0.011);
        float cloud = noise(drift) * 0.57 + noise(drift * 2.07) * 0.29 + noise(drift * 4.19) * 0.14;
        float cover = smoothstep(0.66 - overcast * 0.38, 0.85 - overcast * 0.28, cloud);
        cover *= smoothstep(-0.006, 0.18, ray.y) * 0.94;
        vec3 cloudLight = mix(vec3(0.034, 0.046, 0.071), vec3(0.47, 0.55, 0.6), daylight);
        cloudLight *= mix(1.22, 0.44, cover * overcast);
        gl_FragColor = vec4(mix(color, cloudLight, cover), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  const sky = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 24), material)
  scene.add(sky)
  const nightHorizon = new THREE.Color('#334762')
  const nightZenith = new THREE.Color('#101a37')
  const dayHorizon = new THREE.Color('#d2dfd8')
  const dayZenith = new THREE.Color('#6499bb')
  const dusk = new THREE.Color('#e3ab86')
  const storm = new THREE.Color('#8a9ba8')
  const fog = new THREE.FogExp2('#c1d3cb', 0.0058)
  scene.fog = fog

  return (time: number, focus: THREE.Vector3, weather: IslandWeather) => {
    const { daylight, twilight, overcast, snow, rain, angle } = weather
    const { horizon, zenith, sunlight } = material.uniforms
    sky.position.copy(focus)
    material.uniforms.time.value = time
    material.uniforms.daylight.value = daylight
    material.uniforms.overcast.value = overcast
    sunlight.value.set(-Math.cos(angle), Math.sin(angle), -0.33).normalize()
    horizon.value
      .copy(nightHorizon)
      .lerp(dayHorizon, daylight)
      .lerp(dusk, twilight * 0.47 * (1 - overcast))
    horizon.value.lerp(storm, overcast * (0.12 + daylight * 0.43))
    zenith.value
      .copy(nightZenith)
      .lerp(dayZenith, daylight)
      .lerp(horizon.value, overcast * 0.25)
    fog.color.copy(horizon.value)
    fog.density = 0.0058 + 0.0032 * overcast + 0.005 * rain + 0.009 * snow
    return fog.color
  }
}
