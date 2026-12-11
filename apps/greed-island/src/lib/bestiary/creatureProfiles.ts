export type CreatureId =
  | 'cook'
  | 'cyclops'
  | 'lizard'
  | 'puffball'
  | 'horse'
  | 'rat'
  | 'oneEye'
  | 'slime'
  | 'worm'
  | 'swarm'
  | 'wolfPack'
  | 'wolfChief'
  | 'beetle'
  | 'owl'
  | 'angel'
  | 'galgaida'
  | 'genie'
  | 'fairyKing'
  | 'imp'
  | 'mermaid'
  | 'dino'
  | 'dragon'
  | 'locust'
  | 'butterfly'
  | 'silverDog'
  | 'panda'
  | 'exorcismBeast'
  | 'whiteGorilla'
  | 'blackGorilla'
  | 'razorDevils'
  | 'cookie'

export type CreatureMotion =
  | 'lunge'
  | 'hide'
  | 'hop'
  | 'bubbles'
  | 'decoy'
  | 'hover'
  | 'flap'
  | 'swim'
  | 'swarm'
  | 'pack'
  | 'heal'
  | 'gesture'
  | 'still'
  | 'faint'
  | 'stun'
  | 'sing'

export type CreatureAction =
  | 'serve-dish'
  | 'swing-club'
  | 'eye-hit'
  | 'guard-mole'
  | 'press-mole'
  | 'ricochet'
  | 'catch-ricochet'
  | 'bubble-crossing'
  | 'aura-thread'
  | 'decoy-collapse'
  | 'box-dart'
  | 'elastic-impact'
  | 'burrow'
  | 'flank'
  | 'chief-falls'
  | 'drop-from-tree'
  | 'deliver-letter'
  | 'healing-breath'
  | 'wink'
  | 'generation-shift'
  | 'exorcise'
  | 'teleport-self'
  | 'teleport-target'
  | 'dodgeball-throw'
  | 'fuse-devils'
  | 'massage'

export type CreatureMovement = {
  evidence: 'observé' | 'décrit' | 'interprété'
  notes: string
  idle: CreatureMotion
  locomotion: CreatureMotion
  cadence: number
  amplitude: number
  cueDuration: number
}

export type CreatureCue = {
  label: string
  result: string
  motion: CreatureMotion
  voice?: string
  pops?: 'white' | 'red'
  action?: CreatureAction
}

export type Reference = { label: string; url: string }

export type Creature = {
  id: CreatureId
  name: string
  category: 'île' | 'carte' | 'nen'
  habitat: string
  personality: string
  canon: string
  references: Reference[]
  card?: string
  cues: CreatureCue[]
}

export const fieldCreatures: Partial<
  Record<string, { id: CreatureId; motion: CreatureMotion; action?: CreatureAction }>
> = {
  '527': { id: 'cyclops', motion: 'lunge', action: 'swing-club' },
  '585': { id: 'horse', motion: 'bubbles' },
  '598': { id: 'wolfPack', motion: 'pack', action: 'flank' },
  '673': { id: 'puffball', motion: 'hop', action: 'ricochet' },
  '697': { id: 'lizard', motion: 'lunge', action: 'guard-mole' },
  '711': { id: 'rat', motion: 'decoy' },
}

// Cadence in cycles per second, amplitude as a multiplier, cue duration in milliseconds.
// The evidence applies to the movement described in notes. All numeric values are authored.
export const creatureMovement: Record<CreatureId, CreatureMovement> = {
  cook: {
    evidence: 'observé',
    notes: 'Le cuisinier parle et présente son défi. Les gestes de service sont interprétés.',
    idle: 'gesture',
    locomotion: 'gesture',
    cadence: 0.85,
    amplitude: 0.65,
    cueDuration: 1700,
  },
  cyclops: {
    evidence: 'observé',
    notes: 'Il arme lentement sa massue, frappe de tout son poids et cède à un coup dans l’œil.',
    idle: 'still',
    locomotion: 'lunge',
    cadence: 0.67,
    amplitude: 1.18,
    cueDuration: 1850,
  },
  lizard: {
    evidence: 'observé',
    notes: 'Il longe le sol, protège son point faible et s’affaisse d’un coup quand on le presse.',
    idle: 'still',
    locomotion: 'lunge',
    cadence: 1.68,
    amplitude: 0.98,
    cueDuration: 1450,
  },
  puffball: {
    evidence: 'observé',
    notes: 'Ses rebonds rapides changent brusquement de direction. Intercepté, il s’arrête net.',
    idle: 'still',
    locomotion: 'hop',
    cadence: 4.2,
    amplitude: 1.28,
    cueDuration: 1150,
  },
  horse: {
    evidence: 'observé',
    notes: 'Il souffle des bulles, profite du bruit des éclatements et s’éloigne.',
    idle: 'still',
    locomotion: 'hide',
    cadence: 1.65,
    amplitude: 0.88,
    cueDuration: 1750,
  },
  rat: {
    evidence: 'observé',
    notes:
      'Il reste caché pendant que l’armure bouge. Surpris, il tombe et le leurre s’immobilise.',
    idle: 'hide',
    locomotion: 'decoy',
    cadence: 2.45,
    amplitude: 1.02,
    cueDuration: 1650,
  },
  oneEye: {
    evidence: 'observé',
    notes: 'Il flotte et file rapidement. Les pauses entre les écarts sont interprétées.',
    idle: 'hover',
    locomotion: 'hover',
    cadence: 2.7,
    amplitude: 1.1,
    cueDuration: 1050,
  },
  slime: {
    evidence: 'observé',
    notes: 'La masse reste sur place malgré les chocs. Sa brève déformation est interprétée.',
    idle: 'still',
    locomotion: 'still',
    cadence: 0.65,
    amplitude: 0.68,
    cueDuration: 1050,
  },
  worm: {
    evidence: 'observé',
    notes:
      'Il file dans les galeries sur ses nombreuses petites pattes. L’ondulation des segments est interprétée.',
    idle: 'still',
    locomotion: 'lunge',
    cadence: 2.9,
    amplitude: 1.19,
    cueDuration: 1450,
  },
  swarm: {
    evidence: 'observé',
    notes:
      'Le manga et l’anime 2011 montrent le groupe. L’alternance des mouvements individuels est interprétée.',
    idle: 'swarm',
    locomotion: 'swarm',
    cadence: 3.65,
    amplitude: 0.75,
    cueDuration: 1450,
  },
  wolfPack: {
    evidence: 'observé',
    notes:
      'Le manga montre une attaque en groupe et des loups qui combattent debout. Les départs décalés sont interprétés.',
    idle: 'still',
    locomotion: 'pack',
    cadence: 2.35,
    amplitude: 1.12,
    cueDuration: 1575,
  },
  wolfChief: {
    evidence: 'observé',
    notes: 'Il tient la meute jusqu’à sa défaite. Son appui lourd et sa chute sont interprétés.',
    idle: 'still',
    locomotion: 'lunge',
    cadence: 1.05,
    amplitude: 1.15,
    cueDuration: 1750,
  },
  beetle: {
    evidence: 'observé',
    notes:
      'Le choc contre l’arbre le déloge. Le détail de sa chute et de ses battements est interprété.',
    idle: 'still',
    locomotion: 'flap',
    cadence: 3.8,
    amplitude: 0.73,
    cueDuration: 1250,
  },
  owl: {
    evidence: 'observé',
    notes: 'Il arrive en vol et remet son pli. La cadence des battements est interprétée.',
    idle: 'still',
    locomotion: 'flap',
    cadence: 1.7,
    amplitude: 1,
    cueDuration: 2000,
  },
  angel: {
    evidence: 'observé',
    notes: 'L’Archange se manifeste pour souffler sur la personne désignée, puis disparaît.',
    idle: 'hover',
    locomotion: 'hover',
    cadence: 0.48,
    amplitude: 0.84,
    cueDuration: 2000,
  },
  galgaida: {
    evidence: 'interprété',
    notes:
      'La nage et le battement de la queue extrapolent sa morphologie de poisson. Le récit met en scène sa carte.',
    idle: 'swim',
    locomotion: 'swim',
    cadence: 1.7,
    amplitude: 0.83,
    cueDuration: 1450,
  },
  genie: {
    evidence: 'interprété',
    notes: 'Les gestes expansifs de refus et de sélection traduisent la règle des mille vœux.',
    idle: 'hover',
    locomotion: 'hover',
    cadence: 0.76,
    amplitude: 1.14,
    cueDuration: 2050,
  },
  fairyKing: {
    evidence: 'interprété',
    notes: 'La suspension légère et la main levée illustrent l’apparition décrite sur la carte.',
    idle: 'hover',
    locomotion: 'hover',
    cadence: 1.1,
    amplitude: 0.63,
    cueDuration: 2200,
  },
  imp: {
    evidence: 'décrit',
    notes:
      'La carte décrit son clin d’œil. L’inclinaison de la tête qui l’accompagne est interprétée.',
    idle: 'hover',
    locomotion: 'hop',
    cadence: 2.1,
    amplitude: 0.72,
    cueDuration: 950,
  },
  mermaid: {
    evidence: 'décrit',
    notes:
      'La carte décrit le chant dans un milieu favorable. La nage au repos et les mouvements de bouche sont interprétés.',
    idle: 'swim',
    locomotion: 'swim',
    cadence: 0.83,
    amplitude: 0.75,
    cueDuration: 2150,
  },
  dino: {
    evidence: 'décrit',
    notes:
      'La carte décrit une morphologie différente à la génération suivante. Les pas et le mouvement de transition sont interprétés.',
    idle: 'still',
    locomotion: 'hop',
    cadence: 1.55,
    amplitude: 0.8,
    cueDuration: 1700,
  },
  dragon: {
    evidence: 'décrit',
    notes:
      'La carte décrit l’apprentissage des ordres et de la parole. Le vol court et la posture d’écoute sont interprétés.',
    idle: 'still',
    locomotion: 'flap',
    cadence: 2.75,
    amplitude: 0.95,
    cueDuration: 1550,
  },
  locust: {
    evidence: 'interprété',
    notes:
      'Le saut compressé et la détente des pattes reprennent une locomotion de criquet. La carte décrit sa perle et les pullulations.',
    idle: 'still',
    locomotion: 'hop',
    cadence: 3.5,
    amplitude: 1.05,
    cueDuration: 1050,
  },
  butterfly: {
    evidence: 'interprété',
    notes:
      'Les battements d’ailes et les zigzags reprennent une locomotion de papillon. La carte précise l’effet de sa capture.',
    idle: 'flap',
    locomotion: 'flap',
    cadence: 4.9,
    amplitude: 0.89,
    cueDuration: 1450,
  },
  silverDog: {
    evidence: 'interprété',
    notes:
      'Les mouvements de queue, le trot et l’inclinaison vers la ration reprennent des gestes canins.',
    idle: 'gesture',
    locomotion: 'hop',
    cadence: 1.9,
    amplitude: 0.56,
    cueDuration: 1500,
  },
  panda: {
    evidence: 'décrit',
    notes:
      'La carte décrit ses tâches domestiques. Les gestes brefs des bras et sa démarche sont interprétés.',
    idle: 'still',
    locomotion: 'gesture',
    cadence: 0.81,
    amplitude: 0.64,
    cueDuration: 1800,
  },
  exorcismBeast: {
    evidence: 'observé',
    notes: 'Elle surgit du foyer, avale la bombe de Nen et s’enroule autour d’Abengane.',
    idle: 'still',
    locomotion: 'lunge',
    cadence: 1.44,
    amplitude: 1.15,
    cueDuration: 2050,
  },
  whiteGorilla: {
    evidence: 'observé',
    notes: 'Il prend part au match, puis échange sa place avec Goreinu. L’échange est instantané.',
    idle: 'still',
    locomotion: 'lunge',
    cadence: 1.35,
    amplitude: 0.98,
    cueDuration: 975,
  },
  blackGorilla: {
    evidence: 'observé',
    notes: 'Il prend part au match, puis échange instantanément sa place avec une autre cible.',
    idle: 'still',
    locomotion: 'lunge',
    cadence: 0.94,
    amplitude: 0.85,
    cueDuration: 1125,
  },
  razorDevils: {
    evidence: 'observé',
    notes:
      'Ils interceptent et relancent la balle. Les diables 6 et 7 fusionnent pour former le 13.',
    idle: 'still',
    locomotion: 'pack',
    cadence: 1.75,
    amplitude: 1.13,
    cueDuration: 1800,
  },
  cookie: {
    evidence: 'observé',
    notes:
      'Cookie effectue un massage en utilisant sa lotion. Le rythme détaillé des mains est interprété.',
    idle: 'still',
    locomotion: 'gesture',
    cadence: 0.98,
    amplitude: 0.65,
    cueDuration: 2100,
  },
}
