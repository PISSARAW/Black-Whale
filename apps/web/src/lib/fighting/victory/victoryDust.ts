import { Mesh, PlaneGeometry, ShaderMaterial } from 'three'

export function createVictoryDustPlume() {
  return new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { opacity: { value: 0 }, drift: { value: 0 } },
      vertexShader: `
      varying vec2 dustUv;
      void main() {
        dustUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
      fragmentShader: `
      varying vec2 dustUv;
      uniform float opacity, drift;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float smoke(vec2 p) {
        vec2 corner = floor(p), offset = fract(p);
        offset = offset * offset * (3.0 - 2.0 * offset);
        return mix(mix(hash(corner), hash(corner + vec2(1,0)), offset.x),
          mix(hash(corner + vec2(0,1)), hash(corner + vec2(1,1)), offset.x), offset.y);
      }
      void main() {
        vec2 point = dustUv * 2.0 - 1.0;
        float rim = 1.0 - smoothstep(0.18, 1.0, length(point));
        float cloud = smoke(dustUv * 5.0 + vec2(-drift, 0.0)) * 0.7 +
          smoke(dustUv * 12.0 + vec2(-drift * 1.4, drift * 0.25)) * 0.3;
        gl_FragColor = vec4(mix(vec3(0.19,0.24,0.31), vec3(0.45,0.33,0.24), cloud),
          rim * rim * cloud * opacity);
        #include <colorspace_fragment>
      }
    `,
    }),
  )
}
