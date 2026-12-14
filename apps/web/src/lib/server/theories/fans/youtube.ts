import { fanTheory, type FanEntry } from './entry'
import { yollix } from './yollix'
import { transcripts } from './transcripts'
import { videoNotes } from './videoNotes'
import { videoChapters } from './videoChapters'

const gouste: FanEntry['source'] = {
  platform: 'YouTube',
  author: 'Gouste',
  credit: {
    fr: 'Description YouTube · transcription indisponible',
    en: 'YouTube description · transcript unavailable',
  },
  published: '2026-02-24',
  url: 'https://www.youtube.com/watch?v=CXeJp3yCYxE',
  originalTitle: 'Kuroro must sacrifice the Phantom Troupe. | Hunter x Hunter',
}

const troupe = { fr: 'Brigade et Hisoka', en: 'The Phantom Troupe and Hisoka' }

export const youtubeTheories = [
  ...videoNotes,
  ...yollix,
  ...transcripts,
  ...videoChapters,
  fanTheory(
    {
      id: 'bw-085',
      chapter: 390,
      actors: ['beyond-netero', 'kurapika'],
      title: {
        fr: 'Hunter × Hunter pourrait se terminer après le Black Whale',
        en: 'Hunter × Hunter could end after the Black Whale voyage',
      },
      summary: {
        fr: 'Nrick21 envisage la fin du manga à l’issue de la traversée. Dans ce scénario, quelle place resterait-il pour la découverte du Continent obscur ?',
        en: 'Nrick21 considers an ending after the voyage. How much room would that leave for the exploration of the Dark Continent?',
      },
      test: {
        fr: 'Un arc complet d’exploration commence-t-il après la traversée ?',
        en: 'Does a full exploration arc begin after the voyage?',
      },
      source: {
        platform: 'YouTube',
        author: 'Nrick21',
        published: '2021-06-30',
        credit: {
          fr: 'Titre et description YouTube · transcription indisponible',
          en: 'YouTube title and description · transcript unavailable',
        },
        url: 'https://www.youtube.com/watch?v=H6gFmmJGBeA',
        originalTitle:
          'Théorie - La fin de Hunter X Hunter : Allons nous découvrir le Dark Continent',
      },
    },
    { fr: 'Destination du Black Whale', en: 'The Black Whale’s destination' },
  ),
  fanTheory(
    {
      id: 'bw-086',
      chapter: 390,
      actors: ['feitan-portor'],
      title: {
        fr: 'Feitan pourrait faire partie de la famille Zoldyck',
        en: 'Feitan could be a member of the Zoldyck family',
      },
      summary: {
        fr: 'NewWorldReview juge peu probable que Feitan soit le fils de Silva et de Kikyo ensemble. La chaîne envisage plutôt un demi-frère des enfants Zoldyck, par leur père ou par leur mère.',
        en: 'NewWorldReview doubts that Silva and Kikyo had Feitan together. The channel explores whether he could be a half-brother through either parent.',
      },
      test: {
        fr: 'Un membre de la famille reconnaît-il explicitement cette parenté ?',
        en: 'Does a family member explicitly acknowledge this relationship?',
      },
      source: {
        platform: 'YouTube',
        author: 'NewWorldReview',
        published: '2021-01-06',
        url: 'https://www.youtube.com/watch?v=y2mQ7R68Tow',
        originalTitle: 'The Feitan Zoldyck Theory Explained | New World Review',
        credit: {
          fr: 'Transcription via PickScribe · 08:34',
          en: 'Transcript via PickScribe · 08:34',
        },
      },
    },
    troupe,
  ),
  fanTheory(
    {
      id: 'bw-087',
      chapter: 410,
      actors: ['chrollo-lucilfer', 'hisoka'],
      title: {
        fr: 'Chrollo devrait sacrifier la Brigade pour survivre',
        en: 'Chrollo may have to sacrifice the Troupe to survive',
      },
      summary: {
        fr: 'Gouste inverse le dilemme de l’Araignée. Le chef est censé être remplaçable, mais la quête des trésors de Kakin pourrait lui imposer de choisir sa propre survie aux dépens du groupe.',
        en: 'Gouste turns the Spider’s dilemma around. Its head is supposed to be replaceable, yet the hunt for Kakin’s treasures could force Chrollo to choose his own survival at the group’s expense.',
      },
      test: {
        fr: 'Chrollo renonce-t-il délibérément à sauver la Brigade pour rester en vie ?',
        en: 'Does Chrollo deliberately give up saving the Troupe to stay alive?',
      },
      source: gouste,
    },
    troupe,
  ),
  fanTheory(
    {
      id: 'bw-088',
      chapter: 410,
      actors: ['chrollo-lucilfer', 'kurapika', 'prince-tserriednich'],
      title: {
        fr: 'Chrollo aurait besoin de s’allier à Kurapika',
        en: 'Chrollo may need an alliance with Kurapika',
      },
      summary: {
        fr: 'Dans le scénario de Gouste, la survie de Chrollo dépendrait aussi de la coopération de Kurapika. Le rôle du quatrième prince pourrait rapprocher les deux ennemis.',
        en: 'In Gouste’s scenario, Chrollo would also need Kurapika’s cooperation to survive. The fourth prince could bring the two enemies together.',
      },
      test: {
        fr: 'Les deux ennemis conviennent-ils d’un objectif et d’un plan communs ?',
        en: 'Do the two enemies agree on a shared objective and a plan?',
      },
      source: gouste,
    },
    troupe,
  ),
  fanTheory(
    {
      id: 'bw-089',
      chapter: 410,
      actors: ['chrollo-lucilfer', 'prince-tserriednich'],
      title: {
        fr: 'Chrollo et Tserriednich finiraient par s’affronter',
        en: 'Chrollo and Tserriednich are heading for a showdown',
      },
      summary: {
        fr: 'The Hunter Society prévoit un duel entre le chef de la Brigade et le quatrième prince. L’hypothèse porte sur leur affrontement et laisse ouverte la question du vainqueur.',
        en: 'The Hunter Society predicts a duel between the Troupe’s leader and the fourth prince. This prediction leaves the winner open.',
      },
      test: {
        fr: 'Les deux hommes s’affrontent-ils directement à bord ?',
        en: 'Do the two fight each other directly aboard the ship?',
      },
      source: {
        platform: 'YouTube',
        author: 'The Hunter Society',
        published: '2026-03-09',
        credit: {
          fr: 'Titre et description YouTube · transcription indisponible',
          en: 'YouTube title and description · transcript unavailable',
        },
        url: 'https://www.youtube.com/watch?v=02EX3MqBZ1Y',
        originalTitle: 'Chrollo vs Tserriednich is Inevitable',
      },
    },
    troupe,
  ),
  fanTheory(
    {
      id: 'bw-090',
      chapter: 420,
      actors: ['prince-luzurus', 'prince-halkenburg'],
      title: {
        fr: 'Halkenburg se cacherait sous l’identité de Luzurus',
        en: 'Luzurus could actually be Halkenburg',
      },
      summary: {
        fr: 'The Hunter Society examine l’idée que le prince identifié comme Luzurus soit en réalité Halkenburg. La fiche laisse ouvert le mécanisme de cette substitution.',
        en: 'The Hunter Society examines the possibility that the prince identified as Luzurus is actually Halkenburg. The mechanism behind the proposed substitution remains open.',
      },
      test: {
        fr: 'Un témoin peut-il identifier la conscience qui agit sous les traits de Luzurus ?',
        en: 'Can a witness identify the consciousness acting as Luzurus?',
      },
      source: {
        platform: 'YouTube',
        author: 'The Hunter Society',
        published: '2026-09-01',
        credit: {
          fr: 'Titre et description YouTube · transcription indisponible',
          en: 'YouTube title and description · transcript unavailable',
        },
        url: 'https://www.youtube.com/watch?v=J2YxNr25a-I',
        originalTitle: 'Prince Luzurus is Actually Halkenburg, Explained!',
      },
    },
    { fr: 'Halkenburg et Benjamin', en: 'Halkenburg and Benjamin' },
  ),
  fanTheory(
    {
      id: 'bw-091',
      chapter: 416,
      actors: ['prince-tserriednich', 'prince-benjamin'],
      title: {
        fr: 'La mort apparente de Tserriednich pourrait le rapprocher du trône',
        en: 'Tserriednich’s apparent death could bring him closer to the throne',
      },
      summary: {
        fr: 'Yollix demande si mourir pourrait constituer une étape vers le pouvoir. Appliquée au quatrième prince, cette lecture donnerait un avantage politique à sa mort apparente sous la loi martiale.',
        en: 'Yollix asks whether death could be a step toward the throne. Applied to the fourth prince, this reading gives his apparent death under martial law a political purpose.',
      },
      test: {
        fr: 'Le prince exploite-t-il l’annonce de sa mort pour écarter un rival ?',
        en: 'Does the prince use reports of his death to eliminate a rival?',
      },
      source: {
        platform: 'YouTube',
        author: 'Yollix',
        published: '2026-08-02',
        url: 'https://www.youtube.com/watch?v=Yy0LdM_ftIY',
        originalTitle: 'MOURIR POUR RÉGNER ? | HxH 416',
        credit: {
          fr: 'Lecture éditoriale de la question posée dans la description',
          en: 'Editorial reading of the question in the video description',
        },
      },
    },
    { fr: 'Tserriednich et Theta', en: 'Tserriednich and Theta' },
  ),
  fanTheory(
    {
      id: 'bw-092',
      chapter: 416,
      actors: ['beyond-netero'],
      title: {
        fr: 'Beyond disposerait d’alliés secrets dans la guerre de succession',
        en: 'Beyond may have hidden allies in the succession contest',
      },
      summary: {
        fr: 'À 36 min 19, Yollix ouvre un volet sur les soutiens cachés de Beyond. La question est de savoir qui agirait de concert avec lui en marge de ses alliances déclarées.',
        en: 'At 36:19, Yollix turns to Beyond’s hidden allies. Who might be coordinating with him outside his declared partnerships?',
      },
      test: {
        fr: 'Un échange révèle-t-il un accord secret antérieur à une intervention dans la succession ?',
        en: 'Does an exchange reveal a secret agreement preceding an intervention in the contest?',
      },
      source: {
        platform: 'YouTube',
        author: 'Yollix',
        published: '2026-07-28',
        credit: {
          fr: 'Titre et description YouTube · transcription indisponible',
          en: 'YouTube title and description · transcript unavailable',
        },
        url: 'https://www.youtube.com/watch?v=Vjh3Y3ucNPY',
        originalTitle: 'LE PLAN ULTIME DE BEYOND NÉTÉRO',
      },
    },
    { fr: 'Beyond et les lignées', en: 'Beyond and the royal bloodlines' },
  ),
]
