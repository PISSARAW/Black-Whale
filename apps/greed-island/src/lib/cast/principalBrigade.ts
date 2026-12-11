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
        name: 'Battle Cantabile · Prologue',
        description:
          'En dansant, Bonolenov produit une musique grâce aux ouvertures de son corps. Le Prologue matérialise un masque, une tenue de guerrier et une lance dont il se sert pour frapper. Montré après Greed Island.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-225/chapter/10406',
      },
      {
        name: 'Battle Cantabile · Jupiter',
        description:
          'Une autre danse matérialise une énorme sphère striée à l’image de Jupiter. Elle poursuit la cible et l’écrase au contact. Montré après Greed Island.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-227/chapter/10408',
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
          'Les blessures subies alimentent la riposte. Feitan matérialise une tenue qui le protège de la chaleur et un soleil miniature qui brûle quiconque reste à portée. Révélé après Greed Island.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-229/chapter/10410',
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
          'Franklin ouvre les extrémités amputées de ses doigts et tire des rafales de projectiles de Nen avec ses deux mains. Il s’est coupé les doigts pour renforcer l’attaque.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-73/chapter/4876',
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
          'Kalluto confirme avoir utilisé sa propre capacité pour repérer l’exorciste. Le procédé reste hors champ pendant cet arc.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-170/chapter/10351',
      },
      {
        name: 'Poupées de surveillance',
        description:
          'Un fragment de papier est fixé sur la personne suivie. Une poupée de papier à son effigie permet ensuite d’entendre les conversations à proximité de cette personne. Montré après Greed Island.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-225/chapter/10406',
      },
      {
        name: 'Danse de la morsure du serpent',
        description:
          'Kalluto disperse des confettis avec son éventail. Les fragments sont ensuite dirigés en un tourbillon tranchant vers le point où l’un d’eux a adhéré. Montré après Greed Island.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-226/chapter/10407',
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
          'Kortopi touche l’original de la main gauche et matérialise une réplique identique avec la droite. Une copie de personne reste inerte. Les copies expirent au bout de 24 heures et peuvent servir de repères à son Nen.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-115/chapter/5115',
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
          'Transforme son aura en fils. Une aiguille permet de recoudre des tissus, jusqu’à reconnecter le bras sectionné de Hisoka. Les fils peuvent aussi pister ou entraver une cible.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-55/chapter/4858',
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
          'Fait tourner son bras droit pour concentrer la puissance de ses rotations dans un unique coup de poing. Plus il tourne le bras, plus le coup est fort. Montré après Greed Island.',
        source: chapter(226),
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
          'Plante une antenne dans la cible, puis commande ses mouvements par téléphone, comme à Yorknew. L’appareil affiche ce que voit la cible. Le mode automatique sur lui-même est montré après Greed Island.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-98/chapter/5067',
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
          'Matérialise un aspirateur qui peut recracher la dernière chose avalée. Il refuse les êtres vivants et les objets de Nen. Après l’arc, Shizuku aspire le sang qui s’écoule de plaies ouvertes.',
        source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-228/chapter/10409',
      },
    ],
  },
}
