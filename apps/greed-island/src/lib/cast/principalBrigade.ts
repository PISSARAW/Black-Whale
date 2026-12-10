import type { CastDetails } from './types'

const wiki = (page: string) => 'https://hunterxhunter.fandom.com/wiki/' + page
const chapter = (number: number) => wiki('Chapter_' + number)

export const brigadeProfiles: Record<string, CastDetails> = {
  'Bonolenov Ndongo': {
    personality: 'Discret et discipliné, très attaché à l’héritage de son peuple.',
    behavior: 'Il participe aux opérations de la Brigade pendant la recherche d’un exorciste.',
    appearance: 'Grand corps enveloppé de bandelettes et silhouette de danseur.',
    delivery: 'Voix lente et retenue, avec des respirations marquées.',
    silhouette: 'lean',
    palette: ['#9a8d75', '#544e49', '#c4b897'],
    reference: wiki('Bonolenov_Ndongo'),
    hatsu: [
      {
        name: 'Battle Cantabile',
        description:
          'Ses mouvements produisent une musique qui prend forme par le Nen. Les applications de combat sont montrées après Greed Island.',
        source: wiki('Bonolenov_Ndongo'),
      },
    ],
  },
  'Feitan Portor': {
    personality: 'Laconique, impatient et cruel lorsqu’il se charge d’obtenir des renseignements.',
    behavior:
      'Il vole une copie du jeu avec Phinks et recherche un moyen de retrouver Chrollo avec la Brigade.',
    appearance: 'Petite silhouette sombre, visage en partie caché par son col.',
    delivery: 'Voix contenue, phrases brèves et pauses coupantes.',
    silhouette: 'small',
    palette: ['#353348', '#24272d', '#a69a91'],
    reference: wiki('Feitan_Portor'),
    hatsu: [
      {
        name: 'Pain Packer · Rising Sun',
        description:
          'La douleur subie nourrit une riposte de Nen. Rising Sun prend la forme d’une source de chaleur intense, révélée après cet arc.',
        source: wiki('Feitan_Portor'),
      },
    ],
  },
  'Franklin Bordeau': {
    personality: 'Posé dans les discussions de la Brigade, implacable lorsqu’il passe à l’action.',
    behavior:
      'Il seconde les autres membres dans la recherche de l’exorciste et privilégie la mission commune.',
    appearance: 'Carrure imposante, visage marqué et épaules très larges.',
    delivery: 'Voix profonde et stable, rarement précipitée.',
    silhouette: 'broad',
    palette: ['#666754', '#414240', '#9d8b72'],
    reference: wiki('Franklin_Bordeau'),
    hatsu: [
      {
        name: 'Double Machine Gun',
        description:
          'Émet des rafales d’aura par les doigts, dont il a ôté les extrémités pour renforcer l’attaque.',
        source: wiki('Franklin_Bordeau'),
      },
    ],
  },
  'Kalluto Zoldyck': {
    personality:
      'Réservé, attentif et attaché à prouver sa valeur auprès de ses nouveaux partenaires.',
    behavior:
      'Il aide la Brigade à repérer Abengane et garde le procédé pour lui lorsque Hisoka l’interroge.',
    appearance: 'Petite silhouette en kimono, cheveux sombres et mouvements contrôlés.',
    delivery: 'Voix légère, soignée et peu expressive en public.',
    silhouette: 'small',
    palette: ['#723f57', '#30313a', '#dbc2ae'],
    reference: chapter(170),
    hatsu: [
      {
        name: 'Repérage par le Nen (nom inconnu)',
        description:
          'Kalluto confirme avoir utilisé sa propre capacité pour repérer l’exorciste. Il n’en explique pas le mécanisme pendant l’arc.',
        source: chapter(170),
      },
      {
        name: 'Manipulation du papier',
        description:
          'Ses usages du papier deviennent explicites après Greed Island, dont une danse d’attaque aux fragments de papier.',
        source: wiki('Kalluto_Zoldyck'),
      },
    ],
  },
  Kortopi: {
    personality:
      'Silencieux et observateur. Il épaissit rarement une discussion par des commentaires personnels.',
    behavior:
      'Il teste la copie d’objets liés aux cartes avec Shalnark et Shizuku pour comprendre les limites du monde de Greed Island.',
    appearance: 'Petite silhouette, longs cheveux qui couvrent presque entièrement le visage.',
    delivery: 'Voix discrète et ténue, avec des réponses espacées.',
    silhouette: 'small',
    palette: ['#635c73', '#3e3745', '#a9a0a9'],
    reference: wiki('Kortopi'),
    hatsu: [
      {
        name: 'Gallery Fake',
        description:
          'Duplique l’objet touché. Les copies expirent au bout de 24 heures et peuvent servir de repères au Nen de Kortopi.',
        source: wiki('Kortopi'),
      },
    ],
  },
  'Machi Komacine': {
    personality: 'Laconique, intuitive et loyale envers Chrollo.',
    behavior:
      'Elle participe à la recherche de l’exorciste et répond sans équivoque à Hisoka lorsqu’il envisage d’affronter Chrollo.',
    appearance: 'Silhouette athlétique, cheveux attachés et tenue qui laisse les bras libres.',
    delivery: 'Voix nette et contenue, avec des réponses très directes.',
    silhouette: 'lean',
    palette: ['#a3566e', '#4b4a64', '#dabb9c'],
    reference: chapter(170),
    hatsu: [
      {
        name: 'Fils de Nen',
        description:
          'Transmute son aura en fils qui recousent les blessures, relient des éléments ou servent à suivre et entraver un adversaire.',
        source: wiki('Machi_Komacine'),
      },
    ],
  },
  'Nobunaga Hazama': {
    personality: 'Franc, impulsif et attaché aux liens qu’il a noués dans la Brigade.',
    behavior:
      'Il presse Hisoka de traiter avec l’exorciste et présente Kalluto comme son remplaçant dans le groupe.',
    appearance: 'Silhouette de sabreur en tenue ample, cheveux longs noués.',
    delivery: 'Voix ouverte et ferme, qui monte vite en cas de désaccord.',
    silhouette: 'lean',
    palette: ['#626756', '#414348', '#c69e7e'],
    reference: chapter(170),
  },
  'Phinks Magcub': {
    personality: 'Impulsif et provocateur, avec une loyauté tenace envers la Brigade.',
    behavior:
      'Il vole une copie du jeu avec Feitan et cherche à faire lever le Nen que Kurapika a imposé à Chrollo.',
    appearance: 'Silhouette athlétique, épaules larges et tenue de sport.',
    delivery: 'Débit franc et pressant, avec des accents de défi.',
    silhouette: 'broad',
    palette: ['#7a8062', '#4f5440', '#ccad82'],
    reference: wiki('Phinks_Magcub'),
    hatsu: [
      {
        name: 'Ripper Cyclotron',
        description:
          'Accumule de la puissance dans le bras en le faisant tourner avant une frappe. La capacité est montrée après Greed Island.',
        source: wiki('Phinks_Magcub'),
      },
    ],
  },
  Shalnark: {
    personality: 'Souriant, méthodique et curieux des règles qui gouvernent un système.',
    behavior:
      'Il compare les effets des cartes, observe les limites des PNJ et déduit que le jeu est un espace réel gouverné par le Nen.',
    appearance: 'Jeune adulte, cheveux courts et posture détendue.',
    delivery: 'Voix claire et vive, avec la légèreté d’une explication qui masque ses intentions.',
    silhouette: 'lean',
    palette: ['#8c777a', '#454e5c', '#d0b77f'],
    reference: wiki('Shalnark'),
    hatsu: [
      {
        name: 'Black Voice',
        description:
          'Commande une cible par téléphone après implantation d’une antenne. Le mode où il se contrôle lui-même est montré après l’arc.',
        source: wiki('Shalnark'),
      },
    ],
  },
  'Shizuku Murasaki': {
    personality:
      'Calme, littérale et parfois distraite, mais appliquée quand elle reçoit une consigne.',
    behavior:
      'Avec Shalnark et Kortopi, elle teste les limites des objets du jeu. Blinky échoue à aspirer les objets spéciaux de Greed Island.',
    appearance: 'Cheveux noirs courts, lunettes rondes et vêtements sombres à la coupe simple.',
    delivery: 'Voix douce, égale et précise même face à une situation surprenante.',
    silhouette: 'lean',
    palette: ['#454055', '#282c36', '#d8bda8'],
    reference: wiki('Shizuku_Murasaki'),
    hatsu: [
      {
        name: 'Blinky',
        description:
          'Matérialise un aspirateur de Nen. Il ne peut aspirer ni les êtres vivants ni les objets constitués de Nen.',
        source: wiki('Shizuku_Murasaki'),
      },
    ],
  },
}
