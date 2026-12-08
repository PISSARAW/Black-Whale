import * as T from 'three'
import { part, placeWorld, preserveRig, reachJoint } from './tour-pose'

const smooth = T.MathUtils.smoothstep

const floor = -0.02
const down = new T.Vector3(0, -6.4, 0)
const tau = Math.PI * 2

function groundRig(figure: T.Object3D) {
  const feet = [part(figure, 'knee-left'), part(figure, 'knee-right')].filter(
    (part): part is T.Object3D => part !== undefined,
  )
  const box = new T.Box3()
  const position = new T.Vector3()
  return () => {
    box.makeEmpty()
    for (const foot of feet) box.expandByObject(foot)
    if (!box.isEmpty()) {
      figure.getWorldPosition(position)
      position.y += floor - box.min.y
      placeWorld(figure, position)
    }
  }
}

type Location = [number, number, number]

function crouch(
  figure: T.Object3D,
  hipHeight: number,
  {
    feet,
    knees,
    rearFootPitch = 0,
  }: { feet: [Location, Location]; knees: [Location, Location]; rearFootPitch?: number },
) {
  const handles = [reachJoint(figure, 'leg', 'left'), reachJoint(figure, 'leg', 'right')]
  const hip = part(figure, 'hip-left')!
  const from = part(figure, 'hip-right')!
  const left = new T.Vector3()
  const right = new T.Vector3()
  const pivot = new T.Vector3()
  const floorLegs = groundRig(figure)
  const footTargets = feet.map((p) => new T.Vector3(...p))
  const poles = knees.map((p) => new T.Vector3(...p))
  const toes = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), rearFootPitch)
  return (drop = 0, pelvis?: T.Vector3) => {
    hip.getWorldPosition(left)
    from.getWorldPosition(right)
    figure.getWorldPosition(pivot)
    pivot.y += hipHeight - drop - (left.y + right.y) * 0.5
    if (pelvis) {
      pivot.x += pelvis.x - (left.x + right.x) * 0.5
      pivot.z += pelvis.z - (left.z + right.z) * 0.5
    }
    placeWorld(figure, pivot)
    const flat = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), figure.rotation.y)
    for (const [i, leg] of handles.entries()) {
      leg.aim(footTargets[i], poles[i])
      const parent = leg.end.parent!.getWorldQuaternion(new T.Quaternion()).invert()
      leg.end.quaternion.copy(parent.multiply(flat))
      if (i === 0) leg.end.quaternion.multiply(toes)
    }
    floorLegs()
  }
}

function spineCaps(dog: T.Object3D, material: T.Material) {
  const legs: T.Object3D[] = []
  dog.traverse((node) => {
    if (/^(rear|front)-leg/.test(node.name)) legs.push(node)
  })
  const geometry = new T.SphereGeometry(1, 12, 9)
  for (const leg of legs) {
    const joint = new T.Mesh(geometry, material)
    joint.scale.set(0.091, 0.128, 0.096)
    joint.position.y = -0.029
    leg.add(joint)
  }
}

export function stagePinkCivil(scene: T.Scene, camera: T.PerspectiveCamera) {
  const finalCut = Boolean(scene.userData.finalCut)
  const pink = part(scene, 'clean-pink-civil')!
  const dog = part(scene, 'stray-dog')!
  const bowl = part(scene, 'dog-water-bowl')!
  const petHead = part(dog, 'head')!
  const tail = part(dog, 'tail')!
  if (finalCut) {
    tail.scale.set(0.74, 0.72, 0.67)
    tail.rotation.x = 0.29
    const hideTubeSeams = new T.MeshStandardMaterial({ color: 0x9c7658, roughness: 0.86 })
    spineCaps(dog, hideTubeSeams)
  }
  const spine = part(dog, 'spine')!
  const head = part(pink, 'head')!
  const skirt = part(pink, 'manga-jupe-mobile')
  const restore = preserveRig(pink)
  const ground = crouch(pink, 0.51, {
    feet: [
      [-0.88, 0.116, 0.12],
      [-0.21, 0.085, 0.53],
    ],
    knees: [
      [-0.65, 0.043, 0.38],
      [-0.14, 0.46, 0.83],
    ],
    rearFootPitch: 0.63,
  })
  const hands = [reachJoint(pink, 'arm', 'left'), reachJoint(pink, 'arm', 'right')]
  const poles = [new T.Vector3(-0.84, 0.42, 0.6), new T.Vector3(-0.04, 0.49, 0.43)]
  const rim = finalCut
    ? [new T.Vector3(-0.19, 0.092, 0.075), new T.Vector3(0.188, 0.096, 0.075)]
    : [new T.Vector3(-0.135, 0.074, 0.09), new T.Vector3(0.13, 0.074, -0.07)]
  const handsRest = [new T.Vector3(-0.62, 0.4, 0.36), new T.Vector3(-0.24, 0.39, 0.63)]
  if (finalCut) {
    const material = new T.MeshStandardMaterial({ color: 0x879daf, roughness: 0.42 })
    for (const x of [-0.185, 0.185]) {
      const ear = new T.Mesh(new T.SphereGeometry(1, 13, 9), material)
      ear.position.set(x, 0.078, 0.075)
      ear.scale.set(0.072, 0.019, 0.035)
      bowl.add(ear)
    }
  }
  const bowlStop = new T.Vector3(0.05, floor + 0.003, finalCut ? 0.81 : 0.72)
  const bowlStart = new T.Vector3(-0.33, 0.52, finalCut ? 0.68 : 0.47)
  const chest = new T.Vector3()
  const dish = new T.Vector3()
  const wrist = new T.Vector3()
  const elbow = new T.Vector3()
  const dogPosition = new T.Vector3(1.19, floor + 0.016, 0.75)
  const dogTravel = 0.68
  const legs: { joint: T.Object3D; rest: T.Quaternion; cycle: number; front: boolean }[] = []
  dog.traverse((node) => {
    if (/^(rear|front)-leg/.test(node.name)) {
      const front = node.name.startsWith('front')
      legs.push({
        joint: node,
        rest: node.quaternion.clone(),
        front,
        cycle: (node.position.x < 0 ? 1 : -1) * (front ? -1 : 1),
      })
    }
  })
  const axis = new T.Vector3(1, 0, 0)
  const rotation = new T.Quaternion()
  const spineRest = spine.quaternion.clone()
  const ripple = new T.Mesh(
    new T.TorusGeometry(0.105, 0.005, 8, 36),
    new T.MeshBasicMaterial({ color: 0xb5e7ee, transparent: true, opacity: 0 }),
  )
  ripple.rotation.x = -Math.PI / 2
  scene.add(ripple)
  const fill = new T.PointLight(0xffc7b2, 4.7, 7)
  fill.position.copy(camera.position).add(new T.Vector3(-1, 0.9, 0.08))
  scene.add(fill)

  return (_: number, time: number) => {
    const lower = smooth(time, 0.12, 1.04)
    const release = smooth(time, 1.06, 1.43)
    const watch = smooth(time, 1.37, 1.88)
    const bow = lower * (1 - 0.67 * release)
    restore()
    pink.rotation.set(0.13 + bow * 0.7, 0.51 + bow * 0.13, -0.025 - bow * 0.065, 'YXZ')
    chest.set(-0.56 + bow * 0.125, 0, 0.28 + bow * 0.07)
    ground(0.14 * bow, chest)
    if (skirt) {
      skirt.rotation.x = -0.27 - 0.39 * bow
      skirt.rotation.z = 0.05 + 0.1 * bow
    }
    head.rotation.set(0.16 + 0.14 * lower - 0.25 * watch, 0.18 + 0.37 * watch, -0.02)

    dish.copy(bowlStart).lerp(bowlStop, lower)
    dish.y += 0.035 * Math.sin(Math.PI * lower)
    placeWorld(bowl, dish)
    for (const [i, arm] of hands.entries()) {
      wrist.copy(dish).add(rim[i]).lerp(handsRest[i], release)
      elbow.copy(poles[i])
      elbow.y -= lower * 0.14
      if (finalCut) elbow.z += 0.23 * lower
      arm.aim(wrist, elbow)
    }

    const approach = smooth(time, 1.06, 1.72)
    const sniff = smooth(time, 1.58, 1.81)
    dog.position.copy(dogPosition)
    dog.position.x -= approach * dogTravel
    dog.rotation.y = -1.6 - 0.11 * approach
    const gait = Math.sin(approach * tau * 1.35) * Math.sin(Math.PI * approach) * 0.28
    spine.quaternion.copy(spineRest).multiply(rotation.setFromAxisAngle(axis, 0.23 * sniff))
    for (const { joint, rest, cycle, front } of legs)
      joint.quaternion
        .copy(rest)
        .multiply(rotation.setFromAxisAngle(axis, gait * cycle - (front ? 0.32 : 0.17) * sniff))
    petHead.rotation.set(
      0.06 + sniff * 0.72 + 0.055 * Math.sin(time * 21) * sniff,
      0.035 * Math.sin(time * 13) * sniff,
      0,
    )
    tail.rotation.y = Math.sin(time * 11) * (0.25 + 0.31 * approach)
    if (finalCut) tail.rotation.x = 0.35 + 0.15 * Math.cos(time * 11)

    const lap = (time * 3.1) % 1
    ripple.position.copy(dish)
    ripple.position.y += 0.073
    ripple.scale.setScalar(0.18 + 1.09 * lap)
    ripple.material.opacity = sniff * Math.sin(Math.PI * lap) * 0.3
  }
}

function domeMaterial(center: T.Vector3, spots: T.Vector4[]) {
  return new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    uniforms: { seconds: { value: 0 }, center: { value: center }, spots: { value: spots } },
    vertexShader: `
      varying vec3 worldPoint;
      varying vec3 viewDelta;
      varying vec3 viewNormal;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        worldPoint = (modelMatrix * vec4(position, 1.)).xyz;
        viewDelta = -mv.xyz;
        viewNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float seconds;
      uniform vec3 center;
      uniform vec4 spots[5];
      varying vec3 worldPoint;
      varying vec3 viewDelta;
      varying vec3 viewNormal;
      void main() {
        vec3 n = normalize(worldPoint - center);
        float angle = atan(n.z,n.x);
        float edge = pow(1. - abs(dot(normalize(viewNormal), normalize(viewDelta))), 4.3);
        float growth = smoothstep(.015,.39,seconds);
        float fromFloor = smoothstep(n.y - .17, n.y + .1, growth * 1.18);
        float crest = exp(-24. * abs(n.y - growth * 1.16)) * (1. - growth);
        float weave = pow(.5 + .5 * sin(37. * angle + 31. * n.y + sin(n.y * 19. - seconds * 7.) * 2.5), 27.);
        float impact = 0.;
        for (int i = 0; i < 5; i++) {
          float age = seconds - spots[i].w;
          float d = acos(clamp(dot(n,spots[i].xyz),-.9999,.9999));
          if (age >= 0. && age < .62) {
            impact += exp(-19. * abs(d - age * 3.7)) * (1. - age / .62);
            impact += exp(-18. * d - age * 17.) * 1.3;
          }
        }
        float rim = exp(-39. * n.y);
        vec3 color = mix(vec3(.50,.034,.22),vec3(1.,.55,.82),clamp(edge + impact + crest,0.,1.));
        float alpha = min(.91, fromFloor * (.065 + edge * .49 + weave * .19 + rim * .46) + impact * .58 + crest * .56);
        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
      }`,
  })
}

export function stagePinkShield(scene: T.Scene) {
  const pink = part(scene, 'clean-pink-armor')!
  const finalCut = Boolean(scene.userData.finalCut)
  const mother = part(scene, 'civile-abritee')!
  const child = part(scene, 'enfant-du-quartier-1')!
  const oldDome = part(scene, 'dome-protecteur-de-pink')
  if (oldDome) oldDome.visible = false
  scene.traverse((node) => {
    if (/^(kit-ferraille-et-epaves|fx-etincelles)/.test(node.name)) node.visible = false
  })
  const motherHead = part(mother, 'head')!
  const childHead = part(child, 'head')!
  const pinkHead = part(pink, 'head')!
  placeWorld(mother, new T.Vector3(finalCut ? -1.32 : -1.04, -0.31, finalCut ? 0.44 : 0.32))
  placeWorld(child, new T.Vector3(-0.72, -0.16, finalCut ? 0.73 : 0.83))
  mother.rotation.y = 0.45
  child.rotation.y = -0.18
  child.scale.multiplyScalar(0.77)
  const motherPose = preserveRig(mother)
  const pinkPose = preserveRig(pink)
  const pinkGround = crouch(pink, 0.53, {
    feet: [
      [0.23, 0.09, -0.24],
      [0.79, 0.09, 0.63],
    ],
    knees: [
      [0.16, 0.085, 0.42],
      [0.73, 0.51, 0.73],
    ],
  })
  const motherGround = crouch(mother, 0.4, {
    feet: [
      [-1.18, 0.075, -0.12],
      [-0.86, 0.075, 0.36],
    ],
    knees: [
      [-1.13, 0.087, 0.58],
      [-0.71, 0.36, 0.48],
    ],
  })
  const childGround = crouch(child, 0.32, {
    feet: [
      [-0.84, 0.068, 0.59],
      [-0.59, 0.068, 0.7],
    ],
    knees: [
      [-0.83, 0.069, 1.08],
      [-0.55, 0.09, 1.08],
    ],
  })
  pinkGround()
  motherGround()
  childGround()
  const motherNear = reachJoint(mother, 'arm', 'right')
  const motherFar = reachJoint(mother, 'arm', 'left')
  const shieldLeft = reachJoint(pink, 'arm', 'left')
  const shieldRight = reachJoint(pink, 'arm', 'right')
  const childBase = childHead.quaternion.clone()
  const childTurn = new T.Quaternion()
  const tilt = new T.Vector3(1, 0.3, 0).normalize()
  const center = new T.Vector3(0.02, floor, 0.13)
  const radius = 2.39
  const chunks = [
    { time: 0.45, yaw: -0.42, elevation: 0.71, size: 0.13 },
    { time: 0.66, yaw: 2.28, elevation: 0.64, size: 0.19 },
    { time: 0.89, yaw: 0.89, elevation: 0.55, size: 0.12 },
    { time: 1.17, yaw: 2.57, elevation: 1.11, size: 0.15 },
    { time: 1.46, yaw: 0.06, elevation: 0.89, size: 0.1 },
  ].map(({ time, yaw, elevation, size }, index) => {
    const direction = new T.Vector3(
      Math.cos(yaw) * Math.cos(elevation),
      Math.sin(elevation),
      Math.sin(yaw) * Math.cos(elevation),
    )
    const shard = new T.Mesh(
      new T.DodecahedronGeometry(size, 0),
      new T.MeshStandardMaterial({
        color: index % 2 ? 0x746465 : 0x544752,
        metalness: 0.58,
        roughness: 0.66,
      }),
    )
    const incoming = new T.Vector3(-direction.x * 2.2, -3.4 - index * 0.27, -direction.z * 2.2)
    const outgoing = incoming.clone().addScaledVector(direction, -1.56 * incoming.dot(direction))
    outgoing.y = Math.min(outgoing.y + 0.55, 2.4)
    const impact = center.clone().addScaledVector(direction, radius + size)
    const groundTime =
      (outgoing.y + Math.sqrt(outgoing.y ** 2 + 12.8 * (impact.y - floor - size))) / 6.4
    scene.add(shard)
    return { time, direction, size, shard, incoming, outgoing, impact, groundTime }
  })
  const material = domeMaterial(
    center,
    chunks.map(({ time, direction }) => new T.Vector4(...direction.toArray(), time)),
  )
  const shell = new T.Mesh(new T.SphereGeometry(radius, 80, 36, 0, tau, 0, Math.PI / 2), material)
  shell.position.copy(center)
  scene.add(shell)
  const palms = new T.PointLight(0xfd54a4, 0, 5)
  palms.position.set(0.4, 0.94, 0.81)
  scene.add(palms)
  const scratch = new T.Vector3()
  const motherHand = new T.Vector3()
  const centerHands = new T.Vector3()
  const leftOut = new T.Vector3(-0.37, 0.98, 0.68)
  const rightOut = new T.Vector3(1.25, 1.04, 0.47)
  const leftNear = new T.Vector3(0.17, 0.76, 0.59)
  const rightNear = new T.Vector3(0.65, 0.79, 0.6)
  return (_: number, time: number) => {
    const open = smooth(time, 0.035, 0.39)
    const flinch = Math.exp(-((time - 0.65) ** 2) / 0.013)
    pinkPose()
    pink.rotation.x += 0.095 * flinch
    pinkGround()
    pinkHead.rotation.y -= 0.24 * smooth(time, 0.37, 0.77) - 0.38 * smooth(time, 0.81, 1.18)
    shieldLeft.aim(scratch.copy(leftNear).lerp(leftOut, open), new T.Vector3(-0.12, 0.65, 0.45))
    shieldRight.aim(scratch.copy(rightNear).lerp(rightOut, open), new T.Vector3(0.96, 0.65, 0.32))
    shieldLeft.end.getWorldPosition(centerHands)
    centerHands.lerp(shieldRight.end.getWorldPosition(scratch), 0.5)
    palms.position.copy(centerHands)
    palms.intensity = open * 3.7 + 4.2 * flinch
    material.uniforms.seconds.value = time

    const gather = finalCut ? smooth(time, 0.59, 1.12) : smooth(time, 0.065, 0.48)
    motherPose()
    mother.rotation.y += 0.22 * gather
    mother.rotation.x += 0.1 * gather
    motherGround()
    if (finalCut) {
      mother.position.x -= 0.24 - 0.08 * gather
      mother.rotation.z -= 0.19 * flinch
    }
    motherHead.rotation.set(-0.24 + 0.51 * gather - 0.1 * flinch, 0.34 + 0.26 * gather, -0.15)
    childHead.quaternion
      .copy(childBase)
      .multiply(childTurn.setFromAxisAngle(tilt, 0.18 + 0.32 * gather))
    childHead.getWorldPosition(motherHand)
    motherHand.add(new T.Vector3(-0.122, -0.19, 0.09))
    motherHand.lerp(new T.Vector3(-0.74, 0.46, 0.65), 1 - gather)
    motherNear.aim(motherHand, new T.Vector3(-0.83, 0.46, 0.76))
    childHead.getWorldPosition(motherHand)
    motherHand.add(new T.Vector3(0.03, -0.15, -0.14))
    motherHand.lerp(new T.Vector3(-0.91, 0.52, 0.47), 1 - gather)
    motherFar.aim(motherHand, new T.Vector3(-0.92, 0.69, 0.2))

    for (const { time: hit, shard, impact, incoming, outgoing, direction, groundTime } of chunks) {
      const dt = time - hit
      const step = Math.min(dt, groundTime)
      if (finalCut) shard.visible = hit > 0.72 && time > 0.92
      shard.position.copy(impact).addScaledVector(dt < 0 ? incoming : outgoing, step)
      shard.position.addScaledVector(down, 0.5 * step * step)
      if (dt >= 0) {
        scratch.copy(shard.position).sub(center)
        const gap = shard.geometry.parameters.radius + radius
        if (scratch.lengthSq() < gap * gap)
          shard.position.copy(center).addScaledVector(scratch.normalize(), gap)
      }
      shard.rotation.set(1.3 + step * 6.1, direction.x - step * 4.8, 0.45 + step * 5.2)
    }
  }
}
