import type { CastDetails } from './types'

const people = {
  'Examinateur de la première épreuve': [
    'Méthodique dans sa fonction.',
    'Explique l’épreuve, puis constate que Kirua a mis les autres candidats hors course.',
    'Tenue d’officiel et port droit.',
    'Net et réglementaire.',
  ],
  Amori: [
    'Solidaire de ses frères.',
    'Repasse l’examen avec Imori et Umori, puis subit l’assaut de Kirua.',
    'Jeune candidat à la posture alerte.',
    'Sec et sur la défensive.',
  ],
  'Commissaire-priseur': [
    'Professionnel et enjoué devant la salle.',
    'Annonce le lot et relance les enchères jusqu’à l’adjudication.',
    'Costume de salle des ventes, bras levé.',
    'Projectif, cadence d’enchères.',
  ],
  'Compagne de Battera': [
    'Attachée aux attentions personnelles de Battera.',
    'Son état pousse Battera à chercher la carte de soin. Elle apparaît dans un portrait ou un souvenir selon la version.',
    'Jeune femme évoquée par un portrait.',
    'Intime et douce dans une évocation.',
  ],
  'Reine des Fourmis-Chimères': [
    'Dominée par l’instinct de survie et sa fonction reproductrice.',
    'Sa silhouette annonce le prochain arc du manga.',
    'Silhouette insectoïde royale, à conserver dans l’ombre.',
    'Aucune réplique dans ce passage.',
  ],
  'Chrollo Lucilfer': [
    'Calme, analytique et attaché à la Brigade.',
    'Cherche à faire lever la chaîne de Kurapika. Dans le registre du jeu, son nom est utilisé par Hisoka.',
    'Veste sombre et frange noire.',
    'Bas, posé, mesuré.',
  ],
  Eliza: [
    'Discrète dans ce souvenir.',
    'Apparaît en flashback auprès de l’entourage de Neon dans la version 2011.',
    'Silhouette de jeune employée.',
    'Discret et retenu.',
  ],
  Fumi: [
    'Enjouée dans ses échanges avec Zepile.',
    'Apparaît au début des OAV, à Yorknew.',
    'Silhouette civile en tenue de ville.',
    'Vif et familier.',
  ],
  Gotoh: [
    'Protocolaire, protecteur envers Kirua.',
    'Son nom est évoqué par Kirua. Il n’intervient pas sur l’île.',
    'Maître d’hôtel en costume avec lunettes.',
    'Formel, diction précise.',
  ],
  'Illumi Zoldyck': [
    'Froid, contrôlant et protecteur à sa façon.',
    'Figure dans un souvenir de Kirua dans les OAV.',
    'Cheveux noirs longs et posture droite.',
    'Très calme, débit régulier.',
  ],
  Imori: [
    'Se repose sur la coordination avec ses frères.',
    'Se présente au nouvel examen et tombe face à Kirua.',
    'Candidat en tenue de voyage.',
    'Rapide, nerveux.',
  ],
  'Isaac Netero': [
    'Joueur, perspicace et calme sous la pression.',
    'Préside l’Association et reconnaît la réussite hors norme de Kirua à l’examen.',
    'Vieil homme à la barbe et aux cheveux relevés.',
    'Chaleureux, enjoué, puis précis.',
  ],
  Izunavi: [
    'Franc et attentif aux limites de ses élèves.',
    'Kurapika évoque son maître de Nen dans le manga.',
    'Instructeur au port décontracté.',
    'Égal et didactique.',
  ],
  'Jeitsari, reportage sur le jeu': [
    'Son passé de joueur est plus documenté que son tempérament.',
    'Est identifié par le reportage consacré aux dangers de Greed Island.',
    'Figurine de joueur vue dans un encart de reportage.',
    'Témoignage sobre.',
  ],
  Jitonoda: [
    'Tempérament non établi dans l’arc.',
    'Son nom est mentionné au chapitre 129.',
    'Silhouette de dossier, sans visage attribué.',
    'Aucune réplique attestée dans l’arc.',
  ],
  Kenmi: [
    'Peu caractérisé durant le nouvel examen.',
    'Compte parmi les candidats mis hors course par Kirua dans les versions où il est identifié.',
    'Silhouette de candidat, accessoires de voyage.',
    'Bref et réservé.',
  ],
  'Kikyo Zoldyck': [
    'Protectrice et intrusive envers Kirua.',
    'Figure dans un souvenir familial des OAV.',
    'Longue tenue et visière caractéristique.',
    'Aigu, très articulé.',
  ],
  'Kiriko (famille)': [
    'Accueillants envers les candidats qu’ils jugent aptes.',
    'Guident Kirua vers l’examen. Leur métamorphose relève de leur nature de bêtes magiques.',
    'Bête magique de grande taille, ailes et museau.',
    'Chaud, posé et légèrement rauque.',
  ],
  Kurapika: [
    'Réfléchi, déterminé et exigeant envers lui-même.',
    'Quitte Yorknew avec Melody. Lorsque Kirua l’appelle, il juge que la chaîne imposée à Chrollo tient toujours.',
    'Silhouette droite, tenue bleue aux bordures claires.',
    'Posé, précis, réservé.',
  ],
  Kyu: [
    'Peu caractérisé durant le nouvel examen.',
    'Fait partie des candidats affrontés par Kirua.',
    'Silhouette de candidat au port ramassé.',
    'Court et circonspect.',
  ],
  'Leorio Paradinight': [
    'Direct, généreux et déterminé à devenir médecin.',
    'Encourage Gon et Kirua, puis part passer son examen de médecine.',
    'Grand, costume sombre et lunettes.',
    'Expressif, chaleureux et rapide.',
  ],
  'Light Nostrade': [
    'Très préoccupé par sa position au sein de la mafia.',
    'S’inquiète des conséquences de la perte du pouvoir de prédiction de Neon.',
    'Costume sombre et posture tendue.',
    'Pressé et anxieux.',
  ],
  'Maha Zoldyck': [
    'Tempérament peu développé dans ce passage.',
    'Est brièvement montré dans un souvenir familial des OAV.',
    'Très petit vieillard à la posture voûtée.',
    'Aucune réplique attestée dans l’arc.',
  ],
  Masta: [
    'Officiel de l’Association.',
    'Silhouette relevée dans la version 2011 au recrutement. Son rôle connu est celui de juge à l’examen précédent.',
    'Tenue d’officiel au port neutre.',
    'Formel et bref.',
  ],
  Melody: [
    'Empathique et attentive aux émotions des autres.',
    'Accompagne Kurapika, qu’elle aide à garder son calme et à interpréter les intentions.',
    'Petite silhouette, flûte et tenue de garde du corps.',
    'Chaleureux, doux et attentif.',
  ],
  Michael: [
    'Peu caractérisé durant sa brève apparition.',
    'Fait partie des candidats du 288ᵉ examen.',
    'Candidat en tenue civile.',
    'Neutre, phrases courtes.',
  ],
  'Milluki Zoldyck': [
    'Technophile, gourmand et obstiné.',
    'Surveille les enchères, perd face à Battera et finit par rentrer chez lui.',
    'Silhouette large et vêtements de ville.',
    'Marmonné, vif lorsqu’il s’impatiente.',
  ],
  'Mito Freecss': [
    'Aimante et protectrice envers Gon.',
    'Est évoquée par les souvenirs et les scènes de conclusion des OAV.',
    'Silhouette civile au port ouvert.',
    'Doux, familiarité maternelle.',
  ],
  Mizuken: [
    'Professionnel de l’estimation d’objets.',
    'Est évoqué lors de la partie de Yorknew dans la version 2011.',
    'Silhouette de spécialiste du marché de l’art.',
    'Mesuré et factuel.',
  ],
  'Neon Nostrade': [
    'Capricieuse et passionnée par les objets rares.',
    'A perdu l’accès à sa capacité de prédiction au moment de la scène avec Light.',
    'Jeune femme, tenue sophistiquée.',
    'Léger, direct et impatient.',
  ],
  Pakunoda: [
    'Loyale à la Brigade et attentive à ses compagnons.',
    'Apparaît rétrospectivement dans l’arc. Sa tombe est montrée en 2011.',
    'Grande silhouette droite, tenue sombre et cheveux clairs.',
    'Calme, franc et intime.',
  ],
  Ponzu: [
    'Observatrice et prudente.',
    'Retente l’examen. Ses abeilles sont un moyen de survie et de signalement qui ne constitue pas un Hatsu établi.',
    'Petit gabarit et chapeau volumineux.',
    'Alerte, sans hausser le ton.',
  ],
  Sabazushi: [
    'Pragmatique et prévenant envers les joueurs de Battera.',
    'Reste sur place pour expliquer l’annulation du contrat à Tsezguerra.',
    'Chef de garde trapu, béret et tenue militaire.',
    'Sobre, grave, militaire.',
  ],
  'Silva Zoldyck': [
    'Taciturne et pragmatique.',
    'Apparaît dans le souvenir où Kirua repense à son éducation.',
    'Grande silhouette massive et longs cheveux clairs.',
    'Grave, lent, peu de mots.',
  ],
  Sommy: [
    'S’appuie sur son singe pendant l’examen.',
    'Participe au nouvel examen dans le manga et les OAV.',
    'Candidat en tenue de terrain.',
    'Animé, prudent.',
  ],
  Squala: [
    'Loyal à ses chiens et à Eliza.',
    'Est seulement évoqué aux enchères dans les adaptations.',
    'Garde du corps en costume.',
    'Familier, protecteur.',
  ],
  Todo: [
    'Compétitif et sûr de ses capacités physiques.',
    'Est mis hors course au 288ᵉ examen par Kirua.',
    'Grand combattant à la posture d’attente.',
    'Râpeux et énergique.',
  ],
  'Yoshihiro Togashi (caméo)': [
    'Apparition de l’auteur sous forme de clin d’œil.',
    'Visible sur une affiche des OAV et signalé comme caméo en 2011.',
    'Évocation graphique d’un caméo.',
    'Silencieux.',
  ],
  Tonpa: [
    'Manipulateur, cherche à faire échouer des novices.',
    'Revient pour une nouvelle tentative et rencontre un Kirua trop rapide pour lui.',
    'Candidat trapu, sourire de façade.',
    'Faussement amical.',
  ],
  Umori: [
    'Solidaire d’Amori et d’Imori.',
    'Participe avec eux à l’examen que Kirua remporte.',
    'Candidat à la posture fermée.',
    'Méfiant, sec.',
  ],
  Uvogin: [
    'Tapageur, aime relever les défis de force.',
    'Son image ou son souvenir est lié à la Brigade. Il ne revient pas comme joueur.',
    'Silhouette massive, épaules larges, cheveux clairs.',
    'Puissant et frontal.',
  ],
  Wing: [
    'Patient, pédagogique et très attentif à la progression de ses élèves.',
    'Ses conseils sur les bases du Nen orientent l’entraînement de Gon avant l’île.',
    'Lunettes et chemise claire, silhouette d’enseignant.',
    'Clair, doux, ferme en cas de risque.',
  ],
  'Zeno Zoldyck': [
    'Pragmatique et discipliné, parfois ironique.',
    'Figure dans un souvenir familial des OAV.',
    'Petite silhouette âgée à la moustache fine.',
    'Sec, posé, pointe d’ironie.',
  ],
  Zepile: [
    'Ingénieux, débrouillard et fier de son expertise.',
    'Aide Gon à récupérer sa licence et tente l’examen Hunter pour des raisons financières.',
    'Expert en antiquités, tenue de négociant.',
    'Direct, animé et familier.',
  ],
  Zushi: [
    'Appliqué, respectueux et patient à l’entraînement.',
    'Accompagne Wing dans les scènes précédant l’entrée dans le jeu.',
    'Petit élève, tenue d’entraînement claire.',
    'Jeune, poli et appliqué.',
  ],
} satisfies Record<string, readonly [string, string, string, string]>

const abilities: Record<string, CastDetails['hatsu']> = {
  Kurapika: [
    {
      name: 'Chaînes matérialisées',
      description:
        'Chaîne de guérison, de divination, de capture et du jugement. Chain Jail est réservée aux membres de la Brigade.',
      source: 'https://hunterxhunter.fandom.com/wiki/Kurapika#Nen',
    },
    {
      name: 'Emperor Time',
      description:
        'Lorsque ses yeux deviennent écarlates, il atteint son efficacité maximale dans les autres catégories. Le coût exact est révélé plus tard.',
      source: 'https://hunterxhunter.fandom.com/wiki/Kurapika#Nen',
    },
  ],
  'Leorio Paradinight': [
    {
      name: 'Poing à distance',
      description: 'Émet un impact de Nen à distance à travers une surface. Montré après cet arc.',
      source: 'https://hunterxhunter.fandom.com/wiki/Leorio_Paradinight#Nen',
    },
  ],
  Melody: [
    {
      name: 'Musique de Nen',
      description:
        'Joue des passages capables d’apaiser ou de détourner l’attention de ceux qui entendent sa flûte.',
      source: 'https://hunterxhunter.fandom.com/wiki/Melody#Nen',
    },
  ],
  'Chrollo Lucilfer': [
    {
      name: 'Skill Hunter',
      description:
        'Vole et utilise des capacités via un livre soumis à des conditions. Son accès au Nen est scellé durant l’arc.',
      source: 'https://hunterxhunter.fandom.com/wiki/Chrollo_Lucilfer#Nen',
    },
  ],
  'Illumi Zoldyck': [
    {
      name: 'Aiguilles de manipulation',
      description:
        'Modifie son apparence avec ses aiguilles et peut contrôler des personnes. Needle People est montré plus tard.',
      source: 'https://hunterxhunter.fandom.com/wiki/Illumi_Zoldyck#Nen',
    },
  ],
  'Isaac Netero': [
    {
      name: 'Bodhisattva Guanyin aux cent types',
      description:
        'Déploie une figure de Nen dont les frappes suivent sa prière. La technique est montrée plus tard.',
      source: 'https://hunterxhunter.fandom.com/wiki/Isaac_Netero#Nen',
    },
  ],
  'Neon Nostrade': [
    {
      name: 'Lovely Ghostwriter',
      description:
        'Écrit automatiquement des quatrains prophétiques pour une autre personne. Neon ne peut plus l’utiliser dans cet arc.',
      source: 'https://hunterxhunter.fandom.com/wiki/Neon_Nostrade#Nen',
    },
  ],
  Pakunoda: [
    {
      name: 'Lecture des souvenirs et Memory Bomb',
      description:
        'Accède aux souvenirs par contact et peut les projeter dans l’esprit d’autrui sous forme de balles.',
      source: 'https://hunterxhunter.fandom.com/wiki/Pakunoda#Nen',
    },
  ],
  'Silva Zoldyck': [
    {
      name: 'Sphères explosives',
      description: 'Émet de grandes sphères d’aura dont l’impact explose. Nom descriptif.',
      source: 'https://hunterxhunter.fandom.com/wiki/Silva_Zoldyck#Nen',
    },
  ],
  Squala: [
    {
      name: 'Manipulation de chiens',
      description: 'Stimule et dirige ses chiens par le Nen. Nom descriptif.',
      source: 'https://hunterxhunter.fandom.com/wiki/Squala#Nen',
    },
  ],
  Uvogin: [
    {
      name: 'Big Bang Impact',
      description: 'Concentre son aura dans un coup de poing dont l’impact est explosif.',
      source: 'https://hunterxhunter.fandom.com/wiki/Uvogin#Nen',
    },
  ],
  'Zeno Zoldyck': [
    {
      name: 'Techniques du dragon de Nen',
      description:
        'Donne la forme d’un dragon à son aura et la dirige. Dragon Dive est montré après cet arc.',
      source: 'https://hunterxhunter.fandom.com/wiki/Zeno_Zoldyck#Nen',
    },
  ],
}

const looks: Record<string, Pick<CastDetails, 'palette' | 'silhouette'>> = {
  Kurapika: { palette: ['#31558c', '#d2ae51', '#e7cc76'], silhouette: 'lean' },
  Melody: { palette: ['#496858', '#d6a561', '#5c4d42'], silhouette: 'small' },
  'Leorio Paradinight': { palette: ['#324361', '#ebded0', '#342c29'], silhouette: 'lean' },
  'Reine des Fourmis-Chimères': {
    palette: ['#272c28', '#8e7452', '#1d241d'],
    silhouette: 'creature',
  },
  'Kiriko (famille)': { palette: ['#8c6539', '#bc9e68', '#49351e'], silhouette: 'creature' },
  'Milluki Zoldyck': { silhouette: 'broad' },
  Uvogin: { silhouette: 'broad' },
  'Silva Zoldyck': { silhouette: 'broad' },
  Zushi: { silhouette: 'small' },
}

export const outsideProfiles: Record<string, CastDetails> = Object.fromEntries(
  Object.entries(people).map(([name, [personality, behavior, appearance, delivery]]) => [
    name,
    { personality, behavior, appearance, delivery, hatsu: abilities[name], ...looks[name] },
  ]),
)
