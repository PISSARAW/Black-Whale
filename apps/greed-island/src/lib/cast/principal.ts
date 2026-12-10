import { brigadeProfiles } from './principalBrigade'
import type { CastDetails } from './types'

const wiki = (page: string) => 'https://hunterxhunter.fandom.com/wiki/' + page
const chapter = (number: number) => wiki('Chapter_' + number)

export const principalProfiles: Record<string, CastDetails> = {
  ...brigadeProfiles,
  'Gon Freecss': {
    personality:
      'Curieux, franc et acharné. Un défi personnel prend facilement le dessus sur sa prudence.',
    behavior:
      'Il suit les indices laissés par Ging, accepte l’entraînement de Biscuit et insiste pour terminer le jeu avec Kirua. Il choisit aussi de soigner ses adversaires vaincus.',
    appearance: 'Petite silhouette athlétique, cheveux noirs dressés et tenue de voyage verte.',
    delivery: 'Voix jeune et spontanée, avec des attaques plus franches quand il se décide.',
    silhouette: 'small',
    palette: ['#328955', '#263a32', '#e8975f'],
    reference: wiki('Gon_Freecss'),
    hatsu: [
      {
        name: 'Pierre (Jajanken)',
        description:
          'Il concentre son aura dans le poing avant de porter un coup de Renforcement. Le nom Jajanken est donné après Greed Island.',
        source: chapter(207),
      },
      {
        name: 'Papier et Ciseaux (Jajanken)',
        description:
          'Les déclinaisons de projection d’aura et de lame prennent leur forme de combat après Greed Island.',
        source: wiki('Gon_Freecss'),
      },
    ],
  },
  'Kirua Zoldyck (Killua)': {
    personality:
      'Observateur, ironique et très loyal envers Gon. Il calcule le risque avant de s’engager.',
    behavior:
      'Il examine les règles du jeu, anticipe les pièges et prépare la séparation des Boomers. Chez Razor, il tient la balle malgré ses blessures aux mains.',
    appearance: 'Silhouette légère, coiffure claire en pointes et vêtements souples.',
    delivery: 'Diction détachée et vive, avec un ton plus bas quand il se concentre.',
    silhouette: 'small',
    palette: ['#c5d6e8', '#393256', '#f4e3cf'],
    reference: wiki('Killua_Zoldyck'),
    hatsu: [
      {
        name: 'Paume foudroyante et éclair',
        description:
          'Transmute son aura en électricité pour une décharge au contact ou un éclair. Il emploie son électricité à Greed Island, puis développe Godspeed dans l’arc suivant.',
        source: wiki('Killua_Zoldyck'),
      },
    ],
  },
  'Biscuit Krueger (Bisky)': {
    personality:
      'Coquette, joueuse et extrêmement exigeante dès qu’elle prend des élèves en charge.',
    behavior:
      'Elle pousse Gon et Kirua à améliorer leur technique avec des exercices précis. Elle vise la gemme Planète bleue et affronte Bara pour protéger le plan du groupe.',
    appearance:
      'Apparence habituelle de jeune fille aux cheveux blonds coiffés, avec une forme adulte beaucoup plus musclée.',
    delivery: 'Registre enjoué en conversation, consignes courtes et fermes pendant les exercices.',
    silhouette: 'small',
    palette: ['#b9566b', '#a43147', '#f0d998'],
    reference: wiki('Biscuit_Krueger'),
    hatsu: [
      {
        name: 'Magical Esthetician · Cookie',
        description:
          'Invoque une masseuse de Nen dont les soins accélèrent la récupération. Le pouvoir et sa forme musclée sont deux aspects distincts.',
        source: wiki('Biscuit_Krueger'),
      },
    ],
  },
  Goreinu: {
    personality: 'Pragmatique, inventif et soucieux de la parole donnée.',
    behavior:
      'Il rejoint les équipes de Gon et de Tsezguerra selon leurs objectifs, contribue au match contre Razor, puis reverse une part égale du dédommagement aux trois jeunes alliés.',
    appearance: 'Carrure solide, visage carré et tenue pratique.',
    delivery: 'Voix posée et concrète, qui accélère quand une occasion tactique se présente.',
    silhouette: 'broad',
    palette: ['#777660', '#3b443b', '#af8b6e'],
    reference: wiki('Goreinu'),
    hatsu: [
      {
        name: 'Goreinu blanc',
        description: 'Un gorille de Nen échange sa position avec Goreinu.',
        source: chapter(162),
      },
      {
        name: 'Goreinu noir',
        description: 'Un second gorille échange sa place avec une cible choisie par Goreinu.',
        source: wiki('Goreinu'),
      },
    ],
  },
  'Hisoka Morow': {
    personality:
      'Théâtral, manipulateur et attiré par les adversaires qui promettent un combat rare.',
    behavior:
      'Il s’inscrit sous le nom de Chrollo pour attirer la Brigade vers l’exorciste. Il aide aussi l’équipe de Gon à battre Razor et adapte ses pouvoirs au jeu de balle.',
    appearance: 'Silhouette longiligne, coiffure haute et motifs de cartes à jouer.',
    delivery: 'Voix feutrée, pauses calculées et amusement audible face au danger.',
    silhouette: 'lean',
    palette: ['#ce4775', '#56365a', '#f0c3b4'],
    reference: wiki('Hisoka_Morow'),
    hatsu: [
      {
        name: 'Bungee Gum',
        description:
          'Son aura élastique et adhésive permet d’attraper, d’attirer et de renvoyer la balle.',
        source: chapter(168),
      },
      {
        name: 'Texture Surprise',
        description:
          'Change l’aspect visible d’une surface plane. Sa texture au toucher reste la même.',
        source: wiki('Hisoka_Morow'),
      },
    ],
  },
  'Genthru (Boomer)': {
    personality:
      'Calculateur et méthodique, capable de conserver une apparence cordiale jusqu’au moment de faire pression.',
    behavior:
      'Il infiltre l’alliance de Nickes, transforme sa confiance en moyen de chantage, puis cherche à prendre les cartes de Gon en isolant son groupe.',
    appearance: 'Grande silhouette sèche, lunettes et cheveux clairs.',
    delivery: 'Voix calme et précise, puis dure dès qu’il impose un ultimatum.',
    silhouette: 'lean',
    palette: ['#5b635b', '#333336', '#d2bd85'],
    reference: wiki('Genthru'),
    hatsu: [
      {
        name: 'Countdown',
        description:
          'Marque des cibles au contact. L’explication de la technique déclenche le compte à rebours. La victime peut désamorcer sa marque en touchant Genthru et en prononçant la formule requise.',
        source: chapter(143),
      },
      {
        name: 'Little Flower',
        description:
          'Déclenche une explosion dans sa prise. Genthru réserve une partie de son aura à protéger sa propre main.',
        source: chapter(179),
      },
      {
        name: 'Release (avec Bara et Sub)',
        description:
          'Le trio peut interrompre les comptes à rebours en déclenchant simultanément les marques de Countdown.',
        source: chapter(144),
      },
    ],
  },
  Bara: {
    personality: 'Sûr de sa force et solidaire du trio.',
    behavior:
      'Il participe à l’activation commune des bombes, puis poursuit Biscuit et sous-estime sa force réelle.',
    appearance: 'Carrure large et marque frontale visible.',
    delivery: 'Voix grave et directe, avec des phrases économes.',
    silhouette: 'broad',
    palette: ['#6c4a4b', '#403338', '#b38472'],
    reference: wiki('Bara'),
    hatsu: [
      {
        name: 'Release (technique collective)',
        description:
          'Participe avec Genthru et Sub au déclenchement simultané des marques de Countdown.',
        source: chapter(144),
      },
    ],
  },
  Sub: {
    personality: 'Discipliné dans le trio et assez sûr de lui au corps à corps.',
    behavior:
      'Il reste auprès de Genthru et Bara jusqu’au combat où Kirua l’isole. Après la défaite, il détourne les soins vers ses coéquipiers plus gravement blessés.',
    appearance: 'Silhouette athlétique et marque distinctive sur le front.',
    delivery: 'Ton sec, débit rapide pendant un affrontement.',
    palette: ['#5b6779', '#354148', '#b99577'],
    reference: wiki('Sub'),
    hatsu: [
      {
        name: 'Release (technique collective)',
        description:
          'Participe avec Genthru et Bara au déclenchement simultané des marques de Countdown.',
        source: chapter(144),
      },
    ],
  },
  'Tsezguerra (Tsezugera)': {
    personality: 'Prudent, professionnel et porté sur le calcul des rapports de force.',
    behavior:
      'Il sélectionne les candidats de Battera, négocie avec Gon, puis mise sur les déplacements et les cartes pour tenir les Boomers à distance.',
    appearance: 'Posture droite, cheveux courts et tenue sombre de Hunter.',
    delivery: 'Grave et mesuré, avec des consignes nettes pour son équipe.',
    palette: ['#4c575c', '#34343d', '#a28368'],
    reference: wiki('Tsezguerra'),
  },
  Barry: {
    personality: 'Endurant, efficace et à l’aise dans un rôle de soutien.',
    behavior:
      'Il remporte son combat contre le boxeur de Soufrabi et reste ensuite au bord du terrain pour assister son équipe.',
    appearance: 'Silhouette de combattant mobile, avec une posture de boxeur rapprochée.',
    delivery: 'Voix brève et ferme, avec peu d’effets.',
    palette: ['#795e49', '#484b52', '#d2a479'],
    reference: chapter(160),
  },
  Kess: {
    personality: 'Discret et méthodique dans les opérations de son équipe.',
    behavior:
      'Il participe au défi de Soufrabi et applique le plan de Tsezguerra durant la poursuite des Boomers.',
    appearance: 'Silhouette de Hunter de terrain en vêtements sobres.',
    delivery: 'Diction claire et peu appuyée, adaptée aux échanges tactiques.',
    palette: ['#586957', '#313c36', '#b48f74'],
    reference: wiki('Kess'),
    hatsu: [
      {
        name: 'Silent Worker',
        description:
          'Un radar de Nen indique la position approximative de ses cibles à grande distance. Kess l’utilise pour suivre les Boomers.',
        source: chapter(172),
      },
    ],
  },
  Rodriot: {
    personality: 'Coopératif et porté sur l’exécution du plan collectif.',
    behavior:
      'Il choisit le bowling à Soufrabi et participe à la manœuvre de diversion contre les Boomers.',
    appearance:
      'Carrure ronde, peau foncée et tenue de terrain militaire. Dans le manga, un bandana cache sa coupe courte jusqu’au match de Soufrabi.',
    delivery: 'Voix régulière et signalements formulés en phrases courtes.',
    palette: ['#6d624e', '#43393e', '#ceaa86'],
    reference: wiki('Rodriot'),
  },
  Abengane: {
    personality: 'Observateur, réservé et capable de garder son sang-froid sous pression.',
    behavior:
      'Il mémorise les conditions de Countdown, prévient Gon et Biscuit, puis se libère seul de la bombe. Il évalue l’offre de la Brigade avec prudence.',
    appearance: 'Svelte, peau foncée et tenue de Hunter à col haut.',
    delivery: 'Voix calme et égale, avec des explications posées.',
    silhouette: 'lean',
    palette: ['#7b5544', '#364a45', '#d28a55'],
    reference: wiki('Abengane'),
    hatsu: [
      {
        name: 'Exorcisme de Nen',
        description:
          'Son rituel fait naître une créature qui absorbe une malédiction. Elle reste liée à lui tant que les conditions de levée restent en vigueur.',
        source: chapter(147),
      },
    ],
  },
  Binolt: {
    personality:
      'Prédateur solitaire au départ. Il reconnaît finalement qu’il a perdu face à la progression des deux garçons.',
    behavior:
      'Biscuit le transforme en adversaire d’entraînement. Après sa défaite, il annonce qu’il ira se livrer.',
    appearance: 'Silhouette maigre et voûtée, cheveux sombres et grands ciseaux.',
    delivery: 'Timbre rauque et méfiant, qui s’apaise après la défaite.',
    silhouette: 'lean',
    palette: ['#574a48', '#2e2f37', '#a39c79'],
    reference: wiki('Binolt'),
    hatsu: [
      {
        name: 'Scissor Hands',
        description:
          'En coupant puis en ingérant des cheveux, il déduit des informations physiques sur leur propriétaire.',
        source: chapter(137),
      },
    ],
  },
  Nickes: {
    personality: 'Organisateur confiant dans la force du nombre et la coopération.',
    behavior:
      'Il recrute pour centraliser les cartes et cherche à répondre au chantage de Genthru en gardant son groupe uni.',
    appearance: 'Silhouette de meneur adulte et posture tournée vers le groupe.',
    delivery: 'Voix persuasive et régulière, conçue pour s’adresser à plusieurs personnes.',
    palette: ['#57654a', '#383b35', '#cd9f77'],
    reference: wiki('Nickes'),
  },
  Asta: {
    personality: 'Avisée, expressive et prompte à relever une information exploitable.',
    behavior:
      'Elle explique des astuces pour inspecter les cartes. Après le premier affrontement à Soufrabi, elle recommande de dissoudre l’alliance.',
    appearance: 'Silhouette mobile, posture tournée vers les interlocuteurs.',
    delivery: 'Voix énergique et interrogative, avec une emphase sur les déductions.',
    palette: ['#8c4f54', '#503d46', '#d8a171'],
    reference: wiki('Asta'),
  },
  Kazsule: {
    personality: 'Stratège et négociateur, disposé à rapprocher des équipes concurrentes.',
    behavior:
      'Il recrute des joueurs pour empêcher les Boomers de finir la partie et propose de prendre le contrôle d’une carte indispensable.',
    appearance: 'Posture de chef d’équipe, inclinée vers l’échange plutôt que le duel.',
    delivery: 'Voix articulée et persuasive, sans hausser le ton inutilement.',
    palette: ['#5c6872', '#333e45', '#c4a182'],
    reference: wiki('Kazsule'),
  },
  Puhat: {
    personality: 'Lucide et volontaire, y compris face à une menace directe.',
    behavior:
      'Il rejoint Nickes puis essaie de négocier avec les Boomers pour obtenir le temps de faire soigner Jispa.',
    appearance: 'Silhouette massive, cheveux clairs dans l’anime de 2011 et posture assurée.',
    delivery: 'Voix grave, calme en négociation et légèrement piquante.',
    silhouette: 'broad',
    palette: ['#89725a', '#483d36', '#b98f73'],
    reference: chapter(143),
  },
  Montreux: {
    personality: 'Combatif, compétitif et trop sûr de sa supériorité au début de l’épreuve.',
    behavior:
      'Il accepte le défi de boxe de Soufrabi et cherche à imposer la distance avec son Nen.',
    appearance: 'Silhouette de boxeur, mains hautes et posture d’attaque.',
    delivery: 'Voix sûre et vive, avec des départs de phrase abrupts.',
    palette: ['#625576', '#343241', '#cba17d'],
    reference: wiki('Montreux'),
    hatsu: [
      {
        name: 'Poing projeté (nom inconnu)',
        description:
          'Projette l’aura de ses coups à distance pendant son épreuve contre le boxeur pirate.',
        source: wiki('Montreux'),
      },
    ],
  },
  Battera: {
    personality: 'Déterminé en affaires et profondément attaché à la personne qu’il espère sauver.',
    behavior:
      'Il rachète les copies de Greed Island et engage des Hunters pour obtenir une carte de soin. Il met fin au contrat après la mort de sa compagne.',
    appearance: 'Homme âgé en tenue formelle, au maintien réservé.',
    delivery:
      'Voix basse et professionnelle, traversée par des silences quand il parle de sa compagne.',
    palette: ['#555668', '#30313e', '#c4a68d'],
    reference: chapter(174),
  },
  'Ging Freecss': {
    personality:
      'Inventif, indépendant et féru de défis dont il laisse les autres découvrir les règles.',
    behavior:
      'Il conçoit Greed Island avec ses amis, enregistre un message pour Gon et demande à Razor de jouer sérieusement contre lui.',
    appearance: 'Allure de voyageur, cheveux en bataille et vêtements pratiques.',
    delivery: 'Voix tranquille et malicieuse, comme dans un message enregistré.',
    palette: ['#72704c', '#4b4434', '#bb9574'],
    reference: wiki('Ging_Freecss'),
  },
  Razor: {
    personality: 'Strict avec les règles, compétitif et fidèle à sa promesse faite à Ging.',
    behavior:
      'Il fait respecter les accès à l’île et joue le rôle du capitaine à Soufrabi. Face à Gon, il lance à pleine puissance puis reconnaît la victoire de l’autre équipe.',
    appearance: 'Très grand et massif, posture de volleyeur et tenue sportive.',
    delivery: 'Voix ample et chaleureuse dans l’accueil, ferme pour arbitrer.',
    silhouette: 'broad',
    palette: ['#6d3f72', '#343d67', '#ce9b78'],
    reference: wiki('Razor'),
    hatsu: [
      {
        name: 'Les 14 diables',
        description:
          'Émet des joueurs de Nen capables de participer au match et de fusionner pour accroître leur force.',
        source: chapter(161),
      },
      {
        name: 'Ballon d’aura (nom inconnu)',
        description:
          'Projette une masse d’aura et imprime une force considérable à la balle pendant le match.',
        source: wiki('Razor'),
      },
    ],
  },
  Eta: {
    personality: 'Courtoise et attentive à la clarté des consignes.',
    behavior:
      'Elle accueille les nouveaux joueurs sur le seuil du jeu et expose les commandes, les cartes et la condition de victoire.',
    appearance: 'Silhouette fine, cheveux clairs et tenue de maître du jeu.',
    delivery: 'Voix accueillante et régulière, avec des pauses entre les consignes.',
    silhouette: 'lean',
    palette: ['#9e7d59', '#615773', '#e6cb99'],
    reference: wiki('Eta'),
  },
  Elena: {
    personality:
      'Posée, attentive aux visiteurs et soucieuse d’exécuter les instructions convenues.',
    behavior:
      'Elle gère le passage hors du jeu et applique le trajet préparé par Ging après la victoire de Gon.',
    appearance: 'Silhouette proche de celle d’Eta, au maintien plus posé dans la mise en scène.',
    delivery: 'Voix douce et distincte, qui se prête aux indications de voyage.',
    silhouette: 'lean',
    palette: ['#687a9e', '#4f5773', '#e7ca9b'],
    reference: wiki('Elena'),
  },
  Dwun: {
    personality: 'Excentrique, moqueur et familier avec ses collègues.',
    behavior:
      'Il reçoit Gon à Limeiro après le quiz, explique les récompenses et raconte les circonstances du nom de Greed Island.',
    appearance: 'Tenue décontractée, posture libre et expression moqueuse.',
    delivery: 'Débit conversationnel, réactions souriantes et un peu traînantes.',
    palette: ['#6d7354', '#574536', '#c2a58a'],
    reference: chapter(184),
  },
  List: {
    personality:
      'Accueillant, calme et enclin à expliquer les détails que Dwun traite plus légèrement.',
    behavior: 'Il reçoit Gon après le quiz et l’accompagne jusqu’à la remise des récompenses.',
    appearance: 'Silhouette fine et posture d’hôte à l’entrée du château.',
    delivery: 'Voix précise et avenante, avec un rythme posé.',
    silhouette: 'lean',
    palette: ['#708390', '#434c59', '#c2ab90'],
    reference: chapter(183),
  },
  Bopobo: {
    personality: 'Provocateur, brutal et vite révolté quand il perd sa position.',
    behavior:
      'Il défie les visiteurs à la taverne de Soufrabi. En tentant de soulever les pirates, il enfreint un interdit du jeu et Razor le tue.',
    appearance: 'Carrure lourde et posture large de lutteur.',
    delivery: 'Voix tonitruante, qui se fait rapide dans la colère.',
    silhouette: 'broad',
    palette: ['#7c5541', '#4a3e45', '#c97859'],
    reference: wiki('Bopobo'),
  },
  'Pirate boxeur': {
    personality: 'Patient dans le ring, où il attend une ouverture pour surprendre son adversaire.',
    behavior:
      'Il attire Montreux dans l’échange avant de l’assommer, puis doit affronter Barry, qui réduit la distance.',
    appearance: 'Athlète aux mains relevées, avec l’équipement du ring.',
    delivery: 'Voix basse et sobre, ponctuée de souffles de combat.',
    palette: ['#7f5244', '#454c55', '#bc9275'],
    reference: wiki('Pirate_boxer'),
    hatsu: [
      {
        name: 'Poing téléporté (nom inconnu)',
        description:
          'Fait surgir son poing à un autre endroit du ring. Les inscriptions du ring renforcent sa technique.',
        source: chapter(160),
      },
    ],
  },
  'Pirate footballeur': {
    personality: 'Compétitif et attentif aux ouvertures que laissent les règles de son épreuve.',
    behavior:
      'Il explique le concours de jonglage à Biscuit et cherche à lui faire perdre la maîtrise du ballon.',
    appearance: 'Silhouette légère, en appui sur la pointe des pieds.',
    delivery: 'Ton sportif et enjoué au départ, plus bref quand le jeu commence.',
    silhouette: 'lean',
    palette: ['#617654', '#3b4d45', '#c4a078'],
    reference: wiki('Pirate_footballer'),
  },
  'Kaito (Kite), après la sortie du jeu': {
    personality: 'Réservé, vigilant et observateur de la faune.',
    behavior:
      'Gon et Kirua le retrouvent après avoir quitté Greed Island. Kaito révèle ensuite avoir lui aussi déjà visité le jeu.',
    appearance: 'Grande silhouette mince, longs cheveux clairs et casquette.',
    delivery: 'Voix calme et concentrée, sans empressement.',
    silhouette: 'lean',
    palette: ['#717a9d', '#4b546f', '#d6c6b0'],
    reference: chapter(185),
    hatsu: [
      {
        name: 'Crazy Slots',
        description:
          'Le tirage aléatoire impose une arme de Nen jusqu’à son utilisation. La technique est montrée après la sortie du jeu.',
        source: chapter(194),
      },
    ],
  },
}
