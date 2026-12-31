import type { Group, Material } from 'three'

import type { Geometry, Outlined, Three } from './silentMajorityParts'

// Façade: the puppet's costume and mask moved out, their import path did not.
export { addSilentMajorityCostume } from './silentMajorityCostume'
export { addSilentMajorityMask } from './silentMajorityMask'

interface CostumeBuild {
  THREE: Three
  geometry: Geometry
  outlined: Outlined
  figure: Group
  cloth: Material
  ink: Material
  accent: Material
  dark: Material
  skin?: Material
  hair?: Material
}

/**
 * A gown that is nobody in particular — ADR-005 §4-P1.
 *
 * `gown` used to mean Morena: the value existed because she was the only
 * person aboard wearing one, so every body the wardrobe put in a gown got her
 * scars, her neckline and her sutured seam. That was invisible for as long as
 * nobody named was drawn; the moment eight queens and four princesses are
 * declared it becomes a room full of Morenas.
 *
 * So the garment is separated from the person. This is the garment — a floor
 * length skirt, a sash and a high collar, nothing that says who is inside it —
 * and `addMorenaDetails` keeps everything that does. It is drawn only for a
 * body with a declared likeness, which is what keeps the promise that an
 * undeclared one renders exactly as it did before.
 */
export function addCourtGown(build: CostumeBuild): void {
  const { THREE, geometry, outlined, figure, cloth, ink, accent } = build
  const skirt = outlined({
    THREE,
    geometry: geometry(THREE, 'court:gown', () => new THREE.CylinderGeometry(0.24, 0.4, 1.27, 8)),
    material: cloth,
    ink,
  })
  skirt.name = 'court-gown'
  skirt.position.y = 0.485
  figure.add(skirt)

  const sash = new THREE.Mesh(
    geometry(THREE, 'court:sash', () => new THREE.CylinderGeometry(0.25, 0.25, 0.09, 8)),
    accent,
  )
  sash.position.y = 1.06
  figure.add(sash)

  // The high collar is what separates a court gown from a nightdress at
  // twenty-four metres, which is the distance the LOD hands over at.
  const collar = new THREE.Mesh(
    geometry(THREE, 'court:collar', () => new THREE.CylinderGeometry(0.14, 0.17, 0.16, 8, 1, true)),
    cloth,
  )
  collar.position.y = 1.5
  figure.add(collar)
}

interface MorenaBuild extends CostumeBuild {
  head: Group
  seated: boolean
}

/** Morena's manga identifiers layered over the shared articulated anatomy. */
export function addMorenaDetails(build: MorenaBuild): void {
  const { THREE, head, accent } = build
  const skin = build.skin ?? build.accent
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xfff8f4 })
  const hair = build.hair ?? accent
  const hairShade = (hair as import('three').MeshBasicMaterial).clone()
  hairShade.color.multiplyScalar(0.65)

  // The reference gives her a softer, slightly wider face than the common
  // narrow profile. Keep the long jaw, but leave enough cheek for the sutured
  // seam and the heavy-lidded eyes to remain separate marks.
  head.scale.x *= 1.08

  addMorenaGown(build, skin)
  addMorenaHair(build, hair, hairShade)
  addMorenaFace(build, eyeWhite)
  addMorenaScars(build)
  addMorenaExpressions(build)
}

function addMorenaGown(build: MorenaBuild, skin: Material): void {
  const { THREE, geometry, outlined, figure, cloth, ink, seated } = build
  if (seated) {
    // The shared torso already supplies the upright part of the dress. Only the
    // cloth folded over her thighs belongs below it while she is at the table;
    // keeping the full standing skirt here made a second, upright silhouette
    // continue through the seated body.
    const lap = outlined({
      THREE,
      geometry: geometry(THREE, 'morena:gown-lap', () => new THREE.BoxGeometry(0.46, 0.1, 0.66)),
      material: cloth,
      ink,
    })
    lap.name = 'morena-seated-lap'
    lap.position.set(0, 0.72, 0.26)
    lap.rotation.x = -0.08
    figure.add(lap)
  } else {
    const gown = outlined({
      THREE,
      geometry: geometry(
        THREE,
        'morena:gown',
        () => new THREE.CylinderGeometry(0.23, 0.39, 1.32, 8),
      ),
      material: cloth,
      ink,
    })
    gown.name = 'morena-standing-gown'
    gown.position.y = 0.51
    figure.add(gown)
  }

  // Bare shoulders and the low, heart-shaped neckline are the strongest cue
  // after the scars. A pale inset is laid over the generic shirt front, then
  // two dark strokes close into the point of the dress.
  const chestShape = new THREE.Shape()
  chestShape.moveTo(-0.14, 0.025)
  chestShape.quadraticCurveTo(-0.08, 0, 0, -0.035)
  chestShape.quadraticCurveTo(0.08, 0, 0.14, 0.025)
  chestShape.lineTo(0.11, 0.075)
  chestShape.lineTo(-0.11, 0.075)
  chestShape.closePath()
  const chest = new THREE.Mesh(
    geometry(THREE, 'morena:decolletage', () => new THREE.ShapeGeometry(chestShape)),
    skin,
  )
  chest.name = 'morena-decolletage'
  chest.position.set(0, 1.35, 0.19)
  figure.add(chest)
  for (const side of [-1, 1]) {
    const neckline = new THREE.Mesh(
      geometry(THREE, 'morena:neckline-stroke', () => new THREE.PlaneGeometry(0.19, 0.014)),
      ink,
    )
    neckline.scale.x = 0.72
    neckline.position.set(side * 0.063, 1.352, 0.195)
    neckline.rotation.z = side * -0.48
    figure.add(neckline)
    const shoulder = new THREE.Mesh(
      geometry(THREE, 'morena:bare-shoulder', () => new THREE.SphereGeometry(0.095, 10, 6)),
      skin,
    )
    shoulder.scale.set(1.15, 0.55, 0.7)
    shoulder.position.set(side * 0.225, 1.34, 0.045)
    figure.add(shoulder)
  }
}

function addMorenaHair(build: MorenaBuild, hair: Material, hairShade: Material): void {
  const { THREE, geometry, outlined, figure, head, ink } = build
  // Her hair is a major part of the silhouette: a broad fall to the waist,
  // plus the two long locks that curl in over her chest in the manga panels.
  const hairBack = outlined({
    THREE,
    geometry: geometry(
      THREE,
      'morena:hair-back',
      () => new THREE.CylinderGeometry(0.24, 0.3, 1.12, 10),
    ),
    material: hair,
    ink,
  })
  hairBack.position.set(0, 1.02, -0.16)
  hairBack.scale.set(0.8, 1, 0.55)
  figure.add(hairBack)

  // Two swept front panels expose the centre part and frame the stitch crown.
  // Fine ochre lines stop the blonde mass reading as two flat yellow columns.
  for (const side of [-1, 1]) {
    const bang = outlined({
      THREE,
      geometry: geometry(THREE, 'morena:bang', () => new THREE.CapsuleGeometry(0.055, 0.2, 4, 8)),
      material: hair,
      ink,
      scale: 1.02,
    })
    bang.position.set(side * 0.06, 0.06, 0.14)
    bang.rotation.z = side * 0.5
    bang.rotation.x = -0.12
    head.add(bang)
    for (let strandIndex = 0; strandIndex < 3; strandIndex++) {
      const strand = new THREE.Mesh(
        geometry(THREE, 'morena:hair-strand', () => new THREE.PlaneGeometry(0.009, 0.14)),
        hairShade,
      )
      strand.position.set(side * (0.06 + strandIndex * 0.02), 0.06 - strandIndex * 0.012, 0.205)
      strand.rotation.z = side * (0.42 - strandIndex * 0.06)
      head.add(strand)
    }
  }
  for (const side of [-1, 1]) {
    const lock = outlined({
      THREE,
      geometry: geometry(
        THREE,
        'morena:hair-lock',
        () => new THREE.CapsuleGeometry(0.075, 0.64, 4, 8),
      ),
      material: hair,
      ink,
      scale: 1.025,
    })
    lock.position.set(side * 0.165, 1.17, 0.13)
    lock.rotation.z = side * 0.1
    figure.add(lock)
    const curl = new THREE.Mesh(
      geometry(THREE, 'morena:hair-curl', () => new THREE.TorusGeometry(0.105, 0.045, 5, 12, 3.8)),
      hair,
    )
    curl.position.set(side * 0.14, 1.06, 0.145)
    curl.rotation.z = side < 0 ? -0.5 : Math.PI + 0.5
    figure.add(curl)
    for (let strandIndex = 0; strandIndex < 3; strandIndex++) {
      const strand = new THREE.Mesh(
        geometry(THREE, 'morena:long-hair-strand', () => new THREE.PlaneGeometry(0.011, 0.55)),
        hairShade,
      )
      strand.position.set(side * (0.13 + strandIndex * 0.025), 1.18, 0.207)
      strand.rotation.z = side * (0.04 + strandIndex * 0.035)
      figure.add(strand)
    }
  }
}

function addMorenaFace(build: MorenaBuild, eyeWhite: Material): void {
  const { THREE, geometry, head, ink } = build
  // Dedicated manga face: long heavy lids, visible pupils, fine brows and
  // lashes. The common figure's simpler marks are hidden for Morena.
  for (const side of [-1, 1]) {
    const eye = new THREE.Group()
    eye.name = side < 0 ? 'face-eye-left' : 'face-eye-right'
    eye.position.set(side * 0.068, 0.015, 0.194)
    const white = new THREE.Mesh(
      geometry(THREE, 'morena:eye-white', () => new THREE.CircleGeometry(0.5, 16)),
      eyeWhite,
    )
    white.scale.set(0.125, 0.042, 1)
    eye.add(white)
    const iris = new THREE.Mesh(
      geometry(THREE, 'morena:iris', () => new THREE.CircleGeometry(0.5, 14)),
      ink,
    )
    iris.scale.set(0.038, 0.04, 1)
    iris.position.z = 0.002
    eye.add(iris)
    const glint = new THREE.Mesh(
      geometry(THREE, 'morena:eye-glint', () => new THREE.CircleGeometry(0.5, 8)),
      eyeWhite,
    )
    glint.scale.setScalar(0.011)
    glint.position.set(side * -0.006, 0.009, 0.004)
    eye.add(glint)
    head.add(eye)

    const lid = new THREE.Mesh(
      geometry(THREE, 'morena:lid', () => new THREE.PlaneGeometry(0.135, 0.012)),
      ink,
    )
    lid.position.set(side * 0.068, 0.043, 0.196)
    lid.rotation.z = side * -0.06
    head.add(lid)
    for (let lashIndex = 0; lashIndex < 3; lashIndex++) {
      const lash = new THREE.Mesh(
        geometry(THREE, 'morena:lash', () => new THREE.PlaneGeometry(0.035, 0.008)),
        ink,
      )
      lash.position.set(side * (0.11 + lashIndex * 0.008), 0.035 - lashIndex * 0.008, 0.197)
      lash.rotation.z = side * (-0.28 - lashIndex * 0.12)
      head.add(lash)
    }

    const lowerLid = new THREE.Mesh(
      geometry(THREE, 'morena:lower-lid', () => new THREE.PlaneGeometry(0.09, 0.007)),
      ink,
    )
    lowerLid.position.set(side * 0.068, -0.008, 0.197)
    lowerLid.rotation.z = side * 0.05
    head.add(lowerLid)

    const brow = new THREE.Mesh(
      geometry(THREE, 'morena:brow', () => new THREE.PlaneGeometry(0.105, 0.01)),
      ink,
    )
    brow.name = side < 0 ? 'face-brow-left' : 'face-brow-right'
    brow.position.set(side * 0.068, 0.092, 0.19)
    brow.rotation.z = side * -0.08
    head.add(brow)
  }

  const mouth = new THREE.Mesh(
    geometry(THREE, 'morena:mouth', () => new THREE.PlaneGeometry(0.105, 0.01)),
    ink,
  )
  mouth.name = 'face-mouth'
  mouth.position.set(0, -0.092, 0.19)
  head.add(mouth)

  const noseBridge = new THREE.Mesh(
    geometry(THREE, 'morena:nose-bridge', () => new THREE.PlaneGeometry(0.008, 0.085)),
    new THREE.MeshBasicMaterial({ color: 0x8f6f67, transparent: true, opacity: 0.55 }),
  )
  noseBridge.position.set(0.004, -0.025, 0.198)
  head.add(noseBridge)
  for (const side of [-1, 1]) {
    const nostril = new THREE.Mesh(
      geometry(THREE, 'morena:nostril', () => new THREE.PlaneGeometry(0.022, 0.007)),
      ink,
    )
    nostril.position.set(side * 0.018, -0.063, 0.199)
    nostril.rotation.z = side * 0.28
    head.add(nostril)
  }
}

function addMorenaScars(build: MorenaBuild): void {
  const { THREE, geometry, head, ink } = build
  // A sewn seam, not a thorn crown: thirteen linked dashes follow the
  // hairline, each crossed by a short alternating stitch.
  for (let i = 0; i < 13; i++) {
    const along = i / 12
    const x = -0.16 + along * 0.32
    const arch = 0.116 + (1 - Math.abs(along - 0.5) * 2) * 0.025
    const link = new THREE.Mesh(
      geometry(THREE, 'morena:crown-link', () => new THREE.PlaneGeometry(0.032, 0.009)),
      ink,
    )
    link.name = 'morena-stitch-crown'
    link.position.set(x, arch, 0.183)
    link.rotation.z = (0.5 - along) * 0.32
    head.add(link)
    const stitch = new THREE.Mesh(
      geometry(THREE, 'morena:crown-stitch', () => new THREE.PlaneGeometry(0.009, 0.045)),
      ink,
    )
    stitch.position.set(x, arch, 0.185)
    stitch.rotation.z = i % 2 === 0 ? 0.5 : -0.5
    head.add(stitch)
  }

  // The vertical scar is continuous in the reference, with small horizontal
  // ties from forehead to jaw. It sits on her left (viewer right).
  const scarLine = new THREE.Mesh(
    geometry(THREE, 'morena:scar-line', () => new THREE.PlaneGeometry(0.009, 0.36)),
    ink,
  )
  scarLine.name = 'morena-scar'
  scarLine.position.set(0.075, -0.025, 0.189)
  scarLine.rotation.z = -0.055
  head.add(scarLine)
  for (let i = 0; i < 9; i++) {
    const stitch = new THREE.Mesh(
      geometry(THREE, 'morena:scar-stitch', () => new THREE.PlaneGeometry(0.048, 0.008)),
      ink,
    )
    stitch.position.set(0.067 + i * 0.002, 0.135 - i * 0.041, 0.193)
    stitch.rotation.z = i % 2 === 0 ? 0.18 : -0.12
    head.add(stitch)
  }
}

function addMorenaExpressions(build: MorenaBuild): void {
  const { THREE, geometry, head, ink } = build
  for (const side of [-1, 1]) {
    const corner = new THREE.Mesh(
      geometry(THREE, 'morena:mouth-corner', () => new THREE.PlaneGeometry(0.045, 0.009)),
      ink,
    )
    corner.name = side < 0 ? 'morena-mouth-left' : 'morena-mouth-right'
    corner.position.set(side * 0.065, -0.09, 0.183)
    corner.rotation.z = side * 0.18
    head.add(corner)

    const blankEye = new THREE.Mesh(
      geometry(THREE, 'morena:blank-eye', () => new THREE.PlaneGeometry(0.075, 0.023)),
      build.skin ?? build.accent,
    )
    blankEye.name = side < 0 ? 'morena-blank-left' : 'morena-blank-right'
    blankEye.position.set(side * 0.062, 0.018, 0.19)
    blankEye.visible = false
    head.add(blankEye)
  }
}
