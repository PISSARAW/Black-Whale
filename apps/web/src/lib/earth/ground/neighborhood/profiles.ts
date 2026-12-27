// Interpretive surroundings in metres. The inner clearance protects the original
// street model, entrances and camera path. Heights count storeys, not metres.
type Style = 'civic' | 'market' | 'tile' | 'garden' | 'industrial' | 'harbour' | 'scrap' | 'spire'
type Specification = [
  style: Style,
  clearX: number,
  clearZ: number,
  floors: number,
  masonry: number,
  roof: number,
  trim: number,
  parkRate: number,
]
const plans: Record<number, Specification> = {
  23: ['spire', 23, 45, 7, 0xdeb68b, 0x47786d, 0xac4c34, 0.12],
  32: ['industrial', 23, 46, 5, 0xbaa99a, 0x655f59, 0x39657a, 0.09],
  60: ['scrap', 60, 53, 2, 0x988470, 0x574b42, 0x985032, 0.05],
  65: ['market', 69, 69, 4, 0xd5b28a, 0x9b6244, 0x38695a, 0.13],
  68: ['market', 78, 78, 4, 0xe9c598, 0x99533c, 0x477965, 0.17],
  69: ['tile', 65, 64, 3, 0xe8c5a5, 0x9e593e, 0x436a78, 0.12],
  70: ['spire', 80, 80, 5, 0xd4c0ac, 0x536787, 0xa97740, 0.19],
  73: ['industrial', 74, 74, 4, 0xc3aa91, 0x684d41, 0x9e4536, 0.13],
  74: ['garden', 61, 58, 3, 0xf0c7ba, 0xa24e58, 0xb2737e, 0.35],
  75: ['tile', 74, 72, 4, 0xe1cead, 0x587269, 0xb14338, 0.25],
  76: ['harbour', 78, 48, 4, 0xead6b6, 0xa35d42, 0x367387, 0.12],
  80: ['spire', 84, 84, 5, 0xe5d6b3, 0x3c6175, 0xbf893d, 0.24],
  97: ['tile', 23, 49, 5, 0xd9bf9f, 0x425d56, 0xad3830, 0.15],
  103: ['civic', 71, 54, 17, 0x99a9b5, 0x4c616b, 0xb4c9d2, 0.14],
  106: ['industrial', 51, 91, 9, 0xbac1bb, 0x667686, 0x28657b, 0.1],
  133: ['civic', 21, 64, 10, 0xc0ad9c, 0x53686b, 0x287274, 0.11],
  135: ['industrial', 21, 64, 6, 0xb9b7ac, 0x586579, 0x526783, 0.09],
  136: ['market', 21, 64, 5, 0xd2a58a, 0xa65339, 0x97392e, 0.13],
  137: ['garden', 21, 64, 4, 0xc7caaa, 0x526d59, 0x376b57, 0.27],
  138: ['industrial', 21, 64, 3, 0xcc996a, 0x8c5141, 0x844a30, 0.06],
  139: ['market', 21, 64, 3, 0xe3bd8b, 0x925434, 0x47767a, 0.08],
  143: ['civic', 21, 64, 6, 0xa6a692, 0x565e59, 0x8c4537, 0.12],
  144: ['tile', 21, 64, 5, 0xd3c6b3, 0x385753, 0x994836, 0.22],
  145: ['tile', 21, 64, 3, 0xb8987f, 0x4b514a, 0x943d32, 0.14],
  173: ['tile', 23, 39, 4, 0xeac596, 0x9b5036, 0x245d53, 0.16],
  175: ['civic', 21, 64, 12, 0xc0a592, 0x574963, 0x94334e, 0.08],
  178: ['spire', 21, 64, 4, 0xdbac79, 0x33716b, 0xc5813a, 0.1],
}
export function profile(id: number) {
  const spec = plans[id]
  if (!spec) return
  const [style, clearX, clearZ, floors, wall, roof, accent, parks] = spec
  const crossStreet =
    (id >= 133 && id <= 139) || (id >= 143 && id <= 145) || id === 175 || id === 178
  return { id, style, clearX, clearZ, floors, wall, roof, accent, parks, crossStreet }
}
export type Profile = NonNullable<ReturnType<typeof profile>>
export function streetFlight(id: number) {
  // Greed Island, Meteor City and Nancha move their cameras around their own landmarks.
  return [47, 53, 54].includes(id) || (!!plans[id] && (id < 60 || id > 80))
}

export function isCity(id: number) {
  return id === 47 || !!plans[id]
}
