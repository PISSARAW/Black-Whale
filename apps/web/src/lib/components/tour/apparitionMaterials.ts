import { cardFaceSvg } from '$lib/tour/cardArt'
import { type CardFace } from '$lib/tour/morena'
import { type AuraGlass } from '@black-whale/scene-kit/tour/auraRefraction'

export function apparitionMaterials(
  THREE: typeof import('three'),
  renderer: { capabilities: Pick<import('three').WebGLCapabilities, 'getMaxAnisotropy'> },
  distortion: boolean,
) {
  /** Materials are shared by colour: a fleet of stars is one upload. */
  const glowMaterials: Record<string, import('three').MeshBasicMaterial | undefined> = {}
  const glow = (colour: number, opacity: number) => {
    const key = `${colour}|${opacity}`
    const held = glowMaterials[key]
    if (held) return held
    const made = new THREE.MeshBasicMaterial({
      color: colour,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity >= 1,
      side: THREE.DoubleSide,
    })
    glowMaterials[key] = made
    return made
  }
  /**
   * The refractive shell a body's aura wears, shared by strength.
   *
   * `NenSceneAura` gives the visitor a `MeshPhysicalMaterial` for their own
   * aura and the frame a distortion pass on top of it; the cast had neither,
   * so an aura across the room was additive light and nothing else. This is
   * the same statement made about somebody else's body — see `auraGlass` in
   * `$lib/tour/humanAura` and the curve in `$lib/tour/auraRefraction`.
   *
   * `high` only, and for the same reason the fullscreen pass is: a
   * transmissive material makes the renderer resolve the scene into its own
   * buffer for every one of them, which is precisely the cost the `low`
   * palier exists to refuse. On `low` the factory is simply absent and the
   * figure builder draws what it always drew.
   */
  const glassMaterials: Record<string, import('three').Material | undefined> = {}
  const glass = distortion
    ? (worn: AuraGlass) => {
        const key = `${worn.ior}|${worn.thickness}|${worn.roughness}`
        const held = glassMaterials[key]
        if (held) return held
        // Spread whole: `depthWrite: false` is load-bearing and belongs to
        // the shell rather than to this file. See `AuraGlass`.
        const made = new THREE.MeshPhysicalMaterial({
          ...worn,
          transparent: true,
          opacity: 1,
          side: THREE.DoubleSide,
        })
        glassMaterials[key] = made
        return made
      }
    : undefined

  /**
   * The mark on a card, as a material.
   *
   * The panel draws the twelve faces as SVG and the table drew none of
   * them: a card on the wood was a coloured rectangle, which is legible as
   * *a card* and says nothing about which one. That was tolerable while the
   * only thing looking at the table was a visitor who had the panel open
   * beside it, and it stopped being tolerable the moment a camera was put a
   * hand's width above her fan — a feed of seven grey rectangles is not a
   * hand anybody has read.
   *
   * So the same drawing is loaded off `$lib/tour/cardArt` as an image and
   * laid over the card's own colour: ink on a face that is still the colour
   * it always was, which is what the chapters draw. Cached by face and ink,
   * because seven cards of the same suit are one upload.
   */
  const faceTextures: Record<string, import('three').Texture | undefined> = {}
  const faceMaterials: Record<string, import('three').MeshBasicMaterial | undefined> = {}
  const cardFace = (face: CardFace, ink: string) => {
    const key = `${face}|${ink}`
    const held = faceMaterials[key]
    if (held) return held
    const texture = new THREE.TextureLoader().load(cardFaceSvg(face, ink))
    texture.colorSpace = THREE.SRGBColorSpace
    // The bake is flat colour and the drawing is line work at a slant, so
    // the mark is the one thing aboard that wants filtering rather than
    // pixels: without it the thin strokes crawl as the head moves.
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    faceTextures[key] = texture
    const made = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
    faceMaterials[key] = made
    return made
  }
  return { glowMaterials, glow, glassMaterials, glass, faceTextures, faceMaterials, cardFace }
}
