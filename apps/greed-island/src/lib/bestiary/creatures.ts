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

type Reference = { label: string; url: string }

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

function movement(
  evidence: CreatureMovement['evidence'],
  notes: string,
  idle: CreatureMotion,
  locomotion: CreatureMotion,
  timing: Pick<CreatureMovement, 'cadence' | 'amplitude' | 'cueDuration'>,
): CreatureMovement {
  return { evidence, notes, idle, locomotion, ...timing }
}

// Cadence in cycles per second, amplitude as a multiplier, cue duration in milliseconds.
// The evidence applies to the movement described in notes. All numeric values are authored.
export const creatureMovement: Record<CreatureId, CreatureMovement> = {
  cook: movement(
    'observé',
    'Le cuisinier parle et présente son défi. Les gestes de service sont interprétés.',
    'gesture',
    'gesture',
    { cadence: 0.85, amplitude: 0.65, cueDuration: 1700 },
  ),
  cyclops: movement(
    'observé',
    'Il arme lentement sa massue, frappe de tout son poids et cède à un coup dans l’œil.',
    'still',
    'lunge',
    { cadence: 0.67, amplitude: 1.18, cueDuration: 1850 },
  ),
  lizard: movement(
    'observé',
    'Il longe le sol, protège son point faible et s’affaisse d’un coup quand on le presse.',
    'still',
    'lunge',
    { cadence: 1.68, amplitude: 0.98, cueDuration: 1450 },
  ),
  puffball: movement(
    'observé',
    'Ses rebonds rapides changent brusquement de direction. Intercepté, il s’arrête net.',
    'still',
    'hop',
    { cadence: 4.2, amplitude: 1.28, cueDuration: 1150 },
  ),
  horse: movement(
    'observé',
    'Il souffle des bulles, profite du bruit des éclatements et s’éloigne.',
    'still',
    'hide',
    { cadence: 1.65, amplitude: 0.88, cueDuration: 1750 },
  ),
  rat: movement(
    'observé',
    'Il reste caché pendant que l’armure bouge. Surpris, il tombe et le leurre s’immobilise.',
    'hide',
    'decoy',
    { cadence: 2.45, amplitude: 1.02, cueDuration: 1650 },
  ),
  oneEye: movement(
    'observé',
    'Il flotte et file rapidement. Les pauses entre les écarts sont interprétées.',
    'hover',
    'hover',
    { cadence: 2.7, amplitude: 1.1, cueDuration: 1050 },
  ),
  slime: movement(
    'observé',
    'La masse reste sur place malgré les chocs. Sa brève déformation est interprétée.',
    'still',
    'still',
    { cadence: 0.65, amplitude: 0.68, cueDuration: 1050 },
  ),
  worm: movement(
    'observé',
    'Il file dans les galeries sur ses nombreuses petites pattes. L’ondulation des segments est interprétée.',
    'still',
    'lunge',
    { cadence: 2.9, amplitude: 1.19, cueDuration: 1450 },
  ),
  swarm: movement(
    'observé',
    'Le manga et l’anime 2011 montrent le groupe. L’alternance des mouvements individuels est interprétée.',
    'swarm',
    'swarm',
    { cadence: 3.65, amplitude: 0.75, cueDuration: 1450 },
  ),
  wolfPack: movement(
    'observé',
    'Le manga montre une attaque en groupe et des loups qui combattent debout. Les départs décalés sont interprétés.',
    'still',
    'pack',
    { cadence: 2.35, amplitude: 1.12, cueDuration: 1575 },
  ),
  wolfChief: movement(
    'observé',
    'Il tient la meute jusqu’à sa défaite. Son appui lourd et sa chute sont interprétés.',
    'still',
    'lunge',
    { cadence: 1.05, amplitude: 1.15, cueDuration: 1750 },
  ),
  beetle: movement(
    'observé',
    'Le choc contre l’arbre le déloge. Le détail de sa chute et de ses battements est interprété.',
    'still',
    'flap',
    { cadence: 3.8, amplitude: 0.73, cueDuration: 1250 },
  ),
  owl: movement(
    'observé',
    'Il arrive en vol et remet son pli. La cadence des battements est interprétée.',
    'still',
    'flap',
    { cadence: 1.7, amplitude: 1, cueDuration: 2000 },
  ),
  angel: movement(
    'observé',
    'L’Archange se manifeste pour souffler sur la personne désignée, puis disparaît.',
    'hover',
    'hover',
    { cadence: 0.48, amplitude: 0.84, cueDuration: 2000 },
  ),
  galgaida: movement(
    'interprété',
    'La nage et le battement de la queue extrapolent sa morphologie de poisson. Le récit met en scène sa carte.',
    'swim',
    'swim',
    { cadence: 1.7, amplitude: 0.83, cueDuration: 1450 },
  ),
  genie: movement(
    'interprété',
    'Les gestes expansifs de refus et de sélection traduisent la règle des mille vœux.',
    'hover',
    'hover',
    { cadence: 0.76, amplitude: 1.14, cueDuration: 2050 },
  ),
  fairyKing: movement(
    'interprété',
    'La suspension légère et la main levée illustrent l’apparition décrite sur la carte.',
    'hover',
    'hover',
    { cadence: 1.1, amplitude: 0.63, cueDuration: 2200 },
  ),
  imp: movement(
    'décrit',
    'La carte décrit son clin d’œil. L’inclinaison de la tête qui l’accompagne est interprétée.',
    'hover',
    'hop',
    { cadence: 2.1, amplitude: 0.72, cueDuration: 950 },
  ),
  mermaid: movement(
    'décrit',
    'La carte décrit le chant dans un milieu favorable. La nage au repos et les mouvements de bouche sont interprétés.',
    'swim',
    'swim',
    { cadence: 0.83, amplitude: 0.75, cueDuration: 2150 },
  ),
  dino: movement(
    'décrit',
    'La carte décrit une morphologie différente à la génération suivante. Les pas et le mouvement de transition sont interprétés.',
    'still',
    'hop',
    { cadence: 1.55, amplitude: 0.8, cueDuration: 1700 },
  ),
  dragon: movement(
    'décrit',
    'La carte décrit l’apprentissage des ordres et de la parole. Le vol court et la posture d’écoute sont interprétés.',
    'still',
    'flap',
    { cadence: 2.75, amplitude: 0.95, cueDuration: 1550 },
  ),
  locust: movement(
    'interprété',
    'Le saut compressé et la détente des pattes reprennent une locomotion de criquet. La carte décrit sa perle et les pullulations.',
    'still',
    'hop',
    { cadence: 3.5, amplitude: 1.05, cueDuration: 1050 },
  ),
  butterfly: movement(
    'interprété',
    'Les battements d’ailes et les zigzags reprennent une locomotion de papillon. La carte précise l’effet de sa capture.',
    'flap',
    'flap',
    { cadence: 4.9, amplitude: 0.89, cueDuration: 1450 },
  ),
  silverDog: movement(
    'interprété',
    'Les mouvements de queue, le trot et l’inclinaison vers la ration reprennent des gestes canins.',
    'gesture',
    'hop',
    { cadence: 1.9, amplitude: 0.56, cueDuration: 1500 },
  ),
  panda: movement(
    'décrit',
    'La carte décrit ses tâches domestiques. Les gestes brefs des bras et sa démarche sont interprétés.',
    'still',
    'gesture',
    { cadence: 0.81, amplitude: 0.64, cueDuration: 1800 },
  ),
  exorcismBeast: movement(
    'observé',
    'Elle surgit du foyer, avale la bombe de Nen et s’enroule autour d’Abengane.',
    'still',
    'lunge',
    { cadence: 1.44, amplitude: 1.15, cueDuration: 2050 },
  ),
  whiteGorilla: movement(
    'observé',
    'Il prend part au match, puis échange sa place avec Goreinu. L’échange est instantané.',
    'still',
    'lunge',
    { cadence: 1.35, amplitude: 0.98, cueDuration: 975 },
  ),
  blackGorilla: movement(
    'observé',
    'Il prend part au match, puis échange instantanément sa place avec une autre cible.',
    'still',
    'lunge',
    { cadence: 0.94, amplitude: 0.85, cueDuration: 1125 },
  ),
  razorDevils: movement(
    'observé',
    'Ils interceptent et relancent la balle. Les diables 6 et 7 fusionnent pour former le 13.',
    'still',
    'pack',
    { cadence: 1.75, amplitude: 1.13, cueDuration: 1800 },
  ),
  cookie: movement(
    'observé',
    'Cookie effectue un massage en utilisant sa lotion. Le rythme détaillé des mains est interprété.',
    'still',
    'gesture',
    { cadence: 0.98, amplitude: 0.65, cueDuration: 2100 },
  ),
}

const hunterpedia = 'https://hunterxhunter.fandom.com/wiki/'
const ref = (label: string, page: string): Reference => ({ label, url: hunterpedia + page })
const officialEpisode = (episode: number): Reference => ({
  label: `Épisode ${episode} de 2011 · Nippon TV`,
  url: `https://www.ntv.co.jp/hunterhunter/story/${String(episode).padStart(3, '0')}.html`,
})
const routeToMasadora = [
  ref('Chapitres 135–136 · Canyon', 'Greed_Island_Badlands'),
  ref('OAV 77', 'Episode_77_(1999)'),
  officialEpisode(62),
]
const chapter = (number: number) => ref(`Chapitre ${number}`, `Chapter_${number}`)
const cards = [
  {
    label: 'Cartes de Greed Island · Nippon TV',
    url: 'https://www.ntv.co.jp/hunterhunter/dictionary/gi.html',
  },
  ref('Catalogue des cartes', 'Greed_Island_Card_Lists'),
]
const dodgeball = [chapter(161), ref('OAV 85', 'Episode_85_(1999)'), officialEpisode(69)]
const cue = (label: string, result: string, motion: CreatureMotion, voice?: string): CreatureCue =>
  voice ? { label, result, motion, voice } : { label, result, motion }

function actionCue(action: CreatureAction, ...details: Parameters<typeof cue>): CreatureCue {
  return { ...cue(...details), action }
}

export const creatures: Creature[] = [
  {
    id: 'cook',
    name: 'Chat cuisinier',
    category: 'île',
    habitat: 'Caveau de Riquewihr · Antokiba',
    personality: 'Hôte jovial, arbitre méticuleux dès que le chronomètre part.',
    canon:
      'Le cuisinier propose un défi chronométré à Antokiba. Terminer ses spaghettis dans le délai rapporte un Galgaida.',
    references: [ref('Cuisinier d’Antokiba · Ch. 129, OAV 74, ép. 61', 'Cat_Diner_NPC')],
    cues: [
      actionCue(
        'serve-dish',
        'Commander les spaghettis',
        'Le cuisinier lance le défi de trente minutes. La carte Galgaida est la récompense.',
        'gesture',
        'À table ! Montrez-moi ce que vous faites de trente minutes.',
      ),
    ],
  },
  {
    id: 'cyclops',
    name: 'Géant cyclope',
    category: 'île',
    habitat: 'Canyon sur la route de Masadora',
    card: '527',
    personality: 'Sentinelle butée qui compte sur le poids de son arme.',
    canon:
      'Les cyclopes défendent leur territoire en groupe. Le corps résiste aux coups ordinaires et l’œil est vulnérable. La réplique Bandai porte le nº 527, certains relevés indiquent 572.',
    references: [ref('Cyclope · Ch. 135', 'Cyclops'), ...routeToMasadora],
    cues: [
      actionCue(
        'swing-club',
        'Entrer sur son territoire',
        'Le cyclope s’avance et lance une attaque lourde.',
        'lunge',
      ),
      cue('Frapper le corps', 'Le cyclope encaisse le coup sans céder.', 'still'),
      actionCue('eye-hit', 'Viser l’œil', 'L’œil touché, le géant se change en carte.', 'stun'),
    ],
  },
  {
    id: 'lizard',
    name: 'Lézard mélanine',
    category: 'île',
    habitat: 'Canyon sur la route de Masadora',
    card: '697',
    personality: 'Chasseur patient qui garde le dos loin des regards.',
    canon:
      'Le lézard poursuit les intrus. Un grain de beauté hypersensible se dissimule parmi ses taches et le fait perdre connaissance lorsqu’on appuie dessus.',
    references: [ref('Lézard mélanine · Ch. 135–136', 'Melanin_Lizard'), ...routeToMasadora],
    cues: [
      actionCue(
        'guard-mole',
        'Le laisser approcher',
        'Le lézard se jette en avant pour écraser sa cible.',
        'lunge',
      ),
      actionCue(
        'press-mole',
        'Presser le grain de beauté',
        'Le lézard s’effondre et devient une carte.',
        'faint',
      ),
    ],
  },
  {
    id: 'puffball',
    name: 'Marimotchi',
    category: 'île',
    habitat: 'Canyon sur la route de Masadora',
    card: '673',
    personality: 'Vif et insaisissable, comme s’il prenait la poursuite pour un jeu.',
    canon:
      'Ce petit monstre file à grande vitesse et ricoche entre les parois. Biscuit suggère de viser l’endroit où il va passer.',
    references: [ref('Marimotchi · Ch. 136', 'Hyper_Puffball'), ...routeToMasadora],
    cues: [
      actionCue('ricochet', 'Lui courir après', 'Il accélère et bondit hors de portée.', 'hop'),
      actionCue(
        'catch-ricochet',
        'Anticiper le prochain rebond',
        'Tu l’interceptes sur sa trajectoire. Il devient une carte.',
        'stun',
      ),
    ],
  },
  {
    id: 'horse',
    name: 'Cheval à bulles',
    category: 'île',
    habitat: 'Canyon sur la route de Masadora',
    card: '585',
    personality: 'Prudent et fuyant, observateur avant de faire diversion.',
    canon:
      'Les bulles blanches éclatent au contact de l’aura. Les rouges éclatent au contact d’une cible sans aura, y compris un joueur en Zetsu. Le cheval profite du bruit pour s’enfuir.',
    references: [ref('Cheval à bulles · Ch. 136', 'Bubble_Horse'), ...routeToMasadora],
    cues: [
      {
        ...cue(
          'Approcher sous Ten',
          'Les bulles blanches éclatent au contact de ton aura.',
          'bubbles',
        ),
        pops: 'white',
      },
      {
        ...cue('Approcher sous Zetsu', 'Les bulles rouges éclatent à ton contact.', 'bubbles'),
        pops: 'red',
      },
      actionCue(
        'bubble-crossing',
        'Alterner Ten et Zetsu selon la couleur',
        'Tu passes les blanches sous Zetsu et les rouges sous Ten. Saisi, le cheval devient une carte.',
        'stun',
      ),
    ],
  },
  {
    id: 'rat',
    name: 'Rat télécommande',
    category: 'île',
    habitat: 'Canyon sur la route de Masadora',
    card: '711',
    personality: 'Inventif à couvert et totalement démuni une fois découvert.',
    canon:
      'Le rat contrôle une armure à distance avec son Nen. Le Gyo révèle le fil d’aura. Surpris dans sa cachette, le rongeur s’évanouit.',
    references: [ref('Rat télécommande · Carte 711', 'Radio_Rat_(G.I_card)'), ...routeToMasadora],
    cues: [
      cue('Approcher l’armure', 'L’armure s’anime et détourne ton attention du rat.', 'decoy'),
      actionCue(
        'aura-thread',
        'Examiner l’armure avec le Gyo',
        'Le Gyo révèle le fil de Nen qui relie l’armure au rat caché.',
        'decoy',
      ),
      actionCue(
        'decoy-collapse',
        'Suivre le fil d’aura avec le Gyo',
        'Tu contournes l’armure et surprends le rat. Il s’évanouit et devient une carte.',
        'faint',
      ),
    ],
  },
  {
    id: 'oneEye',
    name: 'Monstre flottant à un œil',
    category: 'île',
    habitat: 'Canyon sur la route de Masadora',
    personality: 'Mouvements furtifs et regard fixe, comme une vigie imprévisible.',
    canon:
      'Cette petite créature anonyme en forme de boîte flotte et se déplace rapidement. Gon et Kirua la croisent pendant la traversée.',
    references: [ref('Monstre flottant · Ch. 136, OAV 77, ép. 62', 'Unnamed_One-eyed_Monster')],
    cues: [
      actionCue(
        'box-dart',
        'Entrer dans son champ de vision',
        'Le monstre flotte et se déplace rapidement.',
        'hover',
      ),
    ],
  },
  {
    id: 'slime',
    name: 'Monstre gélatineux',
    category: 'île',
    habitat: 'Canyon sur la route de Masadora',
    personality: 'Impassible, avec le regard de quelqu’un qu’on a interrompu.',
    canon:
      'Cette masse pourvue d’yeux et d’une bouche reste en place. Son corps résiste aux assauts.',
    references: [ref('Monstre gélatineux · Ch. 136, OAV 77, ép. 62', 'Unnamed_Slime_Monster')],
    cues: [
      actionCue(
        'elastic-impact',
        'Éprouver sa résistance',
        'La masse absorbe le choc et reste sur place.',
        'still',
      ),
    ],
  },
  {
    id: 'worm',
    name: 'Ver souterrain géant',
    category: 'île',
    habitat: 'Galeries du canyon',
    personality: 'Fébrile sous la roche, toujours en mouvement.',
    canon:
      'Le ver anonyme, dépourvu d’yeux et doté d’une large gueule dentée, se déplace vite dans les galeries sur ses nombreuses petites pattes.',
    references: [ref('Ver souterrain · Ch. 136, OAV 77, ép. 62', 'Unnamed_Worm_Monster')],
    cues: [actionCue('burrow', 'Observer une galerie', 'Le ver file dans le tunnel.', 'lunge')],
  },
  {
    id: 'swarm',
    name: 'Essaim anonyme',
    category: 'île',
    habitat: 'Canyon sur la route de Masadora',
    personality: 'Agité en groupe, chaque petit mouvement entraîne les autres.',
    canon:
      'De petites silhouettes sont visibles en groupe lors de la traversée du canyon au chapitre 136 et dans l’épisode 62 de 2011. Leur présence dans les OAV reste à confirmer.',
    references: [
      chapter(136),
      ref('Galerie des créatures · Manga et 2011', 'Category:Greed_Island_Beasts'),
      officialEpisode(62),
    ],
    cues: [cue('Observer le groupe', 'Les petites créatures se déplacent ensemble.', 'swarm')],
  },
  {
    id: 'wolfPack',
    name: 'Meute de loups',
    category: 'île',
    habitat: 'Bois proches de Masadora',
    personality: 'Téméraire en groupe et très attentive aux mouvements du chef.',
    canon:
      'Dans le manga, ces loups capables de se battre debout tendent une embuscade. Les membres de la meute reviennent tant que le chef tient.',
    references: [chapter(146), ref('Meute de loups · Manga', 'Wolf_Pack')],
    cues: [
      actionCue('flank', 'Traverser le bois', 'La meute surgit de plusieurs directions.', 'pack'),
      cue(
        'Repousser quelques loups',
        'D’autres loups prennent leur place tant que le chef tient.',
        'pack',
      ),
    ],
  },
  {
    id: 'wolfChief',
    name: 'Chef de la meute',
    category: 'île',
    habitat: 'Bois proches de Masadora',
    card: '598',
    personality: 'Endurant, il maintient la pression et laisse ses loups occuper le terrain.',
    canon:
      'Le chef est le plus redoutable du groupe. Sa défaite arrête la réapparition des loups. L’embuscade du chapitre 146 est propre au manga.',
    references: [chapter(146), ref('Chef de meute · Carte 598', 'Wolf_Pack')],
    cues: [
      cue(
        'Observer la meute avec le Gyo',
        'Leurs manières de combattre se distinguent au milieu de l’embuscade.',
        'pack',
      ),
      actionCue(
        'chief-falls',
        'Neutraliser le chef',
        'Le chef devient une carte et les loups cessent de revenir.',
        'stun',
      ),
    ],
  },
  {
    id: 'beetle',
    name: 'Grand lucane blanc royal',
    category: 'île',
    habitat: 'Arbre de la colonie',
    card: '053',
    personality: 'Retiré le jour et fidèle à sa sortie du soir.',
    canon:
      'Ce coléoptère attire d’autres insectes par ses phéromones et quitte sa colonie une fois par jour au soir. Gon frappe l’arbre et déloge trois spécimens.',
    references: [ref('Grand lucane blanc · Ch. 150, OAV 81, ép. 66', 'King_White_Stag_Beetle')],
    cues: [
      actionCue(
        'drop-from-tree',
        'Frapper le tronc',
        'Le choc déloge un lucane et permet de l’obtenir sous forme de carte.',
        'flap',
      ),
    ],
  },
  {
    id: 'owl',
    name: 'Hibou messager',
    category: 'île',
    habitat: 'Remise de l’invitation du souverain',
    card: '110',
    personality: 'Solennel, pressé de remettre son pli et de reprendre sa route.',
    canon: 'Le hibou apporte à Gon l’invitation du souverain après sa victoire au quiz final.',
    references: [ref('Hibou messager · Ch. 183, OAV 92, ép. 75', 'Owl_NPC')],
    cues: [
      actionCue(
        'deliver-letter',
        'Remporter le quiz',
        'Le hibou arrive et remet l’invitation du souverain.',
        'flap',
      ),
    ],
  },
  {
    id: 'angel',
    name: 'Archange',
    category: 'carte',
    habitat: 'Manifestation du Souffle de l’Archange',
    card: '017',
    personality: 'Calme, direct et entièrement attentif à la personne à soigner.',
    canon:
      'Chaque carte permet à l’Archange d’apparaître une fois pour rendre la santé à une personne. La carte est utilisée après le combat contre Genthru.',
    references: [chapter(182), ref('OAV 91', 'Episode_91_(1999)'), officialEpisode(74), ...cards],
    cues: [
      actionCue(
        'healing-breath',
        'Désigner une personne blessée',
        'Le souffle de l’Archange soigne ses blessures et disparaît.',
        'heal',
        'Respirez doucement. Votre souffle reprend.',
      ),
    ],
  },
  {
    id: 'galgaida',
    name: 'Galgaida',
    category: 'carte',
    habitat: 'Spécialité servie à Antokiba',
    card: '1217',
    personality: 'Poisson discret dans l’eau, avec un air obstiné.',
    canon:
      'L’une des spécialités culinaires de l’île. Sa carte est le prix du défi d’Antokiba. Ses œufs sont réputés prolonger la vie.',
    references: [ref('Récompense d’Antokiba · Ch. 129, OAV 74, ép. 61', 'Cat_Diner_NPC'), ...cards],
    cues: [
      cue('Observer le poisson', 'Aperçu interprété du Galgaida en train de nager.', 'swim'),
      cue('Terminer le défi du restaurant', 'Le cuisinier remet la carte Galgaida.', 'still'),
    ],
  },
  {
    id: 'genie',
    name: 'Génie capricieux',
    category: 'carte',
    habitat: 'Manifestation de la carte 015',
    card: '015',
    personality: 'Volontiers théâtral. Les listes redondantes l’ennuient.',
    canon:
      'Le génie choisit et réalise trois des mille vœux distincts qui lui sont proposés. Les variantes d’un même montant ne comptent pas.',
    references: cards,
    cues: [
      cue(
        'Présenter des variantes du même vœu',
        'Les variantes ne comptent pas comme des vœux distincts.',
        'gesture',
      ),
      cue(
        'Proposer mille vœux distincts',
        'Le génie en choisit trois de son propre chef.',
        'gesture',
        'Mille vœux, enfin. Voyons lesquels me plaisent.',
      ),
    ],
  },
  {
    id: 'fairyKing',
    name: 'Roi des fées',
    category: 'carte',
    habitat: 'Manifestation de la carte 016',
    card: '016',
    personality: 'Pédagogue posé, particulièrement attentif aux hésitations.',
    canon:
      'Le roi des fées donne des conseils précis sur les lacunes du bénéficiaire et peut intervenir spontanément.',
    references: cards,
    cues: [
      cue(
        'Accueillir son intervention',
        'Le roi des fées indique un point précis à travailler.',
        'hover',
        'Reprends ce geste lentement. Tu verras où ton mouvement se brise.',
      ),
    ],
  },
  {
    id: 'imp',
    name: 'Diablotin',
    category: 'carte',
    habitat: 'Manifestation de la carte 018',
    card: '018',
    personality: 'Moqueur et très conscient de l’effet qu’il produit.',
    canon:
      'Le clin d’œil du diablotin provoque une euphorie extrême. L’effet est décrit comme susceptible de créer une dépendance.',
    references: cards,
    cues: [
      actionCue(
        'wink',
        'Croiser son regard',
        'Le diablotin fait un clin d’œil qui déclenche l’euphorie.',
        'gesture',
      ),
    ],
  },
  {
    id: 'mermaid',
    name: 'Sirène miniature',
    category: 'carte',
    habitat: 'Bassin domestique adapté',
    card: '049',
    personality: 'Réservée au début, expressive une fois installée dans son bassin.',
    canon: 'Elle tient dans la main et chante volontiers lorsque le milieu de vie lui convient.',
    references: cards,
    cues: [
      cue('Laisser le bassin sans aménagement', 'La sirène reste discrète.', 'swim'),
      cue('Aménager un bassin qui lui convient', 'La sirène se met à chanter.', 'sing'),
    ],
  },
  {
    id: 'dino',
    name: 'Dinosaure miniature',
    category: 'carte',
    habitat: 'Élevage miniature',
    card: '050',
    personality: 'Curieux, il inspecte chaque surface avant d’avancer.',
    canon:
      'Ce dinosaure tient dans la main. Des espèces différentes apparaissent d’une génération à l’autre.',
    references: cards,
    cues: [
      actionCue(
        'generation-shift',
        'Observer une nouvelle génération',
        'Le nouveau dinosaure présente une morphologie différente.',
        'hop',
      ),
    ],
  },
  {
    id: 'dragon',
    name: 'Dragon miniature',
    category: 'carte',
    habitat: 'Élevage miniature',
    card: '051',
    personality: 'Sociable avec qui lui consacre du temps, fier de ses premiers mots.',
    canon:
      'Ce dragon tient dans la main. Il peut apprendre à obéir et à parler lorsqu’on s’occupe de lui avec attention.',
    references: cards,
    cues: [
      cue(
        'Passer du temps avec le dragon',
        'Le dragon se rapproche et répond à une consigne simple.',
        'flap',
      ),
      cue(
        'Lui parler après son apprentissage',
        'Le dragon répond en quelques mots.',
        'gesture',
        'J’ai compris. On recommence ?',
      ),
    ],
  },
  {
    id: 'locust',
    name: 'Criquet à perle',
    category: 'carte',
    habitat: 'Colonies de criquets de Greed Island',
    card: '052',
    personality: 'Nerveux à l’approche et prompt à bondir avec ses congénères.',
    canon:
      'Chaque criquet porte une perle dans l’abdomen. Les pullulations sont décrites comme revenant environ tous les douze ans.',
    references: cards,
    cues: [
      cue('Approcher un criquet', 'Il bondit. Une perle est visible dans son abdomen.', 'hop'),
    ],
  },
  {
    id: 'butterfly',
    name: 'Papillon millénaire',
    category: 'carte',
    habitat: 'Faune rare de Greed Island',
    card: '054',
    personality: 'Léger, imprévisible et presque silencieux.',
    canon:
      'La famille de la personne qui le capture est censée prospérer pendant plusieurs générations.',
    references: cards,
    cues: [
      cue(
        'Observer avant de le capturer',
        'Le papillon bat des ailes. Sa capture est associée à la prospérité familiale.',
        'flap',
      ),
    ],
  },
  {
    id: 'silverDog',
    name: 'Chien d’argent',
    category: 'carte',
    habitat: 'Compagnon rare de Greed Island',
    card: '098',
    personality: 'Doux, attentif et très attaché à son heure de repas.',
    canon:
      'Ce chien possède un pelage argenté. Cinq grammes d’or mélangés à sa nourriture lui font produire environ un kilo d’argent.',
    references: cards,
    cues: [
      cue(
        'Mélanger 5 g d’or à sa ration',
        'Cette ration lui fait produire environ un kilo d’argent.',
        'gesture',
      ),
    ],
  },
  {
    id: 'panda',
    name: 'Panda domestique',
    category: 'carte',
    habitat: 'Maison et jardin',
    card: '099',
    personality: 'Appliqué, méthodique, et de bonne humeur quand on lui confie une tâche.',
    canon:
      'Cet animal menacé sait cuisiner, s’occuper d’une maison et garder les enfants. Selon l’individu, il peut préférer la couture ou le jardinage.',
    references: cards,
    cues: [
      cue('Lui confier la cuisine', 'Le panda s’occupe de préparer le repas.', 'gesture'),
      cue(
        'Observer son passe-temps',
        'Selon l’individu, le panda coud ou s’occupe du jardin.',
        'gesture',
      ),
    ],
  },
  {
    id: 'exorcismBeast',
    name: 'Bête d’exorcisme d’Abengane',
    category: 'nen',
    habitat: 'Forêt de Greed Island',
    personality: 'Vorace envers le Nen et obstinément collée à l’exorciste.',
    canon:
      'Créée lors du rituel d’Abengane, elle avale la bombe de Nen et s’accroche à lui jusqu’à ce qu’il remplisse la condition qui annule la technique.',
    references: [chapter(147), ref('OAV 80', 'Episode_80_(1999)'), officialEpisode(65)],
    cues: [
      actionCue(
        'exorcise',
        'Observer le rituel',
        'La bête surgit et dévore la bombe de Nen.',
        'lunge',
      ),
      cue('Suivre Abengane après l’exorcisme', 'La bête reste agrippée à lui.', 'still'),
    ],
  },
  {
    id: 'whiteGorilla',
    name: 'Gorille blanc de Goreinu',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Vigilant, toujours prêt à servir de point de repli.',
    canon:
      'White Goreinu permet à Goreinu d’échanger sa propre position avec celle du gorille blanc.',
    references: [ref('Techniques de Goreinu', 'Goreinu'), ...dodgeball],
    cues: [
      actionCue(
        'teleport-self',
        'Déclencher l’échange de Goreinu',
        'Goreinu et son gorille blanc échangent leurs positions.',
        'hide',
      ),
    ],
  },
  {
    id: 'blackGorilla',
    name: 'Gorille noir de Goreinu',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Immobile à l’affût, puis soudain impossible à suivre du regard.',
    canon:
      'Black Goreinu permet à Goreinu d’échanger la position d’une autre cible avec celle du gorille noir.',
    references: [ref('Techniques de Goreinu', 'Goreinu'), ...dodgeball],
    cues: [
      actionCue(
        'teleport-target',
        'Désigner une autre cible',
        'La cible et le gorille noir échangent leurs positions.',
        'hide',
      ),
    ],
  },
  {
    id: 'razorDevils',
    name: 'Diables de Razor',
    category: 'nen',
    habitat: 'Match de balle au prisonnier · Soufrabi',
    personality: 'Coordonnés et disciplinés, avec des déplacements de joueurs entraînés.',
    canon:
      'Razor émet des silhouettes numérotées pour le match. Elles jouent en équipe et peuvent fusionner pour gagner en puissance.',
    references: [...dodgeball, chapter(163)],
    cues: [
      actionCue(
        'dodgeball-throw',
        'Lancer la balle dans leur zone',
        'Les diables se placent pour intercepter la balle.',
        'pack',
      ),
      actionCue(
        'fuse-devils',
        'Observer une fusion',
        'Les diables 6 et 7 fusionnent pour former le 13 et retenir la balle.',
        'gesture',
      ),
    ],
  },
  {
    id: 'cookie',
    name: 'Cookie',
    category: 'nen',
    habitat: 'Camp d’entraînement de Biscuit',
    personality: 'Soigneuse et précise, comme une professionnelle habituée aux sportifs épuisés.',
    canon:
      'Biscuit invoque cette masseuse. Ses massages et sa lotion de Nen réduisent la fatigue et accélèrent la récupération.',
    references: [chapter(171), ref('OAV 87', 'Episode_87_(1999)'), officialEpisode(72)],
    cues: [
      actionCue(
        'massage',
        'Demander une séance de récupération',
        'Cookie commence un massage qui allège la fatigue.',
        'heal',
      ),
    ],
  },
]
