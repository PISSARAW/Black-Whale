import * as THREE from 'three'

export function passingSleeve(renderer: THREE.WebGLRenderer) {
  const layer = new THREE.Scene()
  const lens = new THREE.Camera()
  const material = new THREE.ShaderMaterial({
    uniforms: { travel: { value: 0 }, colour: { value: new THREE.Color(0x100f14) } },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec2 seam;
      void main() { seam = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `uniform float travel; uniform vec3 colour; varying vec2 seam;
      void main() {
        float grain = sin(seam.y * 103.0 + seam.x * 17.0) * 0.035;
        float distanceToSleeve = abs(seam.x - travel + (seam.y - 0.5) * 0.14);
        float cover = 1.0 - smoothstep(0.58, 0.69, distanceToSleeve);
        gl_FragColor = vec4(colour * (0.87 + grain + 0.24 * seam.y), cover);
        #include <colorspace_fragment>
      }`,
  })
  layer.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))
  return (phase: number, direction = 1) => {
    if (phase <= -1 || phase >= 1) return
    material.uniforms.travel.value = 0.5 + 1.24 * phase * direction
    const clear = renderer.autoClear
    renderer.autoClear = false
    renderer.render(layer, lens)
    renderer.autoClear = clear
  }
}
