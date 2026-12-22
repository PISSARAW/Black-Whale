import type { Theory } from './registry'
import type { SourceArgument } from './sourceArguments'

type Point = Pick<SourceArgument, 'stance' | 'premise' | 'reasoning' | 'hypothesisId'> & {
  startSeconds: number
}

// Each entry belongs to the first revision only. Keep the video ID explicit:
// changing a source must never silently reattribute an existing paraphrase.
const passages: Record<string, { video: string; points: Point[] }> = {
  'beyond-no-royal-child': {
    video: '1pEg1dy9aAA',
    points: [
      {
        startSeconds: 112,
        hypothesisId: 'fourth-prince',
        stance: 'support',
        premise: {
          fr: 'Les parallèles entre Tserriednich et Netero paraissent presque trop explicites.',
          en: 'The parallels between Tserriednich and Netero seem almost too obvious.',
        },
        reasoning: {
          fr: 'RVANIME y voit une fausse piste, comme d’autres attentes déjouées par Togashi.',
          en: 'RVANIME reads them as potential misdirection given Togashi’s past reversals.',
        },
      },
      {
        startSeconds: 197,
        hypothesisId: 'fourth-prince',
        stance: 'support',
        premise: {
          fr: 'La première identification de Hisoka semblait déjà confirmée avant la révélation de Bonolenov.',
          en: 'Hisoka’s initial identification seemed confirmed before the Bonolenov reveal.',
        },
        reasoning: {
          fr: 'RVANIME y voit un précédent pour une filiation trop vite tenue pour acquise.',
          en: 'RVANIME sees a precedent for premature certainty about parentage.',
        },
      },
      {
        startSeconds: 416,
        hypothesisId: 'all-princes',
        stance: 'support',
        premise: {
          fr: 'Les princes adultes seraient difficiles à diriger et le dernier né arrive très tard.',
          en: 'Adult princes would be hard to control and the youngest arrived very late.',
        },
        reasoning: {
          fr: 'Miser sur le benjamin exposerait un plan préparé depuis des décennies à un risque de dernière minute.',
          en: 'Betting on the youngest would put decades of planning at last-minute risk.',
        },
      },
      {
        startSeconds: 521,
        hypothesisId: 'all-princes',
        stance: 'support',
        premise: {
          fr: 'La disparition des espions prive aussi Kurapika de gardes et de renseignements.',
          en: 'Losing the spies also costs Kurapika guards and information.',
        },
        reasoning: {
          fr: 'RVANIME juge les bénéfices trop ambigus pour y voir une protection organisée de Woble.',
          en: 'RVANIME finds the benefits too ambiguous to infer organized protection of Woble.',
        },
      },
      {
        startSeconds: 648,
        hypothesisId: 'all-princes',
        stance: 'alternative',
        premise: {
          fr: 'La bienveillance de Luzurus contraste avec la ruse de sa bête.',
          en: 'Luzurus’s kindness contrasts with his beast’s cunning.',
        },
        reasoning: {
          fr: 'RVANIME garde ouverte la possibilité d’un autre héritier caché derrière une façade.',
          en: 'RVANIME leaves room for another heir concealing his intentions.',
        },
      },
      {
        startSeconds: 684,
        hypothesisId: 'all-princes',
        stance: 'support',
        premise: {
          fr: 'Longhi prévoit expressément que sa supposition puisse être fausse.',
          en: 'Longhi explicitly allows for her prediction to fail.',
        },
        reasoning: {
          fr: 'La formulation laisserait ouverte une succession sans enfant de Beyond.',
          en: 'Her wording leaves room for a contest without a child of Beyond.',
        },
      },
      {
        startSeconds: 735,
        hypothesisId: 'all-princes',
        stance: 'support',
        premise: {
          fr: 'Les expéditions pourraient continuer sans contrôler le trône.',
          en: 'Expeditions could continue without control of the throne.',
        },
        reasoning: {
          fr: 'Les trésors royaux offriraient à Beyond un autre intérêt pour la succession.',
          en: 'Royal treasures could give Beyond a different stake in the contest.',
        },
      },
    ],
  },
  'bw-011': {
    video: 'EgMZU0IjzDA',
    points: [
      {
        startSeconds: 206,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'L’annonce publique suit de très près la mort d’Isaac.',
          en: 'The public announcement follows Isaac’s death almost immediately.',
        },
        reasoning: {
          fr: 'Cette rapidité suggère une opération préparée avant la levée de l’interdiction.',
          en: 'The speed suggests preparations before the ban expired.',
        },
      },
      {
        startSeconds: 247,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les puissances qui surveillent Beyond ont intérêt à encadrer le voyage.',
          en: 'The powers watching Beyond need to oversee the voyage.',
        },
        reasoning: {
          fr: 'La détention lui procurerait transport et protection aux frais de ses adversaires.',
          en: 'Custody would secure travel and protection at his opponents’ expense.',
        },
      },
      {
        startSeconds: 275,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le délai estimé pour lever les malédictions dépasse la traversée.',
          en: 'Estimated curse removal takes longer than the crossing.',
        },
        reasoning: {
          fr: 'Le dispositif pourrait continuer à agir malgré sa détention.',
          en: 'The mechanism could operate throughout his detention.',
        },
      },
      {
        startSeconds: 307,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le détenu accumule plus de mille recours et débat de la Constitution avec le magistrat.',
          en: 'The prisoner files over a thousand suits and debates constitutional law with the magistrate.',
        },
        reasoning: {
          fr: 'La détention lui laisse un moyen de contester les règles de la succession.',
          en: 'Custody still leaves him a way to challenge succession rules.',
        },
      },
    ],
  },
  'bw-014': {
    video: '4LnehMQ3-lk',
    points: [
      {
        startSeconds: 316,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Oito décrit une enfance pauvre et parle de sa fratrie.',
          en: 'Oito describes poverty and mentions her siblings.',
        },
        reasoning: {
          fr: 'L’auteur se demande si cette origine aurait facilité la dissimulation de ses parents.',
          en: 'The author asks if that background made her parentage easier to conceal.',
        },
      },
      {
        startSeconds: 360,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La chaîne rapproche ses traits de ceux de Beyond et relève le silence sur ses parents.',
          en: 'The channel notes similar features and a lack of detail on Oito’s parents.',
        },
        reasoning: {
          fr: 'Elle envisage qu’Oito soit elle-même sa fille sans le savoir.',
          en: 'It considers Oito herself an unwitting daughter.',
        },
      },
      {
        startSeconds: 415,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Des membres de l’expédition protègent précisément Woble.',
          en: 'Expedition members specifically guard Woble.',
        },
        reasoning: {
          fr: 'La chaîne demande pourquoi ce groupe serait concentré auprès de ce bébé sans intérêt personnel de Beyond.',
          en: 'The channel questions why they would cluster around this baby without a personal stake for Beyond.',
        },
      },
      {
        startSeconds: 918,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Benjamin veut transmettre le pouvoir à son enfant et un bébé est associé à Unma.',
          en: 'Benjamin wants his child to inherit and a baby is associated with Unma.',
        },
        reasoning: {
          fr: 'La chaîne envisage un échange qui aurait placé cet enfant auprès de Kurapika.',
          en: 'The channel proposes a swap placing that child with Kurapika.',
        },
      },
    ],
  },
  'bw-018': {
    video: 'eKEcQqbj0m0',
    points: [
      {
        startSeconds: 254,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les yeux ont une valeur marchande que la tête entière n’a pas forcément.',
          en: 'The eyes have a market value the entire head need not share.',
        },
        reasoning: {
          fr: 'La conservation de la tête suggère une demande particulière au-delà de la revente.',
          en: 'Preserving the head suggests a special request beyond resale.',
        },
      },
      {
        startSeconds: 421,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le visage dans la gueule de la bête rappelle la tête exposée.',
          en: 'The face inside the beast resembles the displayed head.',
        },
        reasoning: {
          fr: 'Si les deux représentent Pairo, le lien personnel du prince pourrait précéder la collection.',
          en: 'If both depict Pairo, the prince’s personal interest might predate the collection.',
        },
      },
    ],
  },
  'bw-024': {
    video: '44LGFVR1aXA',
    points: [
      {
        startSeconds: 122,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Métamorphose permet à Bonolenov de se transformer.',
          en: 'Bonolenov can transform through Metamorphosen.',
        },
        reasoning: {
          fr: 'La vidéo envisage que Chrollo emprunte ce pouvoir pour reproduire même la voix.',
          en: 'The video considers Chrollo borrowing the ability to mimic even the voice.',
        },
      },
      {
        startSeconds: 251,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le faux Hisoka évite une réponse directe sur son identité.',
          en: 'The apparent Hisoka avoids a direct answer about his identity.',
        },
        reasoning: {
          fr: 'Une restriction liée au marque-page pourrait lui interdire de mentir.',
          en: 'A bookmark condition might keep him from lying.',
        },
      },
      {
        startSeconds: 330,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les mains restent dans les poches et le motif du vêtement évoque Chrollo.',
          en: 'Hands stay in pockets and the outfit evokes Chrollo.',
        },
        reasoning: {
          fr: 'Cacher les paumes permettrait de dissimuler les marques de Convert Hands.',
          en: 'Concealed palms could hide Convert Hands markings.',
        },
      },
      {
        startSeconds: 371,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le geste pour prendre la carte de Hinrigh s’interrompt en gros plan.',
          en: 'A close-up shows a hesitation while taking Hinrigh’s card.',
        },
        reasoning: {
          fr: 'L’auteur y voit un réflexe pour éviter de montrer la paume.',
          en: 'The author reads this as avoiding exposure of the palm.',
        },
      },
      {
        startSeconds: 422,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le cinéma insiste sur le huit et évoque The Thing.',
          en: 'The cinema emphasizes eight and references The Thing.',
        },
        reasoning: {
          fr: 'La vidéo interprète ces motifs comme des indices d’imitation et de lien avec la Brigade.',
          en: 'The video reads these as cues to impersonation and the Troupe.',
        },
      },
      {
        startSeconds: 549,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le calme et le regard détourné contrastent avec Hisoka après le duel.',
          en: 'The quiet demeanor and averted gaze contrast with Hisoka after the duel.',
        },
        reasoning: {
          fr: 'L’auteur rapproche cette gestuelle de précédentes conversations de Chrollo.',
          en: 'The author compares this to Chrollo’s earlier conversations.',
        },
      },
      {
        startSeconds: 589,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'L’auteur relève un seul signe de carte dans dix-huit bulles.',
          en: 'The author counts only one card symbol across eighteen speech balloons.',
        },
        reasoning: {
          fr: 'La rareté de cette ponctuation habituelle de Hisoka nourrit le doute sur son identité.',
          en: 'The rarity of Hisoka’s characteristic punctuation casts doubt on his identity.',
        },
      },
      {
        startSeconds: 627,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'L’homme demande la permission de poser une question.',
          en: 'The man asks permission to pose a question.',
        },
        reasoning: {
          fr: 'Chrollo utilise une formule comparable avec Neon et Zeno.',
          en: 'Chrollo uses similar wording with Neon and Zeno.',
        },
      },
      {
        startSeconds: 654,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La question posée à Hinrigh sur le vainqueur rappelle celle de Chrollo à Zeno.',
          en: 'The question to Hinrigh about the winner recalls Chrollo asking Zeno.',
        },
        reasoning: {
          fr: 'La formulation comparative prolonge le rapprochement des manières de parler.',
          en: 'The comparison adds to the suggested speech similarities.',
        },
      },
      {
        startSeconds: 701,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Chrollo cherchait comment monter et Hinrigh fournit une carte VIP à Hisoka.',
          en: 'Chrollo sought access and Hinrigh gives Hisoka a VIP pass.',
        },
        reasoning: {
          fr: 'L’identité empruntée aurait un bénéfice pratique pour atteindre le premier étage.',
          en: 'The borrowed identity would offer practical access to Tier One.',
        },
      },
      {
        startSeconds: 756,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'La capacité de Lynch aurait pu confirmer l’identité de Hisoka.',
          en: 'Lynch’s ability could have confirmed Hisoka’s identity.',
        },
        reasoning: {
          fr: 'La vidéo répond que le coup reçu a pu interrompre la vérification.',
          en: 'The video counters that the knockout may have interrupted verification.',
        },
      },
    ],
  },
  'bw-027': {
    video: '8Ft4MozaA3g',
    points: [
      {
        startSeconds: 340,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Le réseau criminel devait faire ressortir la vidéo de Sarasa et ses auteurs.',
          en: 'The criminal network was meant to surface Sarasa’s tape and its makers.',
        },
        reasoning: {
          fr: 'La construction de l’Araignée avait un objectif concret qui pouvait un jour être atteint.',
          en: 'Building the Spider served a concrete goal that could eventually be fulfilled.',
        },
      },
      {
        startSeconds: 455,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'La Brigade est née de rôles joués entre amis.',
          en: 'The Troupe began with friends playing roles.',
        },
        reasoning: {
          fr: 'L’identité criminelle pourrait être un rôle qui finit par emprisonner ses membres.',
          en: 'The criminal identity could become a role that traps its members.',
        },
      },
      {
        startSeconds: 616,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'L’organisation prévoit explicitement de continuer sans sa tête.',
          en: 'The organization explicitly plans to continue without its head.',
        },
        reasoning: {
          fr: 'Canal MangaQ voit dans cette règle une façon de perpétuer la réponse de Chrollo au deuil au-delà de sa vie.',
          en: 'Canal MangaQ sees the rule as a way to perpetuate Chrollo’s response to grief beyond his lifetime.',
        },
      },
      {
        startSeconds: 705,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Le but initial semble atteint et certains membres se lassent.',
          en: 'The original goal appears met and some members are weary.',
        },
        reasoning: {
          fr: 'L’obstination de Chrollo expose le groupe à poursuivre une mission devenue inutile.',
          en: 'Chrollo’s persistence risks extending an obsolete mission.',
        },
      },
      {
        startSeconds: 738,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Les pertes récentes réactivent le deuil de Sarasa.',
          en: 'Recent losses reopen grief over Sarasa.',
        },
        reasoning: {
          fr: 'La chaîne voit dans ce cycle de vengeance une cause de la dégradation de Chrollo.',
          en: 'The channel sees this revenge cycle driving Chrollo’s decline.',
        },
      },
    ],
  },
  'bw-030': {
    video: '1mYOzvktGiI',
    points: [
      {
        startSeconds: 390,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Borksen marque une carte pour récupérer la sortie X.',
          en: 'Borksen marks a card to regain the X exit.',
        },
        reasoning: {
          fr: 'La sanction de la triche transforme sa tentative d’évasion en perte de contrôle.',
          en: 'The cheating penalty turns an escape attempt into loss of control.',
        },
      },
      {
        startSeconds: 565,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Le jeu permettrait de gagner des points en tuant des alliés.',
          en: 'The game would allow points for killing allies.',
        },
        reasoning: {
          fr: 'Même une révolte contre Morena pourrait alimenter la violence qu’elle recherche.',
          en: 'Even resistance could feed the violence Morena wants.',
        },
      },
      {
        startSeconds: 599,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Morena peut suivre les points et la position de Borksen.',
          en: 'Morena can track Borksen’s location and points.',
        },
        reasoning: {
          fr: 'La liberté de mouvement ne lui permettrait pas de rester neutre.',
          en: 'Freedom of movement would not let her remain neutral.',
        },
      },
      {
        startSeconds: 649,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'La conclusion envisage aussi bien le salut que la perte de l’empire.',
          en: 'The conclusion allows for either saving or dooming the empire.',
        },
        reasoning: {
          fr: 'La vidéo laisse une alternative à la destruction et ne démontre pas un naufrage littéral.',
          en: 'Destruction is only one branch and literal sinking remains unproven.',
        },
      },
    ],
  },
  'bw-085': {
    video: 'H6gFmmJGBeA',
    points: [
      {
        startSeconds: 237,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Nasubi cherche des sacrifices tandis que les Zodiaques visent une escale de substitution.',
          en: 'Nasubi seeks sacrifices while the Zodiacs aim for a substitute destination.',
        },
        reasoning: {
          fr: 'Le voyage peut résoudre leurs intrigues sans montrer une exploration complète.',
          en: 'Their arcs can resolve without a full expedition.',
        },
      },
      {
        startSeconds: 451,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Dans Dragon Ball, la menace de Buu détourne les héros du tournoi.',
          en: 'Buu’s threat diverts Dragon Ball’s heroes from the tournament.',
        },
        reasoning: {
          fr: 'Le départ annoncé pourrait de même céder sa place à une autre intrigue.',
          en: 'The promised expedition might likewise give way to a different plot.',
        },
      },
      {
        startSeconds: 601,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Plusieurs princes sont morts alors que la traversée est encore en cours.',
          en: 'Several princes have already died mid-voyage.',
        },
        reasoning: {
          fr: 'Le rythme laisserait le temps de conclure des conflits majeurs à bord.',
          en: 'The pace could allow major conflicts to conclude aboard.',
        },
      },
      {
        startSeconds: 701,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les calamités sont présentées comme des conséquences de voyages antérieurs.',
          en: 'The calamities are presented as consequences of earlier voyages.',
        },
        reasoning: {
          fr: 'Nrick21 conteste la nécessité de consacrer un affrontement à chacune.',
          en: 'Nrick21 disputes the need for a battle against each one.',
        },
      },
    ],
  },
  'bw-086': {
    video: 'y2mQ7R68Tow',
    points: [
      {
        startSeconds: 120,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Une photo des Zoldyck jouxte une case de Feitan.',
          en: 'A Zoldyck photograph appears beside a panel of Feitan.',
        },
        reasoning: {
          fr: 'Le rapprochement visuel incite à les relier.',
          en: 'The juxtaposition invites a family connection.',
        },
      },
      {
        startSeconds: 195,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Les griffes comparées à celles de Killua viennent de l’adaptation de 2011.',
          en: 'The claws compared with Killua’s come from the 2011 adaptation.',
        },
        reasoning: {
          fr: 'Cette ressemblance ne constitue pas un indice du manga.',
          en: 'The similarity cannot count as manga evidence.',
        },
      },
      {
        startSeconds: 315,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Feitan est brun et pratique la Transformation.',
          en: 'Feitan is a dark-haired Transmuter.',
        },
        reasoning: {
          fr: 'Il déroge au motif familial proposé entre couleur des cheveux et type de Nen.',
          en: 'He breaks the proposed family pattern linking hair color to Nen type.',
        },
      },
      {
        startSeconds: 358,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Les prénoms des enfants se suivent par leurs syllabes.',
          en: 'The children’s names form a syllable chain.',
        },
        reasoning: {
          fr: 'Insérer Feitan dans cette chaîne imposerait des hypothèses supplémentaires.',
          en: 'Fitting Feitan into it requires extra assumptions.',
        },
      },
      {
        startSeconds: 448,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'L’âge avancé pour Feitan repose sur des indications de production incertaines.',
          en: 'Feitan’s proposed age rests on uncertain production guidance.',
        },
        reasoning: {
          fr: 'Les calculs sur sa place dans la fratrie dépendent donc d’une donnée fragile.',
          en: 'Calculations of his birth order depend on weak evidence.',
        },
      },
    ],
  },
  'bw-087': {
    video: 'CXeJp3yCYxE',
    points: [
      {
        startSeconds: 399,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Les trésors engagent des générations de Nen et de règles accumulées.',
          en: 'The treasures carry generations of Nen and rules.',
        },
        reasoning: {
          fr: 'Leur vol pourrait faire peser sur le chef un risque qui remet en cause son rôle remplaçable.',
          en: 'The theft might put the supposedly replaceable leader in a unique bind.',
        },
      },
      {
        startSeconds: 1067,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'À Yorknew, la survie du chef s’accompagne de solitude.',
          en: 'At Yorknew the leader survives in isolation.',
        },
        reasoning: {
          fr: 'Gouste envisage de pousser cette ironie jusqu’à la survie de la seule tête, comme punition.',
          en: 'Gouste imagines extending this irony to the head alone surviving as punishment.',
        },
      },
    ],
  },
  'bw-088': {
    video: 'CXeJp3yCYxE',
    points: [
      {
        startSeconds: 130,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les pertes de Sarasa et Pairo structurent deux parcours de vengeance.',
          en: 'The losses of Sarasa and Pairo shape two revenge arcs.',
        },
        reasoning: {
          fr: 'Un adversaire lié aux deux drames pourrait rapprocher les ennemis.',
          en: 'An enemy connected to both tragedies could bring the rivals together.',
        },
      },
      {
        startSeconds: 261,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Kurapika a déjà privilégié la protection de proches à sa vengeance.',
          en: 'Kurapika has put others’ safety ahead of revenge.',
        },
        reasoning: {
          fr: 'La sécurité de Woble pourrait rendre une coopération temporaire acceptable.',
          en: 'Woble’s safety could make temporary cooperation acceptable.',
        },
      },
      {
        startSeconds: 353,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'L’exposition de Pairo rappelle les mises en scène des victimes proches de Chrollo.',
          en: 'The display of Pairo echoes the staging of victims close to Chrollo.',
        },
        reasoning: {
          fr: 'Gouste y lit une symétrie qui rapproche les deux vengeances.',
          en: 'Gouste reads this symmetry as connecting the two revenge stories.',
        },
      },
      {
        startSeconds: 412,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Chrollo a perdu la divination de Neon et le prince voit l’avenir.',
          en: 'Chrollo lost Neon’s fortune telling and the prince sees the future.',
        },
        reasoning: {
          fr: 'Ce pouvoir lui donnerait une raison personnelle de viser le collectionneur des yeux.',
          en: 'That power gives him a personal reason to target the collector of the eyes.',
        },
      },
    ],
  },
  'bw-089': {
    video: '02EX3MqBZ1Y',
    points: [
      {
        startSeconds: 818,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Chrollo et Tserriednich ont chacun un lien avec la quête de Kurapika.',
          en: 'Chrollo and Tserriednich both intersect with Kurapika’s quest.',
        },
        reasoning: {
          fr: 'La chaîne envisage que ces deux conflits convergent.',
          en: 'The channel expects those conflicts to converge.',
        },
      },
      {
        startSeconds: 870,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le prince et Chrollo incarnent deux origines différentes du mal.',
          en: 'The prince and Chrollo embody different origins of evil.',
        },
        reasoning: {
          fr: 'Leur opposition formerait un duel thématique entre cruauté spontanée et acquise.',
          en: 'Their clash could contrast innate and acquired cruelty.',
        },
      },
      {
        startSeconds: 1023,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Shizuku demande une prédiction que Chrollo ne peut plus fournir.',
          en: 'Shizuku asks for a prediction Chrollo can no longer provide.',
        },
        reasoning: {
          fr: 'Le rappel de Neon pourrait annoncer le vol d’un autre pouvoir de prévision.',
          en: 'The reminder of Neon could foreshadow another precognition theft.',
        },
      },
      {
        startSeconds: 1084,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La riposte de Camilla et la prévision du prince exigent le Zetsu.',
          en: 'Camilla’s counter and the prince’s foresight require Zetsu.',
        },
        reasoning: {
          fr: 'Une évolution du livre pensée pour Camilla pourrait aussi ouvrir la voie au vol de la prévision.',
          en: 'An upgrade meant for Camilla could enable theft of foresight instead.',
        },
      },
      {
        startSeconds: 1182,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Chrollo sait amener ses interlocuteurs à coopérer.',
          en: 'Chrollo can talk people into cooperating.',
        },
        reasoning: {
          fr: 'Il pourrait obtenir les conditions du vol par la conversation avant que le prince vérifie son avenir.',
          en: 'He might meet the theft conditions before the prince checks his future.',
        },
      },
    ],
  },
  'bw-091': {
    video: 'Yy0LdM_ftIY',
    points: [
      {
        startSeconds: 486,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Benjamin connaît le Nen post mortem et pourrait vérifier le décès.',
          en: 'Benjamin knows postmortem Nen and may verify death.',
        },
        reasoning: {
          fr: 'Une mort simulée exige que la prévision lui permette d’anticiper le départ de Benjamin.',
          en: 'A staged death would require anticipating when Benjamin leaves.',
        },
      },
      {
        startSeconds: 511,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Un entraînement pourrait allonger la vision au-delà de dix secondes.',
          en: 'Training might extend foresight beyond ten seconds.',
        },
        reasoning: {
          fr: 'La scène prévue couvrirait alors la vérification du corps. Yollix envisage aussi un échec réel.',
          en: 'The projected scene could cover inspection of the body. Yollix also considers genuine failure.',
        },
      },
    ],
  },
  'bw-092': {
    video: 'Vjh3Y3ucNPY',
    points: [
      {
        startSeconds: 2184,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Cleapatro remet personnellement des documents à Beyond, qui réagit au premier.',
          en: 'Cleapatro personally delivers documents and Beyond reacts to the first.',
        },
        reasoning: {
          fr: 'Leur proximité suggère un accès à des renseignements confidentiels.',
          en: 'Their proximity suggests access to confidential intelligence.',
        },
      },
      {
        startSeconds: 2217,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Melody détourne l’attention et Fugetsu crée des passages.',
          en: 'Melody diverts attention and Fugetsu opens passages.',
        },
        reasoning: {
          fr: 'Protéger les deux servirait une évasion de Beyond malgré les obstacles physiques.',
          en: 'Protecting both could facilitate Beyond’s escape past physical barriers.',
        },
      },
      {
        startSeconds: 2249,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le rythme cardiaque uniforme de Kaiser déroute Melody.',
          en: 'Kaiser’s steady heartbeat puzzles Melody.',
        },
        reasoning: {
          fr: 'Une manipulation pourrait contourner la détection du mensonge et dissimuler un agent.',
          en: 'Manipulation could bypass lie detection and conceal an agent.',
        },
      },
      {
        startSeconds: 2287,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Mizaistom encourage Melody à participer à la fuite, et Kaiser en observe les possibilités.',
          en: 'Mizaistom encourages Melody to help the escape and Kaiser sees the potential.',
        },
        reasoning: {
          fr: 'Yollix envisage un lien entre ce test des pouvoirs et les besoins de Beyond.',
          en: 'Yollix links this possible trial of their abilities to Beyond’s needs.',
        },
      },
      {
        startSeconds: 2337,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le Bureau de la justice détient des preuves contre la dynastie.',
          en: 'The Justice Bureau holds evidence against the dynasty.',
        },
        reasoning: {
          fr: 'Des alliés pourraient s’en servir pour légitimer une rupture politique après le détournement du rituel.',
          en: 'Allies could use it to legitimize political change after hijacking the ritual.',
        },
      },
    ],
  },
  'bw-093': {
    video: 'fQNIqW-8rIY',
    points: [
      {
        startSeconds: 253,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La tentative de fuite de Kacho révèle une protection surnaturelle.',
          en: 'Kacho’s escape attempt reveals supernatural enforcement.',
        },
        reasoning: {
          fr: 'Comme à Greed Island, la force pourrait échouer face à une protection automatique.',
          en: 'As on Greed Island, strength may fail against automatic defenses.',
        },
      },
      {
        startSeconds: 270,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Chrollo utilisait déjà le téléphone à la Tour Céleste.',
          en: 'Chrollo already used the phone at Heavens Arena.',
        },
        reasoning: {
          fr: 'Le partenaire recherché pourrait être un spécialiste de l’infiltration intervenant avant le vol.',
          en: 'The desired partner might be an infiltrator needed before the theft.',
        },
      },
      {
        startSeconds: 387,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Entrer en Zetsu ferait disparaître le livre.',
          en: 'Entering Zetsu would dismiss the book.',
        },
        reasoning: {
          fr: 'Voler la prévision ne suffirait donc pas à pouvoir l’utiliser.',
          en: 'Stealing foresight would not guarantee being able to use it.',
        },
      },
      {
        startSeconds: 453,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Le livre pourrait aussi avoir une limite de stockage.',
          en: 'The book may also have a storage limit.',
        },
        reasoning: {
          fr: 'L’évolution pourrait concerner la capacité à contenir un pouvoir exceptionnel.',
          en: 'An upgrade might be needed to hold exceptional power.',
        },
      },
      {
        startSeconds: 483,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Le roi hérite du Nen accumulé par les sacrifices.',
          en: 'The king inherits accumulated sacrificial Nen.',
        },
        reasoning: {
          fr: 'Nasubi serait une cible à la mesure d’un livre dont le stockage aurait évolué.',
          en: 'Nasubi might be a target worthy of expanded storage.',
        },
      },
      {
        startSeconds: 521,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Chrollo identifie la précipitation comme son ennemie mais ne sait plus attendre.',
          en: 'Chrollo calls haste his enemy yet cannot wait.',
        },
        reasoning: {
          fr: 'BlackWhale01 désigne son obsession de tuer Hisoka comme faille centrale.',
          en: 'BlackWhale01 identifies obsession with killing Hisoka as the central flaw.',
        },
      },
      {
        startSeconds: 628,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Shalnark et Kortopi avaient prêté leurs pouvoirs au chef.',
          en: 'Shalnark and Kortopi lent their powers to the leader.',
        },
        reasoning: {
          fr: 'La culpabilité pourrait pousser Chrollo à affronter seul un ennemi qu’il avait préparé à combattre en groupe.',
          en: 'Guilt might push Chrollo to fight alone despite previously relying on teamwork.',
        },
      },
    ],
  },
  'bw-094': {
    video: 'QrRgDI7jcsQ',
    points: [
      {
        startSeconds: 209,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le passé de Hisoka demeure inconnu.',
          en: 'Hisoka’s early history remains unknown.',
        },
        reasoning: {
          fr: 'Un enfant placé puis sorti du système avant l’académie correspondrait à ce vide biographique.',
          en: 'A foster child escaping before the academy could fit that gap.',
        },
      },
      {
        startSeconds: 619,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'La marque sous la langue aurait pu être remarquée.',
          en: 'The mark under his tongue might have been noticed.',
        },
        reasoning: {
          fr: 'Gouste répond que peu de gens ont pu examiner Hisoka en la recherchant.',
          en: 'Gouste counters that few people could examine him looking for it.',
        },
      },
    ],
  },
  'bw-095': {
    video: 'QrRgDI7jcsQ',
    points: [
      {
        startSeconds: 280,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La mort active les malédictions implantées chez les enfants de Beyond.',
          en: 'Death activates curses implanted in Beyond’s children.',
        },
        reasoning: {
          fr: 'Gouste rapproche ce déclencheur du retour de Hisoka après son décès.',
          en: 'Gouste connects this trigger with Hisoka’s return after death.',
        },
      },
      {
        startSeconds: 383,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Une malédiction pourrait poursuivre une cible désignée dès la naissance.',
          en: 'A curse might seek a target designated at birth.',
        },
        reasoning: {
          fr: 'La traque de la Brigade pourrait masquer cette impulsion inconsciente.',
          en: 'The hunt for the Troupe might mask that unconscious drive.',
        },
      },
    ],
  },
  'bw-096': {
    video: '1EhuuS0YDcA',
    points: [
      {
        startSeconds: 496,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Morena participe à son propre jeu et peut progresser en niveau.',
          en: 'Morena plays and levels up in her own game.',
        },
        reasoning: {
          fr: 'La chaîne se demande si elle a elle-même hérité de Contagion.',
          en: 'The channel asks whether she inherited Contagion herself.',
        },
      },
      {
        startSeconds: 604,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Gyro cherche un royaume et les Araignées ont repoussé les Fourmis à Meteor City.',
          en: 'Gyro seeks a kingdom and the Spiders repelled ants at Meteor City.',
        },
        reasoning: {
          fr: 'Ces exploits pourraient l’inciter à rechercher le pouvoir qui a permis cette résistance.',
          en: 'Those feats could draw him to the power behind that resistance.',
        },
      },
      {
        startSeconds: 692,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le projet de voyage concentre l’attention sur Kakin.',
          en: 'The voyage draws attention to Kakin.',
        },
        reasoning: {
          fr: 'La chaîne imagine que Gyro y aurait recruté celle qui prendrait le nom de Morena.',
          en: 'The channel imagines Gyro recruiting the future Morena there.',
        },
      },
      {
        startSeconds: 733,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Morena décrit sa découverte du Nen sans raconter la création de Contagion.',
          en: 'Morena describes discovering Nen without describing how she created Contagion.',
        },
        reasoning: {
          fr: 'Cette ellipse laisse envisager un joueur antérieur à Morena.',
          en: 'That gap leaves room for an earlier player.',
        },
      },
      {
        startSeconds: 800,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La relève à la tête des Hei-Ly a paru soudaine.',
          en: 'The takeover of the Heil-Ly seemed sudden.',
        },
        reasoning: {
          fr: 'Le passage au statut de membre zéro expliquerait le moment de la prise de pouvoir.',
          en: 'Reaching member zero could explain the timing of the takeover.',
        },
      },
      {
        startSeconds: 862,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le navire isolé limite la portée du projet de destruction mondiale.',
          en: 'The ship’s isolation limits the reach of a global destruction plan.',
        },
        reasoning: {
          fr: 'Gyro pourrait poursuivre ce projet sur le continent pendant la traversée.',
          en: 'Gyro could pursue it on the mainland during the voyage.',
        },
      },
    ],
  },
  'bw-097': {
    video: 'BNw0T9d2z54',
    points: [
      {
        startSeconds: 716,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'L’auteur rapproche les sacrifices humains du fonctionnement de la jarre.',
          en: 'The author connects human sacrifices with the urn.',
        },
        reasoning: {
          fr: 'Les Carnavals pourraient alimenter un rituel récurrent plutôt que servir un seul collectionneur.',
          en: 'Carnivals could fuel a recurring ritual beyond one collector’s needs.',
        },
      },
      {
        startSeconds: 794,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La mort d’un commanditaire ne mettrait pas fin aux enlèvements.',
          en: 'Killing a client would not end the kidnappings.',
        },
        reasoning: {
          fr: 'La Brigade aurait intérêt à détruire le mécanisme de Kakin qui les entretient.',
          en: 'The Troupe would have reason to destroy the Kakin system sustaining them.',
        },
      },
      {
        startSeconds: 867,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le prince collectionne des restes humains.',
          en: 'The prince collects human remains.',
        },
        reasoning: {
          fr: 'Nrick21 suppose que le choix du village aurait combiné sacrifice rituel et collecte des yeux.',
          en: 'Nrick21 proposes that choosing the village served both ritual sacrifice and collection of eyes.',
        },
      },
      {
        startSeconds: 909,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Sheila aurait pu prévenir la Brigade trop tard.',
          en: 'Sheila might have warned the Troupe too late.',
        },
        reasoning: {
          fr: 'Le vol des yeux après le massacre expliquerait son implication sans lui attribuer les meurtres.',
          en: 'Taking the eyes afterward would explain involvement without committing the murders.',
        },
      },
    ],
  },
  'bw-098': {
    video: '_DQ8BxmvMhs',
    points: [
      {
        startSeconds: 913,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Une issue défavorable du jeu pourrait placer Borksen sous manipulation.',
          en: 'A losing outcome could leave Borksen manipulated.',
        },
        reasoning: {
          fr: 'Son retour auprès des proches du prince ferait de ce groupe une cible indirecte. La mort du prince reste extrapolée.',
          en: 'Her return would indirectly endanger the prince’s circle. His death remains an extrapolation.',
        },
      },
      {
        startSeconds: 943,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Les gardes ont prévu de ne pas compromettre leur mission pour une amie enlevée.',
          en: 'The guards agreed not to jeopardize the mission for an abducted friend.',
        },
        reasoning: {
          fr: 'Leur devoir de protéger le prince pourrait interrompre le plan malgré leur amitié.',
          en: 'Duty to protect the prince could thwart the plan despite their friendship.',
        },
      },
    ],
  },
  'bw-099': {
    video: 'Xvz4pXSyBf8',
    points: [
      {
        startSeconds: 717,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Nobunaga se sépare de Phinks et Feitan pendant que la mafia enquête.',
          en: 'Nobunaga splits from Phinks and Feitan while the mafia investigates.',
        },
        reasoning: {
          fr: 'Le plan de Chrollo expose plusieurs membres isolément.',
          en: 'Chrollo’s plan exposes members individually.',
        },
      },
      {
        startSeconds: 795,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Hinrigh doit venger Lynch alors que Nobunaga désapprouve les morts gratuites.',
          en: 'Hinrigh must avenge Lynch while Nobunaga opposes gratuitous killing.',
        },
        reasoning: {
          fr: 'Le meurtre pourrait briser une alliance et créer un conflit interne.',
          en: 'The murder could break an alliance and provoke internal conflict.',
        },
      },
      {
        startSeconds: 853,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Chrollo a préparé la Brigade à sa mort.',
          en: 'Chrollo prepared the Troupe for his death.',
        },
        reasoning: {
          fr: 'Nrick21 redoute davantage que le groupe se retourne contre lui de son vivant.',
          en: 'Nrick21 sees the group turning on him while alive as a greater threat.',
        },
      },
    ],
  },
  'bw-100': {
    video: 'Ol2-Dt1CH_0',
    points: [
      {
        startSeconds: 559,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Hisoka a perdu après avoir laissé Chrollo préparer le combat.',
          en: 'Hisoka lost after letting Chrollo prepare the fight.',
        },
        reasoning: {
          fr: 'Nrick21 prévoit un changement vers la ruse et les attaques surprises.',
          en: 'Nrick21 expects a shift to deception and surprise attacks.',
        },
      },
      {
        startSeconds: 640,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le récit donne accès aux pensées de Hisoka, contrairement à la scène du double.',
          en: 'The narrative reveals Hisoka’s thoughts unlike the scene with the double.',
        },
        reasoning: {
          fr: 'Nrick21 s’appuie sur cette différence pour identifier le véritable chasseur.',
          en: 'Nrick21 uses the difference to identify the real hunter.',
        },
      },
      {
        startSeconds: 708,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Le véritable Hisoka apparaît sans les signes visuels familiers de son double.',
          en: 'The real Hisoka lacks the familiar styling of his double.',
        },
        reasoning: {
          fr: 'Nrick21 envisage aussi une réécriture de sa présentation, ce qui limite la lecture stratégique du contraste.',
          en: 'Nrick21 also sees a possible rewrite of his introduction, limiting strategic readings.',
        },
      },
    ],
  },
  'bw-101': {
    video: 'WlG4wdIaYAA',
    points: [
      {
        startSeconds: 153,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le procès de Camilla sépare deux apparitions de Kaiser. Les soupçons viennent après.',
          en: 'Camilla’s trial falls between Kaiser’s appearances. Suspicion comes later.',
        },
        reasoning: {
          fr: 'Un interrogatoire aurait permis à la bête de remplir ses conditions.',
          en: 'Questioning her could have met the beast’s conditions.',
        },
      },
      {
        startSeconds: 192,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Kaiser isole Melody et l’aide à préparer un attentat.',
          en: 'Kaiser isolates Melody and helps plan an attack.',
        },
        reasoning: {
          fr: 'Camilla pourrait réserver ses talents à son usage et éviter le banquet visé.',
          en: 'Camilla could reserve her talents and skip the targeted banquet.',
        },
      },
    ],
  },
  'bw-102': {
    video: 'WlG4wdIaYAA',
    points: [
      {
        startSeconds: 355,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Luzurus suit Tubeppa malgré son apparent manque d’ambition.',
          en: 'Luzurus follows Tubeppa despite seeming unambitious.',
        },
        reasoning: {
          fr: 'Sa prudence pourrait masquer une recherche d’alliés.',
          en: 'Caution might conceal a search for allies.',
        },
      },
      {
        startSeconds: 382,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Sa mafia peut lui apprendre les objectifs du groupe.',
          en: 'His mafia can inform him of the group’s goals.',
        },
        reasoning: {
          fr: 'Le prince pourrait privilégier la succession aux rivalités du clan.',
          en: 'He might prioritize succession over clan rivalries.',
        },
      },
      {
        startSeconds: 454,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La Brigade veut les trésors et Luzurus a besoin de force.',
          en: 'The Troupe wants treasure and Luzurus needs force.',
        },
        reasoning: {
          fr: 'Un accès au butin pourrait rémunérer une aide militaire, même sous pression.',
          en: 'Access to loot could buy military help even under pressure.',
        },
      },
      {
        startSeconds: 723,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Yollix rapproche Luzurus de Lazare et Chrollo du Christ.',
          en: 'Yollix compares Luzurus to Lazarus and Chrollo to Christ.',
        },
        reasoning: {
          fr: 'L’amitié biblique inspire une lecture symbolique de leur alliance.',
          en: 'Biblical friendship inspires the alliance reading.',
        },
      },
    ],
  },
  'bw-103': {
    video: 'WlG4wdIaYAA',
    points: [
      {
        startSeconds: 705,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La mafia du prince pourrait être liée à la mort de Sarasa.',
          en: 'The prince’s mafia might be tied to Sarasa’s death.',
        },
        reasoning: {
          fr: 'Au conflit symbolique entre Christ et Antéchrist s’ajouterait un mobile personnel.',
          en: 'A personal motive would supplement the Christ and Antichrist analogy.',
        },
      },
      {
        startSeconds: 723,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le chiffre quatre évoque la mort en japonais.',
          en: 'Four evokes death in Japanese.',
        },
        reasoning: {
          fr: 'Yollix y voit un présage défavorable au quatrième prince.',
          en: 'Yollix reads this as a bad omen for the fourth prince.',
        },
      },
    ],
  },
  'bw-104': {
    video: 'WlG4wdIaYAA',
    points: [
      {
        startSeconds: 870,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Dans la lecture nordique, Hisoka correspond à Loki et Illumi à Höd.',
          en: 'In the Norse reading Hisoka maps to Loki and Illumi to Höðr.',
        },
        reasoning: {
          fr: 'Le meurtre de Baldr inspire le scénario où Hisoka utiliserait Illumi contre Chrollo.',
          en: 'Baldr’s death inspires a scenario where Hisoka uses Illumi against Chrollo.',
        },
      },
      {
        startSeconds: 946,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le lys araignée rouge fleurit pendant la période attendue du voyage.',
          en: 'Red spider lilies bloom during the projected voyage.',
        },
        reasoning: {
          fr: 'Son association à la mort appuierait la prédiction du décès de Chrollo.',
          en: 'Their association with death is read as foreshadowing Chrollo’s fate.',
        },
      },
    ],
  },
  'bw-105': {
    video: 'WlG4wdIaYAA',
    points: [
      {
        startSeconds: 976,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Loki et Heimdall se tuent mutuellement au Ragnarök.',
          en: 'Loki and Heimdall kill each other at Ragnarök.',
        },
        reasoning: {
          fr: 'Yollix associe Heimdall à Kalluto et envisage une double mort.',
          en: 'Yollix maps Heimdall to Kalluto and imagines mutual death.',
        },
      },
      {
        startSeconds: 1002,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Kalluto et Hisoka ont porté le numéro quatre sans duel de remplacement.',
          en: 'Both held number four without a replacement duel.',
        },
        reasoning: {
          fr: 'Un affrontement tardif compléterait le rituel de succession de la Brigade.',
          en: 'A later fight could complete the Troupe’s succession ritual.',
        },
      },
      {
        startSeconds: 1023,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Yollix estime Kalluto trop faible pour gagner seul.',
          en: 'Yollix considers Kalluto too weak to win alone.',
        },
        reasoning: {
          fr: 'Il lui réserve le dernier coup avec l’aide des autres Araignées.',
          en: 'He predicts a finishing blow assisted by other Spiders.',
        },
      },
    ],
  },
  'bw-106': {
    video: 'GBTD3Bir4iM',
    points: [
      {
        startSeconds: 962,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La gestion des déchets donnerait accès au réseau d’eau des étages inférieurs.',
          en: 'Waste management could grant access to lower-tier water systems.',
        },
        reasoning: {
          fr: 'Des remplacements de personnel pourraient donner à Morena une portée collective.',
          en: 'Staff replacements might give Morena reach across the tiers.',
        },
      },
      {
        startSeconds: 1000,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Plusieurs recrues ont des métiers liés aux infrastructures.',
          en: 'Several recruits work in infrastructure trades.',
        },
        reasoning: {
          fr: 'Yollix y voit une raison de s’intéresser aux installations du bateau.',
          en: 'Yollix takes this as a clue to interest in the ship’s utilities.',
        },
      },
      {
        startSeconds: 1047,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Des morts collectives pourraient ne rapporter aucun niveau aux joueurs.',
          en: 'Mass fatalities might award players no levels.',
        },
        reasoning: {
          fr: 'Yollix préfère un effet provoquant le chaos ou du Nen à un empoisonnement directement mortel.',
          en: 'Yollix favors a chaos-inducing effect or Nen over directly lethal poisoning.',
        },
      },
      {
        startSeconds: 1056,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le chapitre 405 montre des conduites peu après la mention du joker de Morena.',
          en: 'Chapter 405 shows pipes soon after Morena’s trump card is mentioned.',
        },
        reasoning: {
          fr: 'La proximité des cases et la position de Wang suggèrent une complicité.',
          en: 'Panel proximity and Wang’s position suggest complicity.',
        },
      },
      {
        startSeconds: 1133,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Mizaistom redoute des émeutes et Borksen critique la gestion des inondations.',
          en: 'Mizaistom fears riots and Borksen criticizes flood management.',
        },
        reasoning: {
          fr: 'Une catastrophe collective pourrait résulter du désordre plutôt que d’un poison direct.',
          en: 'Disorder could cause disaster even without direct poisoning.',
        },
      },
    ],
  },
  'bw-107': {
    video: 'DO2YtZzRUK8',
    points: [
      {
        startSeconds: 1010,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Un objet sacré pourrait maintenir la barrière qui empêche les princes de fuir.',
          en: 'A sacred object might maintain the barrier preventing escape.',
        },
        reasoning: {
          fr: 'Voler cet objet aiderait Chrollo à progresser et Kurapika à protéger Woble.',
          en: 'Stealing it would advance Chrollo’s plans and help Kurapika protect Woble.',
        },
      },
      {
        startSeconds: 1042,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Kurapika a épargné Chrollo pour Gon et Killua.',
          en: 'Kurapika spared Chrollo for Gon and Killua.',
        },
        reasoning: {
          fr: 'Protéger Woble pourrait justifier une nouvelle concession.',
          en: 'Protecting Woble could justify another concession.',
        },
      },
      {
        startSeconds: 1108,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le vol des trésors pourrait servir les deux ennemis.',
          en: 'Stealing the treasures might serve both enemies.',
        },
        reasoning: {
          fr: 'Le téléphone pourrait sélectionner un allié qui répugne à Chrollo.',
          en: 'The phone might select an ally Chrollo detests.',
        },
      },
      {
        startSeconds: 1175,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La capacité de Longhi permet de fixer des sanctions.',
          en: 'Longhi’s power allows penalties.',
        },
        reasoning: {
          fr: 'Un contrat rendrait possible une coopération sans confiance, comme à Yorknew.',
          en: 'A contract could enable cooperation without trust as in Yorknew.',
        },
      },
    ],
  },
  'bw-108': {
    video: 'nLcixdKe7wo',
    points: [
      {
        startSeconds: 115,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Sur la couverture du tome 30, les positions des mains diffèrent.',
          en: 'Hand positions differ on volume 30’s cover.',
        },
        reasoning: {
          fr: 'Yollix y lit deux vagues de recrutement par Beyond, dont une plus tardive pour Mizaistom.',
          en: 'Yollix infers two waves of recruitment with Mizaistom in the later one.',
        },
      },
      {
        startSeconds: 150,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Mizaistom admet qu’il aurait pu aider Beyond dans d’autres circonstances.',
          en: 'Mizaistom admits he might have helped Beyond under other circumstances.',
        },
        reasoning: {
          fr: 'Cette sympathie et un jeu de mots sur son nom nourrissent le soupçon.',
          en: 'That sympathy and a pun on his name fuel suspicion.',
        },
      },
    ],
  },
  'bw-109': {
    video: 'Yy0LdM_ftIY',
    points: [
      {
        startSeconds: 580,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les références littéraires du prince abordent immortalité et renaissance.',
          en: 'The prince’s literary references touch on immortality and rebirth.',
        },
        reasoning: {
          fr: 'Yollix lit cette récurrence comme un présage de survie.',
          en: 'Yollix reads the repetition as foreshadowing survival.',
        },
      },
      {
        startSeconds: 608,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le discours sur les cellules reprogrammées fait écho aux embryons dessinés derrière lui.',
          en: 'Discussion of reprogrammed cells echoes embryos behind him.',
        },
        reasoning: {
          fr: 'Le rapprochement suggère une régénération sans en établir le mécanisme.',
          en: 'The imagery suggests regeneration without establishing its mechanism.',
        },
      },
      {
        startSeconds: 647,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'La chaîne réserve l’étude des deux bêtes et du pouvoir à une autre vidéo.',
          en: 'The channel defers a study of both beasts and the ability.',
        },
        reasoning: {
          fr: 'Elle laisse donc ouverte la question de l’immortalité littérale.',
          en: 'Literal immortality remains an open question.',
        },
      },
    ],
  },
  'bw-110': {
    video: 'y2mQ7R68Tow',
    points: [
      {
        startSeconds: 481,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Avec les âges envisagés, Kikyo aurait eu quatorze ans à sa naissance.',
          en: 'The proposed ages would make Kikyo fourteen at his birth.',
        },
        reasoning: {
          fr: 'La chronologie rend cette maternité précoce difficile à défendre sans la rendre impossible.',
          en: 'The chronology strains the maternal theory without excluding it.',
        },
      },
      {
        startSeconds: 508,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Feitan et Kikyo sont associés à Meteor City.',
          en: 'Feitan and Kikyo are associated with Meteor City.',
        },
        reasoning: {
          fr: 'Une naissance antérieure au mariage expliquerait leur origine commune sans imposer Silva comme père.',
          en: 'A birth before marriage could explain the shared origin without Silva as father.',
        },
      },
    ],
  },
  'bw-111': {
    video: 'y2mQ7R68Tow',
    points: [
      {
        startSeconds: 548,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'La seconde variante place Silva à Meteor City avant sa vie avec Kikyo.',
          en: 'The alternative places Silva in Meteor City before life with Kikyo.',
        },
        reasoning: {
          fr: 'Elle permet un premier fils resté sur place, au prix d’une relation antérieure supposée.',
          en: 'An earlier relationship could explain a son left behind.',
        },
      },
      {
        startSeconds: 583,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La chaîne des prénoms pourrait ne concerner que les enfants de Kikyo.',
          en: 'The naming chain might only apply to Kikyo’s children.',
        },
        reasoning: {
          fr: 'Un fils de Silva et d’une autre mère pourrait conserver un patronyme et un prénom différents.',
          en: 'Silva’s son by another mother could retain a different surname and given name.',
        },
      },
    ],
  },
  'bw-112': {
    video: 'y2mQ7R68Tow',
    points: [
      {
        startSeconds: 75,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Kalluto évoque un frère à ramener et observe Feitan.',
          en: 'Kalluto mentions reclaiming a brother and watches Feitan.',
        },
        reasoning: {
          fr: 'La proximité entre sa motivation et son attention pour Feitan suggère une lecture familiale.',
          en: 'The proximity of his motive and interest in Feitan invites a family reading.',
        },
      },
    ],
  },
  'bw-113': {
    video: 'y2mQ7R68Tow',
    points: [
      {
        startSeconds: 642,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'La piste visuelle précède de plusieurs années l’introduction d’Alluka.',
          en: 'The visual clue predates Alluka’s introduction by years.',
        },
        reasoning: {
          fr: 'Une réorientation du récit expliquerait un indice ancien resté sans suite.',
          en: 'A change of plan could explain an abandoned clue.',
        },
      },
      {
        startSeconds: 690,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La quête du frère ne revient guère malgré les occasions offertes par la succession.',
          en: 'The brother quest barely resurfaces despite opportunities during the succession.',
        },
        reasoning: {
          fr: 'Ce silence soutiendrait une réorientation entre la scène de 2005 et l’arrivée d’Alluka.',
          en: 'That silence could support a change of plans after the 2005 scene.',
        },
      },
    ],
  },
  'bw-114': {
    video: 'GDW81eoI4Ho',
    points: [
      {
        startSeconds: 279,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Un autre rescapé a contracté la maladie de Zobae.',
          en: 'Another survivor contracted Zobae.',
        },
        reasoning: {
          fr: 'L’expédition aurait aussi exposé Beyond, qui aurait mieux résisté à ses effets.',
          en: 'The expedition might have exposed Beyond while leaving him more functional.',
        },
      },
      {
        startSeconds: 328,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Malgré son âge, Beyond accepte une attente indéfinie.',
          en: 'Despite his age Beyond accepts an indefinite wait.',
        },
        reasoning: {
          fr: 'Une longévité anormale rendrait cette patience moins coûteuse.',
          en: 'Exceptional longevity would make patience less costly.',
        },
      },
    ],
  },
  'bw-115': {
    video: 'GDW81eoI4Ho',
    points: [
      {
        startSeconds: 404,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La reine présente une composante humaine et apparaît à un endroit opportun.',
          en: 'The queen has a human component and appears in a convenient location.',
        },
        reasoning: {
          fr: 'La chaîne envisage une introduction organisée à partir de spécimens rapportés.',
          en: 'The channel proposes a staged introduction involving imported specimens.',
        },
      },
    ],
  },
  'bw-116': {
    video: 'GDW81eoI4Ho',
    points: [
      {
        startSeconds: 494,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le changement de régime conserve la dynastie mais modifie le nom du pays.',
          en: 'Regime change preserves the dynasty but changes the country’s name.',
        },
        reasoning: {
          fr: 'Beyond aurait cherché à contester les engagements internationaux antérieurs.',
          en: 'Beyond might have sought to challenge earlier international commitments.',
        },
      },
    ],
  },
  'bw-117': {
    video: 'GDW81eoI4Ho',
    points: [
      {
        startSeconds: 529,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Une réforme favorable à Beyond exigeait un souverain coopératif.',
          en: 'A reform favorable to Beyond required a cooperative ruler.',
        },
        reasoning: {
          fr: 'Son soutien à Nasubi aurait pu être échangé contre cette réforme.',
          en: 'Backing Nasubi might have bought that reform.',
        },
      },
    ],
  },
  'bw-118': {
    video: 'GDW81eoI4Ho',
    points: [
      {
        startSeconds: 588,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Isaac cherchait un adversaire capable de le tuer.',
          en: 'Isaac sought an opponent able to kill him.',
        },
        reasoning: {
          fr: 'La limite imposée à son fils pourrait être une invitation délibérée à relever ce défi.',
          en: 'The restriction on his son might deliberately invite that challenge.',
        },
      },
      {
        startSeconds: 610,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le décès d’Isaac lève l’interdiction et Isaac aspire à un adversaire ultime.',
          en: 'Isaac’s death lifts the ban and he wants an ultimate opponent.',
        },
        reasoning: {
          fr: 'Provoquer ce combat servirait à la fois le père et le fils.',
          en: 'Arranging the fight would serve both father and son.',
        },
      },
    ],
  },
  'bw-119': {
    video: 'GDW81eoI4Ho',
    points: [
      {
        startSeconds: 622,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Pariston fournit un adversaire politique au président.',
          en: 'Pariston gives the chairman a political opponent.',
        },
        reasoning: {
          fr: 'Sa vice-présidence pourrait occuper Isaac avant l’arrivée des Fourmis.',
          en: 'His vice-chairmanship could occupy Isaac until the ants arrive.',
        },
      },
    ],
  },
  'bw-120': {
    video: 'GDW81eoI4Ho',
    points: [
      {
        startSeconds: 712,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La succession et les conflits mafieux mobilisent simultanément plusieurs étages.',
          en: 'Succession and mafia conflicts engulf several tiers at once.',
        },
        reasoning: {
          fr: 'Organiser la guerre en mer pourrait détourner les gardiens de Beyond.',
          en: 'Holding the war at sea could distract Beyond’s guards.',
        },
      },
    ],
  },
  'bw-121': {
    video: 'GDW81eoI4Ho',
    points: [
      {
        startSeconds: 750,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les richesses embarquées font l’objet d’une publicité inhabituelle.',
          en: 'The ship’s riches receive unusual publicity.',
        },
        reasoning: {
          fr: 'La Brigade constituerait une source supplémentaire de désordre facile à attirer.',
          en: 'The Troupe could be lured in as another source of chaos.',
        },
      },
    ],
  },
  'bw-122': {
    video: 'opqOC5IWmkY',
    points: [
      {
        startSeconds: 884,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le décompte initial inclut quatorze participants.',
          en: 'The initial count includes fourteen entrants.',
        },
        reasoning: {
          fr: 'Si Woble est exclue, le scénario impose de chercher un autre candidat.',
          en: 'Excluding Woble would require another candidate.',
        },
      },
      {
        startSeconds: 1096,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Nrick21 examine aussi les liens de Chrollo avec Kakin.',
          en: 'Nrick21 also considers Chrollo’s Kakin ties.',
        },
        reasoning: {
          fr: 'Hisoka n’est qu’une possibilité parmi plusieurs pour la place vacante.',
          en: 'Hisoka is one candidate among several for the vacancy.',
        },
      },
      {
        startSeconds: 1152,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Hisoka pouvait affronter la Brigade ailleurs.',
          en: 'Hisoka could have fought the Troupe elsewhere.',
        },
        reasoning: {
          fr: 'Son choix du bateau pourrait cacher une raison familiale. Pariston est également évoqué.',
          en: 'Choosing the ship may hide a family motive. Pariston is also considered.',
        },
      },
    ],
  },
  'bw-123': {
    video: 'mtQB1fztvBM',
    points: [
      {
        startSeconds: 917,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les costumes et les origines théâtrales de la Brigade évoquent une mise en scène.',
          en: 'The costumes and theatrical origins suggest performance.',
        },
        reasoning: {
          fr: 'Nrick21 distingue sa réputation terrifiante de la responsabilité du massacre.',
          en: 'Nrick21 distinguishes a fearsome reputation from responsibility for the massacre.',
        },
      },
      {
        startSeconds: 1014,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La piste des ravisseurs mène à Kakin et Sheila connaît le village.',
          en: 'The kidnappers’ trail leads to Kakin and Sheila knows the village.',
        },
        reasoning: {
          fr: 'Elle aurait pu prévenir la Brigade d’un Carnaval imminent.',
          en: 'She could have warned the Troupe of an impending Carnival.',
        },
      },
      {
        startSeconds: 1040,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les Carnavals se répètent entre deux successions.',
          en: 'Carnivals recur between succession contests.',
        },
        reasoning: {
          fr: 'La vidéo imagine une obligation rituelle de Kakin comme mobile concurrent du massacre.',
          en: 'The video proposes a Kakin ritual requirement as a competing motive for the massacre.',
        },
      },
    ],
  },
  'bw-124': {
    video: 'GBthDlo_xTQ',
    points: [
      {
        startSeconds: 1204,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Nobunaga apprécie la prise de risque et l’intégrité de Hinrigh.',
          en: 'Nobunaga values Hinrigh’s personal risk and integrity.',
        },
        reasoning: {
          fr: 'Cette estime offrirait un relais personnel entre la Brigade et le camp de Zhang Lei.',
          en: 'Mutual respect could connect the Troupe to Zhang Lei’s camp.',
        },
      },
      {
        startSeconds: 1307,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La peur du Nen inconnu et de la justice freine les princes.',
          en: 'Fear of unfamiliar Nen and legal consequences restrains princes.',
        },
        reasoning: {
          fr: 'Une force extérieure indifférente à ces contraintes romprait l’équilibre.',
          en: 'An outside force indifferent to those constraints could upset the balance.',
        },
      },
      {
        startSeconds: 1364,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La Brigade a noué des liens avec la mafia de Zhang Lei.',
          en: 'The Troupe has ties to Zhang Lei’s mafia.',
        },
        reasoning: {
          fr: 'Nrick21 désigne ce prince comme bénéficiaire possible et relativise le besoin de pièces surpuissantes.',
          en: 'Nrick21 identifies him as a potential beneficiary who might not need overpowered coins.',
        },
      },
    ],
  },
  'bw-125': {
    video: '8lB3Wbjf2hQ',
    points: [
      {
        startSeconds: 136,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La diversion autour du cafard éveille ses soupçons.',
          en: 'The cockroach diversion raises his suspicions.',
        },
        reasoning: {
          fr: 'Il observe au lieu de dénoncer immédiatement la manœuvre de la reine.',
          en: 'He observes instead of immediately exposing the queen’s maneuver.',
        },
      },
      {
        startSeconds: 181,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Oito appelle à l’aide pour Momoze au risque de dévoiler Little Eye.',
          en: 'Oito calls for help for Momoze at the risk of exposing Little Eye.',
        },
        reasoning: {
          fr: 'Ce risque pris pour une rivale contredit la vision que Babimyna avait des familles royales.',
          en: 'Taking that risk for a rival challenges Babimyna’s view of royal families.',
        },
      },
      {
        startSeconds: 221,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Oito pleure Momoze malgré la rivalité entre les princes.',
          en: 'Oito mourns Momoze despite the succession rivalry.',
        },
        reasoning: {
          fr: 'Cette compassion surprend le soldat et pourrait modifier sa perception de la reine.',
          en: 'Her compassion surprises the guard and may change how he sees her.',
        },
      },
      {
        startSeconds: 234,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Il tait l’éveil d’Oito au Nen et retire son En de ses appartements.',
          en: 'He withholds Oito’s awakening and withdraws En from her quarters.',
        },
        reasoning: {
          fr: 'Il renonce à deux avantages de surveillance au profit de la reine.',
          en: 'Both choices sacrifice surveillance advantages for her benefit.',
        },
      },
      {
        startSeconds: 284,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Longhi sort en larmes de sa conversation avec Kurapika.',
          en: 'Longhi emerges in tears from her talk with Kurapika.',
        },
        reasoning: {
          fr: 'La réaction inhabituelle du garde intervient juste après cette détresse, ce qui motive le rapprochement familial.',
          en: 'The timing of the guard’s unusual reaction motivates the proposed family connection.',
        },
      },
      {
        startSeconds: 307,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Il reste sans réaction face à Furykov après les révélations sur Longhi.',
          en: 'He falls silent around Furykov after the revelations about Longhi.',
        },
        reasoning: {
          fr: 'La chaîne envisage qu’il reconnaisse en elle une sœur condamnée comme lui par Beyond.',
          en: 'The channel speculates that he recognizes a sister condemned by Beyond just as he might be.',
        },
      },
      {
        startSeconds: 367,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Il semble particulièrement sensible au sort d’enfants pris dans une rivalité familiale.',
          en: 'He seems sensitive to children caught in a family conflict.',
        },
        reasoning: {
          fr: 'Une enfance sous malédiction pourrait expliquer son identification aux victimes. Sa filiation reste hypothétique.',
          en: 'A childhood under a curse might explain his empathy. His parentage remains speculative.',
        },
      },
      {
        startSeconds: 400,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Le soldat semble informé au-delà de sa mission officielle.',
          en: 'The guard seems informed beyond his official duties.',
        },
        reasoning: {
          fr: 'La chaîne imagine aussi une infiltration directe pour Beyond, qui expliquerait sa connaissance de Longhi.',
          en: 'The channel also imagines direct infiltration for Beyond explaining his knowledge of Longhi.',
        },
      },
      {
        startSeconds: 489,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La lettre d’Oito part sans examen malgré le moment suspect de son envoi.',
          en: 'Oito’s letter goes unchecked despite suspicious timing.',
        },
        reasoning: {
          fr: 'Un agent dévoué à Benjamin aurait pu y chercher un code ou une preuve de complot.',
          en: 'A loyal agent could have looked for a code or evidence of conspiracy.',
        },
      },
      {
        startSeconds: 542,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Sous la loi martiale, il demande simplement à Oito de rester dans sa chambre.',
          en: 'Under martial law he merely asks Oito to stay in her room.',
        },
        reasoning: {
          fr: 'La chaîne y voit de la retenue, tout en attendant un acte de rupture explicite.',
          en: 'The channel reads restraint here but still expects an overt break.',
        },
      },
      {
        startSeconds: 636,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La protection temporaire accordée à Yushohi entraîne ensuite un Zetsu.',
          en: 'The temporary protection granted to Yushohi is followed by Zetsu.',
        },
        reasoning: {
          fr: 'La chaîne en déduit une occasion d’intervenir sans devoir révéler le pouvoir de Babimyna.',
          en: 'The channel sees an opening to intervene without revealing Babimyna’s ability.',
        },
      },
      {
        startSeconds: 703,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les utilisateurs de Nen peuvent entendre le projectile de Yushohi.',
          en: 'Nen users can hear Yushohi’s projectile.',
        },
        reasoning: {
          fr: 'Les cours de Kurapika réduiraient l’efficacité de son attaque et lui donneraient un motif de rancœur.',
          en: 'Kurapika’s lessons would undermine the attack and give him a grievance.',
        },
      },
      {
        startSeconds: 752,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Benjamin réclame Kurapika et ses autres soldats sont occupés.',
          en: 'Benjamin wants Kurapika while other soldiers are busy.',
        },
        reasoning: {
          fr: 'Yushohi pourrait être envoyé en 1014 et forcer Babimyna à choisir entre ses ordres et Kurapika.',
          en: 'Sending Yushohi to 1014 could force Babimyna to choose between orders and Kurapika.',
        },
      },
      {
        startSeconds: 815,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Une intervention en faveur de Kurapika pourrait être rapportée à Benjamin.',
          en: 'Intervening for Kurapika risks a report to Benjamin.',
        },
        reasoning: {
          fr: 'Empêcher ce rapport rendrait la défection difficile à dissimuler. Le Zetsu de Yushohi faciliterait l’intervention.',
          en: 'Stopping the report could make the breach irreversible. Yushohi’s Zetsu would make intervention easier.',
        },
      },
      {
        startSeconds: 827,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Babimyna paraît mieux connaître le Nen que ses collègues.',
          en: 'Babimyna appears more experienced with Nen than his peers.',
        },
        reasoning: {
          fr: 'La chaîne envisage un éveil précoce comme indice indirect d’un lien avec Beyond.',
          en: 'The channel suggests early awakening as a possible clue to a connection with Beyond.',
        },
      },
      {
        startSeconds: 858,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Babimyna possède une capacité de contre et supporte mal les contacts répétés.',
          en: 'Babimyna has a counter ability and dislikes repeated contact.',
        },
        reasoning: {
          fr: 'La chaîne imagine un déclenchement après avertissement, sans confirmation de la condition exacte.',
          en: 'The channel imagines activation after a warning, with the exact condition unconfirmed.',
        },
      },
    ],
  },
  'bw-126': {
    video: 'cW_g15g58d0',
    points: [
      {
        startSeconds: 89,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'L’équipe n’a pas été avertie de la guerre à bord.',
          en: 'The team was not warned of the war aboard.',
        },
        reasoning: {
          fr: 'Bill aurait une première raison de remettre en question la cause de Beyond.',
          en: 'Bill would have an early reason to question Beyond’s cause.',
        },
      },
      {
        startSeconds: 557,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Longhi révèle le sort des enfants maudits.',
          en: 'Longhi reveals the fate of the cursed children.',
        },
        reasoning: {
          fr: 'Cette révélation achèverait de détacher Bill des objectifs de l’expédition.',
          en: 'The revelation could complete Bill’s break with the expedition’s goals.',
        },
      },
      {
        startSeconds: 621,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Bill donne désormais priorité à la reine et à l’enfant.',
          en: 'Bill now prioritizes the queen and child.',
        },
        reasoning: {
          fr: 'Sa loyauté nouvelle rend plausible un sacrifice pour leur protecteur.',
          en: 'His new loyalty makes a sacrifice for their protector plausible.',
        },
      },
      {
        startSeconds: 754,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Kurapika précise que le renforcement de Bill ne fonctionne pas sur une personne sans entraînement.',
          en: 'Kurapika says Bill’s enhancement would not work on an untrained person.',
        },
        reasoning: {
          fr: 'La restriction suggère une efficacité sur un utilisateur déjà formé.',
          en: 'The restriction suggests it could help a trained user.',
        },
      },
      {
        startSeconds: 791,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Emperor Time épuise progressivement Kurapika.',
          en: 'Emperor Time drains Kurapika.',
        },
        reasoning: {
          fr: 'Bill pourrait lui transférer son énergie vitale au prix de sa propre vie.',
          en: 'Bill could transfer life energy at the cost of his own life.',
        },
      },
      {
        startSeconds: 847,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'La chaîne admet qu’un décès ordinaire au combat reste possible.',
          en: 'The channel allows for an ordinary combat death.',
        },
        reasoning: {
          fr: 'Elle préfère le sacrifice parce que le récit a insisté sur le renforcement.',
          en: 'It favors sacrifice given repeated emphasis on enhancement.',
        },
      },
    ],
  },
  'bw-127': {
    video: 'u8zSdQ4-4_o',
    points: [
      {
        startSeconds: 172,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le débat situe une tentative contre Woble pendant un nouveau cours.',
          en: 'The discussion places an attempt on Woble during another class.',
        },
        reasoning: {
          fr: 'Cette coïncidence motive précisément le pari sur le chapitre 411.',
          en: 'This coincidence motivates the specific prediction for chapter 411.',
        },
      },
      {
        startSeconds: 192,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les victimes paraissent menacer Woble selon une hypothèse du débat.',
          en: 'Victims appear to threaten Woble in one panelist’s reading.',
        },
        reasoning: {
          fr: 'Une nouvelle tentative d’assassinat pourrait déclencher une riposte de Silent Majority.',
          en: 'Another assassination attempt could trigger a Silent Majority response.',
        },
      },
      {
        startSeconds: 220,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les cours de Nen et la crise se superposent.',
          en: 'Nen classes and the crisis coincide.',
        },
        reasoning: {
          fr: 'Le débat y voit l’occasion de reprendre une intrigue laissée en suspens.',
          en: 'The discussion sees a chance to revive a dormant plot.',
        },
      },
    ],
  },
  'bw-128': {
    video: 'dlkH01kB15Y',
    points: [
      {
        startSeconds: 285,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Même Benjamin doit se justifier tandis que Hisoka ignore la loi martiale.',
          en: 'Even Benjamin must justify himself while Hisoka disregards martial law.',
        },
        reasoning: {
          fr: 'Cette autonomie le rend difficile à neutraliser par les règles politiques.',
          en: 'That independence makes political constraints ineffective against him.',
        },
      },
      {
        startSeconds: 399,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Hisoka recherche le combat et Tserriednich privilégie sa progression au Nen.',
          en: 'Hisoka seeks combat and Tserriednich prioritizes Nen training.',
        },
        reasoning: {
          fr: 'Leurs objectifs pourraient converger hors de la lutte pour le trône.',
          en: 'Their goals could converge outside the succession contest.',
        },
      },
      {
        startSeconds: 559,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Hisoka semble percevoir une anomalie liée à la bête du prince.',
          en: 'Hisoka appears to sense an anomaly around the prince’s beast.',
        },
        reasoning: {
          fr: 'Son intuition pourrait déjouer un pouvoir qui trompe les autres témoins.',
          en: 'His intuition might foil an ability that fools other witnesses.',
        },
      },
    ],
  },
  'bw-129': {
    video: 'Fb_2XIeJZfo',
    points: [
      {
        startSeconds: 21,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Les yeux d’Oito sont dessinés sans reflet.',
          en: 'Oito’s eyes lack highlights.',
        },
        reasoning: {
          fr: 'La chaîne lit ce choix comme un possible secret autour du bébé de substitution.',
          en: 'The channel reads this as a possible sign of a secret about the substitute baby.',
        },
      },
      {
        startSeconds: 32,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Le récit passe du visage d’Oito à Beyond et juxtapose leurs images.',
          en: 'The narrative cuts from Oito’s expression to Beyond and juxtaposes them.',
        },
        reasoning: {
          fr: 'Le montage suggérerait un lien avec Oito sans établir la paternité de Woble.',
          en: 'The edit may suggest a link to Oito without establishing Woble’s paternity.',
        },
      },
    ],
  },
  'bw-130': {
    video: 'wi2IcBp4yw0',
    points: [
      {
        startSeconds: 286,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les antennes de Black Voice disparaissent comme tirées par un fil.',
          en: 'The Black Voice antennas disappear as if drawn by a thread.',
        },
        reasoning: {
          fr: 'La vidéo soupçonne une récupération à distance par Machi.',
          en: 'The video suspects remote retrieval by Machi.',
        },
      },
      {
        startSeconds: 712,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Un faux Chrollo porte une antenne et reprend son apparence de spectateur.',
          en: 'A false Chrollo carries an antenna and reverts to a spectator.',
        },
        reasoning: {
          fr: 'Les combinaisons réelles diffèrent de celles que Hisoka avait déduites.',
          en: 'The actual combinations differ from Hisoka’s deductions.',
        },
      },
      {
        startSeconds: 827,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Préparer chaque double suppose plusieurs opérations successives.',
          en: 'Each double requires several operations.',
        },
        reasoning: {
          fr: 'Kortopi aurait pu produire les copies pendant que Chrollo les marquait et les commandait.',
          en: 'Kortopi might have copied spectators while Chrollo marked and commanded them.',
        },
      },
      {
        startSeconds: 881,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Plus de deux cents pantins apparaissent au lieu des quelques dizaines attendues.',
          en: 'Over two hundred puppets appear instead of a few dozen.',
        },
        reasoning: {
          fr: 'La chaîne juge ce volume incompatible avec une fabrication solitaire dans le temps imparti.',
          en: 'The channel doubts one person could produce so many in time.',
        },
      },
      {
        startSeconds: 1074,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Machi montre qu’elle a assisté au duel.',
          en: 'Machi indicates she watched the duel.',
        },
        reasoning: {
          fr: 'Sa présence renforce la lecture des antennes, sans prouver une intervention.',
          en: 'Her presence strengthens the antenna reading without proving intervention.',
        },
      },
    ],
  },
  'bw-131': {
    video: 'neFI6Ss5kyg',
    points: [
      {
        startSeconds: 28,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le nom et l’apparence de Marione évoquent une marionnette.',
          en: 'Marione’s name and appearance evoke a marionette.',
        },
        reasoning: {
          fr: 'Un opérateur extérieur pourrait ainsi rejoindre indirectement l’expédition.',
          en: 'An outside operator might indirectly join the expedition.',
        },
      },
      {
        startSeconds: 68,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Le nom pourrait être un leurre et Marione une personne réelle.',
          en: 'The name could be misdirection and Marione a real person.',
        },
        reasoning: {
          fr: 'L’apparence seule ne suffit pas à identifier un manipulateur.',
          en: 'Appearance alone cannot establish a controller.',
        },
      },
      {
        startSeconds: 330,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La vidéo situe Milluki en Manipulation près de la Spécialisation.',
          en: 'The video places Milluki in Manipulation near Specialization.',
        },
        reasoning: {
          fr: 'Ce profil rendrait plausible le contrôle d’une marionnette complexe.',
          en: 'This profile could fit control of a complex puppet.',
        },
      },
      {
        startSeconds: 1018,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Illumi et Zeno acceptent des missions autres que l’assassinat.',
          en: 'Illumi and Zeno take assignments beyond assassination.',
        },
        reasoning: {
          fr: 'Une infiltration ou une protection sous contrat conviendrait aux Zoldyck.',
          en: 'Infiltration or protection could fit a Zoldyck contract.',
        },
      },
      {
        startSeconds: 1258,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Une marionnette pourrait suivre Beyond sans révéler le commanditaire.',
          en: 'A puppet could track Beyond without exposing the client.',
        },
        reasoning: {
          fr: 'Milluki renseignerait Silva ou Zeno au lieu d’attaquer directement.',
          en: 'Milluki could inform Silva or Zeno instead of attacking directly.',
        },
      },
      {
        startSeconds: 1418,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'L’évaluation de Ging suppose un membre particulièrement fort.',
          en: 'Ging’s assessment suggests an unusually strong member.',
        },
        reasoning: {
          fr: 'La chaîne nuance cette objection en distinguant supériorité au sein du groupe et puissance absolue.',
          en: 'The channel distinguishes being strongest in the group from absolute power.',
        },
      },
      {
        startSeconds: 1739,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La distance complique le contrôle d’un double depuis le continent.',
          en: 'Distance complicates control of a proxy from home.',
        },
        reasoning: {
          fr: 'Si Milluki le dirige, la chaîne le cherche aussi en mer ou à la prochaine escale.',
          en: 'If Milluki is controlling it, the channel expects him at sea or at the next stop.',
        },
      },
    ],
  },
  'bw-134': {
    video: 'MiqHoO1sJ3A',
    points: [
      {
        startSeconds: 842,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le vainqueur concentre le Nen produit par le rituel.',
          en: 'The winner gathers the Nen generated by the ritual.',
        },
        reasoning: {
          fr: 'La chaîne voit dans cette réserve un intérêt pour l’expédition de Beyond.',
          en: 'The channel sees this reserve as useful for Beyond’s expedition.',
        },
      },
      {
        startSeconds: 1092,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Oito hésite sur les conditions de participation après les révélations de Longhi.',
          en: 'Oito hesitates over eligibility after Longhi’s revelations.',
        },
        reasoning: {
          fr: 'La chaîne soupçonne une filiation cachée qui contournerait les critères royaux.',
          en: 'The channel suspects concealed parentage that might bypass royal criteria.',
        },
      },
      {
        startSeconds: 1156,
        hypothesisId: 'claim',
        stance: 'alternative',
        premise: {
          fr: 'Oito se détourne de l’enfant, visiblement tendue.',
          en: 'Oito turns away from the child, visibly tense.',
        },
        reasoning: {
          fr: 'La vidéo hésite entre une contrainte imposée par Beyond et la culpabilité maternelle.',
          en: 'The video weighs coercion by Beyond against maternal guilt.',
        },
      },
      {
        startSeconds: 1210,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le projet de Beyond pourrait sacrifier Oito et Woble.',
          en: 'Beyond’s plan could sacrifice Oito and Woble.',
        },
        reasoning: {
          fr: 'La mission de Kurapika le placerait alors directement sur sa route.',
          en: 'Kurapika’s protection mission would put him directly in the way.',
        },
      },
    ],
  },
  'bw-135': {
    video: '44p03XHOaCs',
    points: [
      {
        startSeconds: 236,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Lizlo relie les ravisseurs de Meteor City aux anciens Hei-Ly.',
          en: 'Lizlo links the Meteor City kidnappers to the former Heil-Ly.',
        },
        reasoning: {
          fr: 'Cette piste fournirait un intermédiaire entre Sarasa et le milieu criminel de Kakin.',
          en: 'This offers an intermediary between Sarasa and Kakin’s underworld.',
        },
      },
      {
        startSeconds: 268,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Lizlo compare un visage du flashback à un homme du chapitre 348.',
          en: 'Lizlo compares a face in the flashback with a man from chapter 348.',
        },
        reasoning: {
          fr: 'La ressemblance supposée et le parrainage des Hei-Ly par le prince relieraient les deux milieux.',
          en: 'The proposed resemblance and the prince’s patronage of the Heil-Ly would connect both circles.',
        },
      },
      {
        startSeconds: 293,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Le prince collectionne des yeux écarlates et une tête attribuée à Pairo.',
          en: 'The prince collects Scarlet Eyes and a head attributed to Pairo.',
        },
        reasoning: {
          fr: 'Le réseau recherché par Chrollo pourrait croiser la quête de Kurapika.',
          en: 'The network Chrollo seeks might intersect with Kurapika’s quest.',
        },
      },
      {
        startSeconds: 466,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Selon les âges estimés, le prince aurait eu environ quatorze ou quinze ans à la mort de Sarasa.',
          en: 'On the estimated timeline the prince was about fourteen or fifteen when Sarasa died.',
        },
        reasoning: {
          fr: 'Lizlo doute qu’un adolescent ait alors dirigé les enlèvements.',
          en: 'Lizlo questions whether a teenager ran the kidnappings.',
        },
      },
      {
        startSeconds: 636,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'Uvogin peine à se souvenir du massacre malgré son aveu.',
          en: 'Uvogin struggles to recall the massacre despite admitting it.',
        },
        reasoning: {
          fr: 'Une vengeance personnelle pour Sheila aurait probablement laissé un souvenir plus net.',
          en: 'Personal revenge for Sheila would probably have been more memorable.',
        },
      },
    ],
  },
  'bw-136': {
    video: 'dJCBByUySJA',
    points: [
      {
        startSeconds: 39,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Benjamin envisage une capacité de Nen après le tir.',
          en: 'Benjamin considers a Nen ability after firing.',
        },
        reasoning: {
          fr: 'Le vainqueur apparent doute lui-même de la scène observée.',
          en: 'The apparent victor himself doubts what he saw.',
        },
      },
      {
        startSeconds: 130,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La marque de Theta dépendrait du pouvoir du prince.',
          en: 'Theta’s mark may depend on the prince’s power.',
        },
        reasoning: {
          fr: 'Son maintien après le tir constituerait un indice de survie indépendant des témoins.',
          en: 'Persistence after the shooting would suggest survival independently of witness accounts.',
        },
      },
      {
        startSeconds: 158,
        hypothesisId: 'claim',
        stance: 'objection',
        premise: {
          fr: 'La disparition de cette même marque serait observable.',
          en: 'The same mark could visibly disappear.',
        },
        reasoning: {
          fr: 'La chaîne y verrait au contraire un indice que Benjamin a réussi.',
          en: 'The channel would take that as evidence Benjamin succeeded.',
        },
      },
    ],
  },
  'bw-137': {
    video: 'FIJGilg88MA',
    points: [
      {
        startSeconds: 0,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'La chaîne cite une réponse de Togashi sur le sort commun de Kurapika et de la Brigade.',
          en: 'The channel cites a response by Togashi about Kurapika and the Troupe’s shared fate.',
        },
        reasoning: {
          fr: 'Elle y voit un indice de mortalité, sans précision sur la cause ni la date.',
          en: 'It reads this as a death clue without a specific cause or date.',
        },
      },
      {
        startSeconds: 230,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Chaque seconde d’Emperor Time coûte une heure de vie.',
          en: 'Each second of Emperor Time costs an hour of life.',
        },
        reasoning: {
          fr: 'Douze heures représentent près de cinq ans, avant même de compter Yorknew.',
          en: 'Twelve hours amount to almost five years before counting Yorknew.',
        },
      },
      {
        startSeconds: 250,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Les confrontations les plus exigeantes pourraient encore être à venir.',
          en: 'The most demanding encounters may still lie ahead.',
        },
        reasoning: {
          fr: 'De nouvelles activations cumuleraient leurs coûts avec les usages antérieurs.',
          en: 'Further activations would compound earlier costs.',
        },
      },
      {
        startSeconds: 745,
        hypothesisId: 'claim',
        stance: 'support',
        premise: {
          fr: 'Brigade et quatrième prince ramènent Kurapika à sa vengeance.',
          en: 'The Troupe and fourth prince renew Kurapika’s pursuit of vengeance.',
        },
        reasoning: {
          fr: 'La pression pourrait prolonger les activations sans permettre de dater sa mort.',
          en: 'The pressure could prolong activations without fixing when he dies.',
        },
      },
    ],
  },
  'silent-majority-kurapika': {
    video: 'YmuXNuEB_dM',
    points: [
      {
        startSeconds: 39,
        hypothesisId: 'operator',
        stance: 'support',
        premise: {
          fr: 'La voix intérieure emploierait une tournure masculine et la poupée occuperait le centre de la zone d’action.',
          en: 'The inner voice uses apparently masculine phrasing and the doll appears central to the attack radius.',
        },
        reasoning: {
          fr: 'OneEyedKing réduit sa liste à partir du langage et de la distance à la poupée.',
          en: 'OneEyedKing narrows the list using language and distance to the doll.',
        },
      },
      {
        startSeconds: 187,
        hypothesisId: 'operator',
        stance: 'objection',
        premise: {
          fr: 'Kurapika et Babimyna cherchent eux-mêmes l’opérateur dans la salle.',
          en: 'Kurapika and Babimyna are trying to locate the operator in the room.',
        },
        reasoning: {
          fr: 'OneEyedKing les exclut de sa liste. Il ne défend pas la culpabilité de Kurapika.',
          en: 'OneEyedKing eliminates both rather than accusing Kurapika.',
        },
      },
      {
        startSeconds: 332,
        hypothesisId: 'operator',
        stance: 'objection',
        premise: {
          fr: 'Barrigen appartient à la garde de Marayam.',
          en: 'Barrigen guards Marayam.',
        },
        reasoning: {
          fr: 'Viser un collègue rend un suspect du même camp moins probable, sauf diversion.',
          en: 'Attacking a colleague weighs against a suspect from his camp unless it is misdirection.',
        },
      },
      {
        startSeconds: 379,
        hypothesisId: 'operator',
        stance: 'alternative',
        premise: {
          fr: 'Le garde de Luzurus reste remarquablement calme pendant les attaques.',
          en: 'Luzurus’s guard remains conspicuously calm during the attacks.',
        },
        reasoning: {
          fr: 'OneEyedKing privilégie ce garde et garde celui de Sale-Sale comme autre possibilité.',
          en: 'OneEyedKing favors that guard while retaining Sale-Sale’s guard as another possibility.',
        },
      },
    ],
  },
}

export function withVideoPassages(theory: Theory): Theory {
  const item = Object.hasOwn(passages, theory.id) ? passages[theory.id] : undefined
  if (!item) return theory
  const [first, ...later] = theory.versions
  const sourceUrl = 'https://www.youtube.com/watch?v=' + item.video
  const sourceArguments: SourceArgument[] = item.points.map(({ startSeconds, ...point }) => ({
    ...point,
    id: 'yt-' + startSeconds,
    sourceUrl,
    passage: { kind: 'transcript', startSeconds },
  }))
  const sources = first.sources.map((source) =>
    source.url !== sourceUrl
      ? source
      : {
          ...source,
          credit: {
            fr: 'Sous-titres automatiques YouTube · passages sélectionnés',
            en: 'Transcript via YouTube auto-captions · selected passages',
          },
        },
  )
  return {
    ...theory,
    versions: [
      {
        ...first,
        sources,
        sourceArguments: [...(first.sourceArguments ?? []), ...sourceArguments],
      },
      ...later,
    ],
  }
}
