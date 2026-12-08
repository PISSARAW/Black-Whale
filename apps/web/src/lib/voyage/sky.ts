import * as THREE from 'three'

type SkyPalette = {
  horizon: { value: THREE.Color }
  zenith: { value: THREE.Color }
  cloud: { value: THREE.Color }
  tint: { value: number }
}

export function mangaSky(colors?: SkyPalette) {
  const daylight = { value: 1 }
  const palette = colors ?? {
    horizon: { value: new THREE.Color() },
    zenith: { value: new THREE.Color() },
    cloud: { value: new THREE.Color() },
    tint: { value: 0 },
  }
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { daylight, ...palette },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform float daylight;
      uniform vec3 horizon;
      uniform vec3 zenith;
      uniform vec3 cloud;
      uniform float tint;
      varying vec3 ray;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x),
          mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
      }
      void main() {
        vec3 dir = normalize(ray);
        vec2 p = vec2(15.*atan(dir.z, dir.x), 23.*dir.y);
        float veils = noise(p) + .43*noise(p*2.35) + .19*noise(p*6.13) + .085*noise(p*14.);
        float cover = smoothstep(.67, .92, veils);
        float edge = smoothstep(.65, .71, veils)*(1.-smoothstep(.72,.79,veils));
        float low = exp(-8.*abs(dir.y));
        float night = .003 + low*.052 + cover*.029;
        float day = .67 + cover*.27 - edge*.13 - low*.12;
        float tone = mix(night, day, daylight);
        vec3 clear = mix(horizon, zenith, smoothstep(-.02,.58,dir.y));
        float cloudVolume = noise(p+vec2(-.15,.22)) + .29*noise(p*2.35+vec2(-.31,.45));
        float bank = smoothstep(.60, .98, veils);
        vec3 cloudLight = mix(clear*.78, cloud, .48+.46*smoothstep(.35,1.05,cloudVolume));
        vec3 colored = mix(clear, cloudLight, bank*.97);
        colored -= vec3(min(.025, colored.g*.19)*edge);
        colored = mix(horizon, colored, smoothstep(-.048, .055, dir.y));
        gl_FragColor = vec4(mix(vec3(tone), colored, tint), 1.);
        #include <colorspace_fragment>
      }
    `,
  })
  return { mesh: new THREE.Mesh(new THREE.SphereGeometry(800, 42, 24), material), daylight }
}
