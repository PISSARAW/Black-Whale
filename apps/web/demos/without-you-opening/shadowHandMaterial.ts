import * as THREE from 'three'

function spectralSurface(trail: boolean) {
  return new THREE.ShaderMaterial({
    uniforms: { uTrail: { value: trail ? 1 : 0 } },
    transparent: trail,
    depthWrite: !trail,
    side: THREE.FrontSide,
    vertexShader: `
      varying vec3 vNormalEye;
      varying vec3 vEye;
      varying vec3 vLocal;
      void main() {
        vLocal = position;
        vNormalEye = normalMatrix * normal;
        vec4 eye = modelViewMatrix * vec4(position, 1.0);
        vEye = -eye.xyz;
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      uniform float uTrail;
      varying vec3 vNormalEye;
      varying vec3 vEye;
      varying vec3 vLocal;
      void main() {
        float edge = 1.0 - abs(dot(normalize(vNormalEye), normalize(vEye)));
        float strand = 0.72 + 0.28 * sin(vLocal.y * 21.0 + vLocal.x * 7.0 + vLocal.z * 3.0);
        float sheen = smoothstep(0.31, 0.98, edge) * strand;
        vec3 dark = vec3(0.0035, 0.0049, 0.0092);
        vec3 blue = vec3(0.067, 0.094, 0.126);
        float veil = (1.0 - smoothstep(0.23, 0.99, abs(vLocal.y))) * (0.08 + 0.14 * sheen);
        gl_FragColor = vec4(mix(dark, blue, sheen * 0.67), mix(1.0, veil, uTrail));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

export const clawInk = spectralSurface(false)
export const wristMist = spectralSurface(true)
