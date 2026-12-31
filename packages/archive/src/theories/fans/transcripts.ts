import { fanTheory } from './entry'

const video110 = {
  platform: 'YouTube',
  author: 'NewWorldReview',
  published: '2021-01-06',
  url: 'https://www.youtube.com/watch?v=y2mQ7R68Tow',
  originalTitle: 'The Feitan Zoldyck Theory Explained | New World Review',
} as const

const video114 = {
  platform: 'YouTube',
  author: 'NewWorldReview',
  published: '2022-10-28',
  url: 'https://www.youtube.com/watch?v=GDW81eoI4Ho',
  originalTitle: "Beyond Netero's BIG SECRET",
} as const

export const transcripts = [
  fanTheory(
    {
      id: 'bw-110',
      chapter: 390,
      actors: ['feitan-portor', 'kalluto-zoldyck'],
      title: {
        fr: 'Feitan serait le fils de Kikyo avant son mariage avec Silva',
        en: 'Feitan could be Kikyo’s son from before her marriage to Silva',
      },
      summary: {
        fr: 'Dans la première variante, Kikyo aurait laissé son fils à Meteor City en partant avec Silva. Feitan partagerait sa mère avec Kalluto.',
        en: 'In the first scenario, Kikyo left her son in Meteor City when she joined Silva. Feitan and Kalluto would share a mother.',
      },
      test: {
        fr: 'Un souvenir de Kikyo la montre-t-il avec Feitan avant son mariage ?',
        en: 'Does a memory place Kikyo with Feitan before her marriage?',
      },
      source: {
        ...video110,
        credit: {
          fr: 'Transcription via PickScribe · 08:53',
          en: 'Transcript via PickScribe · 08:53',
        },
      },
    },
    { fr: 'Feitan et les Zoldyck', en: 'Feitan and the Zoldycks' },
  ),
  fanTheory(
    {
      id: 'bw-111',
      chapter: 390,
      actors: ['feitan-portor', 'kalluto-zoldyck'],
      title: {
        fr: 'Feitan serait le premier fils de Silva et d’une autre femme',
        en: 'Feitan might be Silva’s first son by another woman',
      },
      summary: {
        fr: 'L’autre variante fait de Silva le parent commun. Il aurait laissé son premier fils à Meteor City avant de fonder une famille avec Kikyo.',
        en: 'The alternative makes Silva the shared parent. He would have left his first son in Meteor City before starting a family with Kikyo.',
      },
      test: {
        fr: 'Silva reconnaît-il un fils né avant sa rencontre avec Kikyo ?',
        en: 'Does Silva acknowledge a son born before he met Kikyo?',
      },
      source: {
        ...video110,
        credit: {
          fr: 'Transcription via PickScribe · 09:08',
          en: 'Transcript via PickScribe · 09:08',
        },
      },
    },
    { fr: 'Feitan et les Zoldyck', en: 'Feitan and the Zoldycks' },
  ),
  fanTheory(
    {
      id: 'bw-112',
      chapter: 390,
      actors: ['kalluto-zoldyck', 'feitan-portor'],
      title: {
        fr: 'Kalluto aurait rejoint la Brigade pour retrouver Feitan',
        en: 'Kalluto might have joined the Troupe to reclaim Feitan',
      },
      summary: {
        fr: 'Le frère que Kalluto veut ramener serait Feitan. Cette lecture reste possible dans les deux scénarios de demi-fraternité.',
        en: 'The brother Kalluto wants to bring back would be Feitan. Either half-sibling scenario could explain the motive.',
      },
      test: {
        fr: 'Kalluto nomme-t-il Feitan lorsqu’il explique sa mission ?',
        en: 'Does Kalluto name Feitan when explaining his mission?',
      },
      source: {
        ...video110,
        credit: {
          fr: 'Transcription via PickScribe · 09:49',
          en: 'Transcript via PickScribe · 09:49',
        },
      },
    },
    { fr: 'Feitan et les Zoldyck', en: 'Feitan and the Zoldycks' },
  ),
  fanTheory(
    {
      id: 'bw-113',
      chapter: 390,
      actors: ['feitan-portor', 'kalluto-zoldyck'],
      title: {
        fr: 'Togashi aurait abandonné une première version de la famille Zoldyck',
        en: 'Togashi may have revised an early plan for the Zoldyck family',
      },
      summary: {
        fr: 'NewWorldReview envisage que Feitan ait été le frère mystérieux imaginé en 2005, puis que Togashi ait changé de direction avant la présentation d’Alluka en 2011.',
        en: 'NewWorldReview suggests Feitan may have been the intended mystery sibling in 2005 before plans changed by Alluka’s introduction in 2011.',
      },
      test: {
        fr: 'Un brouillon daté ou un commentaire de Togashi atteste-t-il ce changement ?',
        en: 'Does a dated draft or comment by Togashi document the change?',
      },
      source: {
        ...video110,
        credit: {
          fr: 'Transcription via PickScribe · 11:37',
          en: 'Transcript via PickScribe · 11:37',
        },
      },
    },
    { fr: 'Feitan et les Zoldyck', en: 'Feitan and the Zoldycks' },
  ),
  fanTheory(
    {
      id: 'bw-114',
      chapter: 391,
      actors: ['beyond-netero'],
      title: {
        fr: 'Beyond aurait maîtrisé la maladie de Zobae grâce au Nen',
        en: 'Beyond might have contained the Zobae disease through Nen',
      },
      summary: {
        fr: 'Beyond aurait été contaminé pendant son expédition et aurait conservé sa personnalité. Sa longévité expliquerait sa patience face à des décennies d’attente.',
        en: 'Beyond may have been infected on his expedition yet retained his identity. An extended lifespan would explain his willingness to wait decades.',
      },
      test: {
        fr: 'Des examens révèlent-ils Zobae chez Beyond malgré sa lucidité ?',
        en: 'Do tests reveal Zobae in Beyond despite his mental clarity?',
      },
      source: {
        ...video114,
        credit: {
          fr: 'Transcription via PickScribe · 05:28',
          en: 'Transcript via PickScribe · 05:28',
        },
      },
    },
    { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
  ),
  fanTheory(
    {
      id: 'bw-115',
      chapter: 391,
      actors: ['beyond-netero'],
      title: {
        fr: 'Beyond et Pariston auraient provoqué la crise des Fourmis-Chimères',
        en: 'Beyond and Pariston might have engineered the Chimera Ant crisis',
      },
      summary: {
        fr: 'Beyond aurait rapporté des Fourmis du Continent obscur. Avec Pariston, il aurait organisé la crise qui placerait Isaac face à un adversaire mortel.',
        en: 'Beyond could have brought ants back from the Dark Continent and worked with Pariston to confront Isaac with a deadly opponent.',
      },
      test: {
        fr: 'Un lien documenté relie-t-il la colonie à l’expédition de Beyond ?',
        en: 'Can the colony be traced to Beyond’s expedition?',
      },
      source: {
        ...video114,
        credit: {
          fr: 'Transcription via PickScribe · 06:42',
          en: 'Transcript via PickScribe · 06:42',
        },
      },
    },
    { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
  ),
  fanTheory(
    {
      id: 'bw-116',
      chapter: 391,
      actors: ['beyond-netero', 'nasubi-hui-guo-rou'],
      title: {
        fr: 'Beyond et Nasubi auraient préparé la Révolution silencieuse',
        en: 'Beyond and Nasubi may have planned the Silent Revolution',
      },
      summary: {
        fr: 'Le changement de nom de Kakin aurait permis de contester les engagements internationaux de l’ancien régime et d’ouvrir la voie au voyage de Beyond.',
        en: 'Kakin’s change of name could have enabled a challenge to the former regime’s international commitments, clearing the way for Beyond’s voyage.',
      },
      test: {
        fr: 'Les deux hommes avaient-ils discuté de cette échappatoire avant la réforme ?',
        en: 'Did the pair discuss this loophole before the reform?',
      },
      source: {
        ...video114,
        credit: {
          fr: 'Transcription via PickScribe · 08:49',
          en: 'Transcript via PickScribe · 08:49',
        },
      },
    },
    { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
  ),
  fanTheory(
    {
      id: 'bw-117',
      chapter: 391,
      actors: ['beyond-netero', 'nasubi-hui-guo-rou'],
      title: {
        fr: 'Beyond aurait aidé Nasubi à remporter sa succession',
        en: 'Beyond could have helped Nasubi win his succession contest',
      },
      summary: {
        fr: 'En échange de son aide pour accéder au trône, Beyond aurait obtenu de Nasubi une promesse de réforme de Kakin.',
        en: 'In return for help securing the throne, Nasubi may have promised Beyond that he would reform Kakin.',
      },
      test: {
        fr: 'Un récit du couronnement révèle-t-il un service rendu par Beyond ?',
        en: 'Does an account of the coronation reveal assistance from Beyond?',
      },
      source: {
        ...video114,
        credit: {
          fr: 'Transcription via PickScribe · 08:49',
          en: 'Transcript via PickScribe · 08:49',
        },
      },
    },
    { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
  ),
  fanTheory(
    {
      id: 'bw-118',
      chapter: 391,
      actors: ['beyond-netero'],
      title: {
        fr: 'Isaac aurait lancé un dernier défi à Beyond en lui interdisant le voyage',
        en: 'Isaac’s travel ban may have been a final challenge to Beyond',
      },
      summary: {
        fr: 'L’interdiction valable du vivant d’Isaac aurait incité Beyond à trouver un adversaire capable d’offrir à son père le combat de sa vie.',
        en: 'The ban lasting until Isaac’s death might have encouraged Beyond to find an opponent who could give his father the fight of a lifetime.',
      },
      test: {
        fr: 'Isaac a-t-il présenté cet interdit comme une invitation à le défier ?',
        en: 'Did Isaac frame the ban as an invitation to challenge him?',
      },
      source: {
        ...video114,
        credit: {
          fr: 'Transcription via PickScribe · 10:10',
          en: 'Transcript via PickScribe · 10:10',
        },
      },
    },
    { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
  ),
  fanTheory(
    {
      id: 'bw-119',
      chapter: 391,
      actors: ['beyond-netero'],
      title: {
        fr: 'Beyond aurait favorisé la nomination de Pariston à la vice-présidence',
        en: 'Beyond might have helped Pariston become vice chairman',
      },
      summary: {
        fr: 'Pariston aurait occupé Isaac avec leurs affrontements politiques en attendant qu’un adversaire plus redoutable soit prêt.',
        en: 'Pariston would have kept Isaac occupied with political battles while a more formidable challenger emerged.',
      },
      test: {
        fr: 'Une intervention de Beyond précède-t-elle le choix du vice-président ?',
        en: 'Did Beyond intervene in the selection of the vice chairman?',
      },
      source: {
        ...video114,
        credit: {
          fr: 'Transcription via PickScribe · 10:24',
          en: 'Transcript via PickScribe · 10:24',
        },
      },
    },
    { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
  ),
  fanTheory(
    {
      id: 'bw-120',
      chapter: 391,
      actors: ['beyond-netero', 'nasubi-hui-guo-rou'],
      title: {
        fr: 'Beyond aurait voulu la succession à bord pour faciliter son évasion',
        en: 'Beyond may have encouraged an onboard contest to cover his escape',
      },
      summary: {
        fr: 'Beyond aurait encouragé Nasubi à réunir les princes pendant la traversée. Leur conflit détournerait l’attention de ses gardiens au moment de sa fuite.',
        en: 'Beyond may have encouraged Nasubi to gather the princes at sea. Their conflict would distract his guards during an escape.',
      },
      test: {
        fr: 'Beyond a-t-il influencé le choix du navire comme lieu du rituel ?',
        en: 'Did Beyond influence the choice of the ship as the ritual site?',
      },
      source: {
        ...video114,
        credit: {
          fr: 'Transcription via PickScribe · 11:52',
          en: 'Transcript via PickScribe · 11:52',
        },
      },
    },
    { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
  ),
  fanTheory(
    {
      id: 'bw-121',
      chapter: 391,
      actors: ['beyond-netero', 'chrollo-lucilfer'],
      title: {
        fr: 'Beyond aurait attiré la Brigade sur le Black Whale',
        en: 'Beyond might have lured the Troupe aboard the Black Whale',
      },
      summary: {
        fr: 'Dans cette piste très spéculative, les promesses publiques de richesses visaient aussi à inciter les Araignées à embarquer pour accroître le désordre.',
        en: 'In this speculative reading, public promises of riches were also bait to draw the Spiders aboard and increase the chaos.',
      },
      test: {
        fr: 'Un échange révèle-t-il que Beyond comptait sur la présence des voleurs ?',
        en: 'Does an exchange show Beyond was counting on the thieves’ presence?',
      },
      source: {
        ...video114,
        credit: {
          fr: 'Transcription via PickScribe · 12:30',
          en: 'Transcript via PickScribe · 12:30',
        },
      },
    },
    { fr: 'Beyond et le Continent obscur', en: 'Beyond and the Dark Continent' },
  ),
]
