import * as THREE from 'three'

export function overcastNight() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec3 vRay;
      void main() {
        vRay = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vRay;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(41.73, 127.1))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 s = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), s.x),
                   mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), s.x), s.y);
      }

      float cloud(vec2 p) {
        float a = 0.0;
        float weight = 0.53;
        mat2 skew = mat2(1.63, 1.31, -1.31, 1.63);
        for (int i = 0; i < 4; ++i) {
          a += noise(p) * weight;
          p = skew * p + vec2(2.1, 4.7);
          weight *= 0.51;
        }
        return a;
      }

      void main() {
        vec3 direction = normalize(vRay);
        float y = direction.y;
        vec2 p = vec2(direction.x * 7.8, y * 18.2) + vec2(1.42 + uTime * 0.013, 5.34);
        float cover = cloud(p);
        float next = cloud(p + vec2(-0.027, 0.09));
        vec3 moonRay = normalize(vec3(0.36, 0.23, -1.0));
        float moon = pow(clamp(dot(direction, moonRay), 0.0, 1.0), 36.0);
        float crest = clamp(0.12 + (cover-next)*4.2, 0.0, 1.0);
        vec3 base = mix(vec3(0.015, 0.024, 0.039), vec3(0.005, 0.009, 0.017),
                        smoothstep(0.012, 0.31, y));
        float cap = smoothstep(0.004, 0.103, y);
        float cloudLight = cap * moon * (0.18 - 0.153*smoothstep(0.28, 0.56, cover) + 0.126 * crest);
        gl_FragColor = vec4(base + vec3(0.52, 0.72, 0.93) * cloudLight, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}
