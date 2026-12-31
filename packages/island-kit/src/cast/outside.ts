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
    'Haut sombre à col ouvert, cheveux plaqués en arrière, croix au front et boucles rondes.',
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
        'Chaque doigt porte une chaîne de forme et de fonction différentes. L’annulaire sert à la divination, le pouce guérit, le majeur immobilise les membres de la Brigade en Zetsu et l’auriculaire impose une règle au moyen d’une lame implantée dans le cœur.',
      source: 'https://www.ntv.co.jp/hunterhunter/dictionary/index.html',
    },
    {
      name: 'Emperor Time',
      description:
        'Les yeux écarlates lui donnent une efficacité de 100 % dans les autres catégories de Nen, dans la limite de ce qu’il a appris. Chaque seconde passée sous Emperor Time lui coûte une heure de vie, un prix révélé après cet arc.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-364/chapter/12015',
    },
  ],
  'Leorio Paradinight': [
    {
      name: 'Poing à distance',
      description:
        'Leorio frappe une surface pour y transmettre son aura. Un poing d’aura ressort plus loin et frappe sa cible par-dessous. La technique est montrée après l’arc, lors de son altercation avec Ging.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-325/chapter/10506',
    },
  ],
  Melody: [
    {
      name: 'Musique de Nen',
      description:
        'Melody transmet son Nen par le son de sa flûte. Le morceau « Un champ au printemps » apaise les personnes qui l’entendent et leur donne l’impression de se trouver dans une prairie fleurie.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-77/chapter/5034',
    },
  ],
  'Chrollo Lucilfer': [
    {
      name: 'Skill Hunter',
      description:
        'Pour voler un Hatsu, il doit le voir en action, interroger son utilisateur, obtenir ses réponses et lui faire poser sa paume sur l’empreinte du livre en moins d’une heure. L’aperçu montre Indoor Fish dans une pièce close de Yorknew, le livre ouvert en main droite. Son Nen est scellé durant Greed Island.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-99/chapter/5068',
    },
  ],
  'Illumi Zoldyck': [
    {
      name: 'Aiguilles de manipulation',
      description:
        'Needle People prive une victime de son autonomie après l’implantation d’une aiguille chargée d’aura dans son crâne. Elle peut alors exécuter les ordres d’Illumi. La technique est montrée plus tard, pendant l’élection du président.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-328/chapter/10509',
    },
    {
      name: 'Remodelage du visage',
      description:
        'Illumi se pique le visage pour en modifier physiquement les traits. Il garde ainsi le visage de Gittarackur jusqu’à ce qu’il retire les aiguilles.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-35/chapter/4736',
    },
  ],
  'Isaac Netero': [
    {
      name: 'Bodhisattva Guanyin aux cent types',
      description:
        'Netero joint les mains en prière et manifeste un bodhisattva doré à plusieurs bras. La Première main frappe du haut vers le bas. La Quatre-vingt-dix-neuvième enchaîne une rafale de frappes. Ces formes sont montrées après Greed Island.',
      source: 'https://www.ntv.co.jp/hunterhunter/story/126.html',
    },
  ],
  'Neon Nostrade': [
    {
      name: 'Lovely Ghostwriter',
      description:
        'Une créature de Nen dirige la main de Neon et écrit une prédiction en quatrains. La personne qui la consulte inscrit d’abord son nom, sa date de naissance et son groupe sanguin. Neon a perdu l’accès à cette capacité pendant l’arc de Greed Island.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-95/chapter/5064',
    },
  ],
  Pakunoda: [
    {
      name: 'Lecture des souvenirs et Memory Bomb',
      description:
        'Lit les souvenirs qui refont surface quand elle touche et interroge quelqu’un. Avec Memory Bomb, elle matérialise des balles de souvenir et les tire dans la tête des destinataires, qui reçoivent le souvenir sans blessure.',
      source: 'https://www.ntv.co.jp/hunterhunter/story/056.html',
    },
  ],
  'Silva Zoldyck': [
    {
      name: 'Sphères explosives',
      description:
        'Silva concentre une sphère d’aura dans chaque main, puis projette les deux vers sa cible. Elles explosent à l’impact. Nom descriptif.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-99/chapter/5068',
    },
  ],
  Squala: [
    {
      name: 'Manipulation de chiens',
      description:
        'Donne des ordres par le Nen aux chiens qu’il nourrit et dont il s’occupe. Il les poste notamment autour de la résidence des Nostrade. Nom descriptif.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-68/chapter/4871',
    },
  ],
  Uvogin: [
    {
      name: 'Big Bang Impact',
      description:
        'Charge son poing droit de Nen et frappe directement. Le choc de ce coup de Renforcement creuse un cratère quand il frappe le sol face à Worm.',
      source: 'https://www.ntv.co.jp/hunterhunter/story/044.html',
    },
  ],
  'Zeno Zoldyck': [
    {
      name: 'Dragon Head et Dragon Lance',
      description:
        'Zeno donne à son aura la forme d’un dragon. Il guide la tête par les mouvements de ses mains et la projette pour plaquer Chrollo contre un mur à Yorknew.',
      source: 'https://www.viz.com/shonenjump/hunter-x-hunter-chapter-99/chapter/5068',
    },
    {
      name: 'Dragon Dive',
      description:
        'Le dragon d’aura se disperse en une pluie de projectiles qui frappe une large zone. Zeno l’utilise plus tard, pendant l’invasion du palais.',
      source: 'https://www.ntv.co.jp/hunterhunter/story/111.html',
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
