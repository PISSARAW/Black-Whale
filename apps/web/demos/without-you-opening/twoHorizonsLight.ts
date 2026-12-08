import * as THREE from 'three'

function doorwayMask(aperture: THREE.Mesh) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x000000)
  const opening = new THREE.Mesh(
    aperture.geometry,
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    }),
  )
  const door = aperture.parent!
  opening.position.copy(door.position)
  opening.position.z = -0.02
  opening.scale.copy(door.scale).multiplyScalar(1.004)
  const leaf = door.getObjectByName('magical-worm-door-leaf')!.children[0] as THREE.Mesh
  const blank = new THREE.Mesh(
    leaf.geometry,
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
    }),
  )
  blank.matrixAutoUpdate = false
  blank.renderOrder = 2
  scene.add(opening, blank)
  return {
    scene,
    update() {
      leaf.updateWorldMatrix(true, false)
      blank.matrix.copy(leaf.matrixWorld)
      blank.matrixWorldNeedsUpdate = true
    },
  }
}

function renderTargets(renderer: THREE.WebGLRenderer) {
  const { width, height } = renderer.domElement
  const target = (type: THREE.TextureDataType) =>
    new THREE.WebGLRenderTarget(width, height, { type })
  const withDepth = (type: THREE.TextureDataType) => {
    const pass = target(type)
    pass.depthTexture = new THREE.DepthTexture(width, height, THREE.UnsignedIntType)
    return pass
  }
  return {
    boat: target(THREE.HalfFloatType),
    tunnel: withDepth(THREE.HalfFloatType),
    mask: withDepth(THREE.UnsignedByteType),
  }
}

function colourMix(target: ReturnType<typeof renderTargets>) {
  return new THREE.ShaderMaterial({
    uniforms: {
      boat: { value: target.boat.texture },
      tunnel: { value: target.tunnel.texture },
      mask: { value: target.mask.texture },
      doorDepth: { value: target.mask.depthTexture },
      tunnelDepth: { value: target.tunnel.depthTexture },
      tunnelSide: { value: 0 },
      iris: { value: 1 },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 sampleUv;
      void main() {
        sampleUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D boat;
      uniform sampler2D tunnel;
      uniform sampler2D mask;
      uniform sampler2D doorDepth;
      uniform sampler2D tunnelDepth;
      uniform float tunnelSide;
      uniform float iris;
      varying vec2 sampleUv;
      void main() {
        vec3 capsule = texture2D(boat, sampleUv).rgb * vec3(1.12, 0.96, 0.83);
        vec3 image = capsule;
        if (tunnelSide > 0.5) {
          vec3 stable = texture2D(tunnel, sampleUv).rgb * vec3(0.84, 0.93, 1.10);
          float front = step(texture2D(doorDepth, sampleUv).r - 0.000012,
            texture2D(tunnelDepth, sampleUv).r);
          image = mix(stable, capsule, texture2D(mask, sampleUv).r * front);
        }
        vec2 centred = (sampleUv - 0.5) * vec2(1.0, 0.78);
        float vignette = 1.0 - 0.29 * smoothstep(0.16, 0.63, length(centred));
        gl_FragColor = vec4(image * vignette * iris, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
}

export function horizonComposite(renderer: THREE.WebGLRenderer, aperture: THREE.Mesh) {
  const mask = doorwayMask(aperture)
  const target = renderTargets(renderer)
  const screen = new THREE.Scene()
  const screenCamera = new THREE.Camera()
  const material = colourMix(target)
  screen.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material))
  return {
    drawCabin(cabin: THREE.Scene, camera: THREE.PerspectiveCamera) {
      renderer.setRenderTarget(target.boat)
      renderer.render(cabin, camera)
    },
    drawDoorway(tunnel: THREE.Scene, camera: THREE.PerspectiveCamera) {
      const inTunnel = camera.position.z > 0.04
      material.uniforms.tunnelSide!.value = Number(inTunnel)
      if (!inTunnel) return
      renderer.setRenderTarget(target.tunnel)
      renderer.render(tunnel, camera)
      mask.update()
      renderer.setRenderTarget(target.mask)
      renderer.render(mask.scene, camera)
    },
    present(light: number) {
      material.uniforms.iris!.value = light
      renderer.setRenderTarget(null)
      renderer.render(screen, screenCamera)
    },
  }
}

export function skinExposure(root: THREE.Object3D, onSea: boolean) {
  const light = {
    keyPoint: { value: new THREE.Vector3() },
    keyEnergy: { value: 1 },
    inkTint: { value: new THREE.Color(onSea ? 0xffe6cb : 0xc4d9fd) },
  }
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh && node.material instanceof THREE.MeshBasicMaterial)) return
    const material = node.material.clone()
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, light)
      shader.vertexShader =
        'varying vec3 inkPosition;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\ninkPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        )
      shader.fragmentShader =
        `
        varying vec3 inkPosition;
        uniform vec3 keyPoint;
        uniform float keyEnergy;
        uniform vec3 inkTint;
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 normal = normalize(cross(dFdx(inkPosition), dFdy(inkPosition)));
        vec3 key = normalize(keyPoint - inkPosition);
        float edge = pow(1.0 - abs(dot(normal, normalize(cameraPosition - inkPosition))), 2.2);
        float lit = max(0.0, dot(normal, key)) * keyEnergy;
        outgoingLight *= inkTint * (0.56 + 0.48 * lit + 0.11 * edge);
        #include <opaque_fragment>
      `,
        )
    }
    node.material = material
  })
  return (point: THREE.Vector3, energy: number) => {
    light.keyPoint.value.copy(point)
    light.keyEnergy.value = energy
  }
}

export function sillReflection(scene: THREE.Scene) {
  const tint = new THREE.Color(0xf4b585)
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      tint: { value: tint },
      water: { value: 0 },
      swell: { value: 0 },
      opening: { value: 1 },
    },
    vertexShader: `
      varying vec2 floorUv;
      void main() {
        floorUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 tint;
      uniform float water;
      uniform float swell;
      uniform float opening;
      varying vec2 floorUv;
      void main() {
        vec2 p = vec2(floorUv.x - 0.5, 1.0 - floorUv.y);
        float edge = abs(p.x - 0.29 * (1.0 - opening) - swell * p.y * 0.8);
        float width = (0.36 - p.y * 0.15) * opening;
        float wedge = (1.0 - smoothstep(width * 0.63, width + 0.027, edge)) * pow(1.0 - p.y, 2.4);
        float ripple = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(38.0 * p.y + 6.0 * p.x - water), 3.0);
        gl_FragColor = vec4(tint, wedge * ripple * 0.76 * opening);
      }
    `,
  })
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.58), material)
  beam.rotation.x = -Math.PI / 2
  beam.position.set(0, 0.001, 0.813)
  scene.add(beam)
  return (t: number, swell: number, opening: number) => {
    material.uniforms.water!.value = t * 3.13
    material.uniforms.swell!.value = swell
    material.uniforms.opening!.value = opening
    beam.visible = opening > 0
  }
}
