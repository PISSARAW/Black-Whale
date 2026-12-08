import * as THREE from 'three'

const paper = new THREE.MeshBasicMaterial({ color: 0xe9e9e9, side: THREE.DoubleSide })
const ink = new THREE.MeshBasicMaterial({ color: 0x121212, side: THREE.DoubleSide })

export { mangaSky } from '../../src/lib/voyage/sky'

function birdMesh(color: THREE.Material) {
  const wing = new THREE.Shape()
  wing.moveTo(0, -0.12)
  wing.quadraticCurveTo(0.29, 0.48, 0.78, 0.28)
  wing.quadraticCurveTo(0.92, 0.2, 1.27, 0.45)
  wing.quadraticCurveTo(0.94, -0.08, 0.72, -0.16)
  wing.quadraticCurveTo(0.33, 0.04, 0, -0.27)
  const membrane = new THREE.ShapeGeometry(wing, 7)
  const left = new THREE.Mesh(membrane, color)
  const right = new THREE.Mesh(membrane, color)
  right.scale.x = -1
  const root = new THREE.Group()
  root.add(left, right)
  return { root, left, right }
}

function framePoint(camera: THREE.Camera, [x, y, distance]: [number, number, number]) {
  const ray = new THREE.Vector3(x, y, 0.8).unproject(camera)
  return ray.sub(camera.position).normalize().multiplyScalar(distance).add(camera.position)
}

export function foregroundBirds() {
  const group = new THREE.Group()
  const birds = Array.from({ length: 28 }, (_, i) => {
    const bird = birdMesh(i < 6 ? paper : ink)
    group.add(bird.root)
    return bird
  })
  function update(t: number, camera: THREE.Camera, pass = 0) {
    const foreground = [
      [0.88, 0.23, 18],
      [0.52, -0.3, 24],
      [0.65, -0.1, 37],
      [-0.81, -0.15, 33],
      [-0.62, -0.35, 44],
      [0.93, -0.42, 30],
    ]
    birds.forEach(({ root, left, right }, i) => {
      const near = i < foreground.length
      const x = near ? foreground[i]![0]! : -0.95 + ((i * 1.73) % 1.12)
      const y = near ? foreground[i]![1]! : 0.27 + ((i * 0.37) % 0.57)
      const distance = near ? foreground[i]![2]! : 67
      const bank = i === 0 ? pass : 0
      root.position.copy(
        framePoint(camera, [
          x - t * 0.025 - bank * 0.95,
          y + 0.038 * Math.sin(t * 5 + i) + bank * 0.16,
          distance / (1 + bank * 0.88),
        ]),
      )
      root.quaternion.copy(camera.quaternion)
      root.rotateZ(0.2 * Math.sin(t * 3 + i))
      root.scale.setScalar(near ? 0.78 : 0.28)
      const beat = 0.38 * Math.sin(t * 7.2 + i * 2.3)
      left.rotation.y = beat
      right.rotation.y = -beat
    })
  }

  return { group, update }
}

export function flyingFish() {
  const shape = new THREE.Shape()
  shape.moveTo(-0.8, 0)
  shape.quadraticCurveTo(-0.4, 0.29, 0.45, 0.12)
  shape.lineTo(0.79, 0.27)
  shape.lineTo(0.7, 0)
  shape.lineTo(0.84, -0.23)
  shape.lineTo(0.45, -0.08)
  shape.quadraticCurveTo(-0.25, -0.26, -0.8, 0)
  const body = new THREE.ShapeGeometry(shape, 8)
  const group = new THREE.Group()
  const fish = Array.from({ length: 4 }, () => {
    const creature = new THREE.Mesh(body, paper)
    group.add(creature)
    return creature
  })
  function update(t: number, camera: THREE.Camera) {
    fish.forEach((creature, i) => {
      const hop = (t * 0.47 + 0.17 * i + 0.53) % 1
      creature.position.copy(
        framePoint(camera, [
          0.46 + 0.15 * i - 0.14 * hop,
          -0.94 + 1.04 * hop * (1 - hop),
          18 + i * 5,
        ]),
      )
      creature.quaternion.copy(camera.quaternion)
      creature.rotateZ(-0.75 + 2.2 * hop)
      creature.scale.setScalar(0.91 - i * 0.12)
    })
  }

  return { group, update }
}

export function flare() {
  const textureCanvas = document.createElement('canvas')
  textureCanvas.width = textureCanvas.height = 512
  const pen = textureCanvas.getContext('2d')!
  const light = pen.createRadialGradient(256, 256, 2, 256, 256, 240)
  light.addColorStop(0, 'rgba(255,255,255,1)')
  light.addColorStop(0.11, 'rgba(255,255,255,.97)')
  light.addColorStop(0.3, 'rgba(255,255,255,.19)')
  light.addColorStop(1, 'rgba(255,255,255,0)')
  pen.fillStyle = light
  pen.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 35; i++) {
    const angle = i * 2.399963
    const rayLength = 100 + ((i * 37) % 140)
    pen.save()
    pen.translate(256, 256)
    pen.rotate(angle)
    const ray = pen.createLinearGradient(0, 0, rayLength, 0)
    ray.addColorStop(0, 'rgba(255,255,255,.86)')
    ray.addColorStop(1, 'rgba(255,255,255,0)')
    pen.fillStyle = ray
    pen.fillRect(10, -0.75, rayLength, 1.5)
    pen.restore()
  }
  const map = new THREE.CanvasTexture(textureCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false }),
  )
  sprite.scale.set(33, 33, 1)
  sprite.position.set(-32, 34, -12)
  return sprite
}

export function searchlights() {
  const root = new THREE.Group()
  for (const z of [-11, 11]) {
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(9, 115, 24, 1, true).translate(0, -57.5, 0).rotateZ(-Math.PI / 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 tex;
          varying vec3 normalView;
          varying vec3 pointView;
          void main() {
            tex = uv;
            vec4 view = modelViewMatrix * vec4(position, 1.);
            normalView = normalMatrix * normal;
            pointView = view.xyz;
            gl_Position = projectionMatrix * view;
          }`,
        fragmentShader: `
          varying vec2 tex;
          varying vec3 normalView;
          varying vec3 pointView;
          void main() {
            float facing = abs(dot(normalize(normalView), normalize(pointView)));
            float falloff = smoothstep(.02, .54, facing) * smoothstep(.0, .54, tex.y);
            gl_FragColor = vec4(.66,.77,.94, .18 * falloff);
          }`,
      }),
    )
    beam.position.set(-46, 15, z)
    beam.rotation.y = z * 0.023
    beam.rotation.z = 0.065
    root.add(beam)
  }
  return root
}

export function funnelSmoke() {
  const size = 96
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const pen = canvas.getContext('2d')!
  for (let i = 0; i < 9; i++) {
    const x = 48 + 20 * Math.sin(i * 2.4)
    const y = 48 + 17 * Math.cos(i * 2.2)
    const haze = pen.createRadialGradient(x, y, 0, x, y, 25)
    haze.addColorStop(0, 'rgba(230,230,230,.38)')
    haze.addColorStop(1, 'rgba(170,170,170,0)')
    pen.fillStyle = haze
    pen.fillRect(0, 0, size, size)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const group = new THREE.Group()
  const puffs = Array.from({ length: 19 }, () => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }),
    )
    group.add(sprite)
    return sprite
  })
  function update(origin: THREE.Vector3, t: number) {
    puffs.forEach((puff, i) => {
      const age = (i / puffs.length + t * 0.17) % 1
      puff.position.set(
        origin.x + 37 * age,
        origin.y + 13 * age ** 0.57,
        origin.z + 4 * age * Math.sin(2.4 * i + t * 0.58),
      )
      puff.scale.setScalar(0.7 + 7.6 * age)
      puff.material.opacity = 0.85 * Math.sin(Math.PI * age) ** 0.68
    })
  }
  return { group, update }
}
