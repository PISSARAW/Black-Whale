import type { Creature } from './creatureProfiles'
import {
  ref,
  officialEpisode,
  routeToMasadora,
  chapter,
  cue,
  actionCue,
} from './creatureReferences'

export const islandCreatureRecords: Creature[] = [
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
      actionCue('serve-dish', {
        label: 'Commander les spaghettis',
        result:
          'Le cuisinier lance le défi de trente minutes. La carte Galgaida est la récompense.',
        motion: 'gesture',
        voice: 'À table ! Montrez-moi ce que vous faites de trente minutes.',
      }),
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
      actionCue('swing-club', {
        label: 'Entrer sur son territoire',
        result: 'Le cyclope s’avance et lance une attaque lourde.',
        motion: 'lunge',
      }),
      cue({
        label: 'Frapper le corps',
        result: 'Le cyclope encaisse le coup sans céder.',
        motion: 'still',
      }),
      actionCue('eye-hit', {
        label: 'Viser l’œil',
        result: 'L’œil touché, le géant se change en carte.',
        motion: 'stun',
      }),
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
      actionCue('guard-mole', {
        label: 'Le laisser approcher',
        result: 'Le lézard se jette en avant pour écraser sa cible.',
        motion: 'lunge',
      }),
      actionCue('press-mole', {
        label: 'Presser le grain de beauté',
        result: 'Le lézard s’effondre et devient une carte.',
        motion: 'faint',
      }),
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
      actionCue('ricochet', {
        label: 'Lui courir après',
        result: 'Il accélère et bondit hors de portée.',
        motion: 'hop',
      }),
      actionCue('catch-ricochet', {
        label: 'Anticiper le prochain rebond',
        result: 'Tu l’interceptes sur sa trajectoire. Il devient une carte.',
        motion: 'stun',
      }),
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
        ...cue({
          label: 'Approcher sous Ten',
          result: 'Les bulles blanches éclatent au contact de ton aura.',
          motion: 'bubbles',
        }),
        pops: 'white',
      },
      {
        ...cue({
          label: 'Approcher sous Zetsu',
          result: 'Les bulles rouges éclatent à ton contact.',
          motion: 'bubbles',
        }),
        pops: 'red',
      },
      actionCue('bubble-crossing', {
        label: 'Alterner Ten et Zetsu selon la couleur',
        result:
          'Tu passes les blanches sous Zetsu et les rouges sous Ten. Saisi, le cheval devient une carte.',
        motion: 'stun',
      }),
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
      cue({
        label: 'Approcher l’armure',
        result: 'L’armure s’anime et détourne ton attention du rat.',
        motion: 'decoy',
      }),
      actionCue('aura-thread', {
        label: 'Examiner l’armure avec le Gyo',
        result: 'Le Gyo révèle le fil de Nen qui relie l’armure au rat caché.',
        motion: 'decoy',
      }),
      actionCue('decoy-collapse', {
        label: 'Suivre le fil d’aura avec le Gyo',
        result: 'Tu contournes l’armure et surprends le rat. Il s’évanouit et devient une carte.',
        motion: 'faint',
      }),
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
      actionCue('box-dart', {
        label: 'Entrer dans son champ de vision',
        result: 'Le monstre flotte et se déplace rapidement.',
        motion: 'hover',
      }),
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
      actionCue('elastic-impact', {
        label: 'Éprouver sa résistance',
        result: 'La masse absorbe le choc et reste sur place.',
        motion: 'still',
      }),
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
    cues: [
      actionCue('burrow', {
        label: 'Observer une galerie',
        result: 'Le ver file dans le tunnel.',
        motion: 'lunge',
      }),
    ],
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
    cues: [
      cue({
        label: 'Observer le groupe',
        result: 'Les petites créatures se déplacent ensemble.',
        motion: 'swarm',
      }),
    ],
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
      actionCue('flank', {
        label: 'Traverser le bois',
        result: 'La meute surgit de plusieurs directions.',
        motion: 'pack',
      }),
      cue({
        label: 'Repousser quelques loups',
        result: 'D’autres loups prennent leur place tant que le chef tient.',
        motion: 'pack',
      }),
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
      cue({
        label: 'Observer la meute avec le Gyo',
        result: 'Leurs manières de combattre se distinguent au milieu de l’embuscade.',
        motion: 'pack',
      }),
      actionCue('chief-falls', {
        label: 'Neutraliser le chef',
        result: 'Le chef devient une carte et les loups cessent de revenir.',
        motion: 'stun',
      }),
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
      actionCue('drop-from-tree', {
        label: 'Frapper le tronc',
        result: 'Le choc déloge un lucane et permet de l’obtenir sous forme de carte.',
        motion: 'flap',
      }),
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
      actionCue('deliver-letter', {
        label: 'Remporter le quiz',
        result: 'Le hibou arrive et remet l’invitation du souverain.',
        motion: 'flap',
      }),
    ],
  },
]
