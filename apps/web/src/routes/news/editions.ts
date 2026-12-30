import type { Locale } from '$lib/i18n/config'

export const sections = ['chapters', 'studio', 'books'] as const
export type Section = (typeof sections)[number]
type Copy = { title: string; lead: string; body: string }
export type Source = { name: string; href: string; lang: 'fr' | 'en' | 'ja' }
export type Brief = {
  slug: string
  date: string
  section: Section
  image: 'crossing' | 'ink' | 'press' | 'ocean'
  sources: Source[]
} & Record<Locale, Copy>

const kana39: Source = {
  name: 'Kana',
  href: 'https://www.kana.fr/produit/hunter-x-hunter-t39/',
  lang: 'fr',
}
const jump39: Source = {
  name: 'Shueisha',
  href: 'https://www.shonenjump.com/j/rensai/_list/hunter/',
  lang: 'ja',
}
const viz: Source = {
  name: 'VIZ',
  href: 'https://www.viz.com/shonenjump/chapters/hunter-x-hunter?locale=en',
  lang: 'en',
}
const jump420: Source = {
  name: 'ORICON NEWS',
  href: 'https://www.oricon.co.jp/news/2478698/full/',
  lang: 'ja',
}
const kana38: Source = {
  name: 'Kana',
  href: 'https://www.kana.fr/produit/hunter-x-hunter-t38/',
  lang: 'fr',
}
const collector: Source = {
  name: 'Kana',
  href: 'https://www.kana.fr/annonce-hunter-x-hunter-38-collector-tome-0/',
  lang: 'fr',
}

// The archive includes the author's Japanese text, the original link and a translation.
// No embedded social posts, trackers or network requests at page load.
function manuscript(post: string): Source {
  return { name: 'Yoshihiro Togashi', href: 'https://hxhstatus.com/updates/' + post, lang: 'ja' }
}

// Publication dates are calendar dates in the publisher's market. Keep the newest first.
export const editions: Brief[] = [
  {
    slug: 'kana-39',
    date: '2026-12-04',
    section: 'books',
    image: 'crossing',
    sources: [kana39, jump39],
    fr: {
      title: 'Le tome 39 débarque en France',
      lead: 'Cinq mois après sa sortie au Japon, le nouveau tome de Hunter × Hunter arrive en librairie chez Kana.',
      body: 'Rodolphe Gicquel signe la traduction française de ce volume de 208 pages. Pour le retrouver en librairie ou en bibliothèque, sa référence est le 9782505140023. Kana propose aussi de feuilleter les premières pages en ligne.',
    },
    en: {
      title: 'Volume 39 arrives in France',
      lead: 'Five months after its Japanese release, the new volume of Hunter × Hunter reaches French bookshops through Kana.',
      body: 'Rodolphe Gicquel translated the 208-page volume into French. Booksellers and libraries can find this edition under ISBN 9782505140023. Kana also offers a preview of the opening pages online.',
    },
  },
  {
    slug: 'togashi-430',
    date: '2026-10-26',
    section: 'studio',
    image: 'ink',
    sources: [manuscript('2114721597701734828'), manuscript('2110501264543109360'), jump420],
    fr: {
      title: 'Togashi a terminé le manuscrit du chapitre 430',
      lead: 'Douze jours après le chapitre 429, Yoshihiro Togashi annonce avoir bouclé le manuscrit du 430.',
      body: 'La fiche photographiée par le mangaka indique 19 pages. Pour connaître la date du prochain chapitre à lire, il faudra une annonce du Weekly Shonen Jump. Le magazine l’a précisé à la fin du chapitre 420.',
    },
    en: {
      title: 'Togashi finishes the manuscript for chapter 430',
      lead: 'Twelve days after finishing chapter 429, Yoshihiro Togashi reports that the manuscript for chapter 430 is complete.',
      body: 'The sheet in the artist’s photo lists 19 pages. Readers still need a separate announcement from Weekly Shonen Jump for the release date. The magazine explained this at the end of chapter 420.',
    },
  },
  {
    slug: 'jump-420',
    date: '2026-09-07',
    section: 'chapters',
    image: 'ocean',
    sources: [jump420, viz],
    fr: {
      title: 'Après le chapitre 420, quand lira-t-on la suite ?',
      lead: 'Le Weekly Shonen Jump publie le dixième chapitre de l’été. La date de parution du 421 reste à confirmer.',
      body: 'La série de dix chapitres a commencé le 29 juin au Japon avec le 411. Au bas du 420, la rédaction précise qu’elle annoncera la suite dans le magazine dès que le calendrier sera fixé. VIZ date sa version anglaise du 6 septembre, la veille de la parution japonaise.',
    },
    en: {
      title: 'What comes after chapter 420?',
      lead: 'Weekly Shonen Jump has published the tenth chapter of the summer. The magazine will announce the next release date separately.',
      body: 'The ten-chapter run began with chapter 411 on June 29 in Japan. A note at the end of chapter 420 says the magazine will share a date once the schedule is set. VIZ lists the English edition on September 6, one day ahead of the Japanese issue.',
    },
  },
  {
    slug: 'jump-39',
    date: '2026-07-03',
    section: 'books',
    image: 'press',
    sources: [
      jump39,
      {
        name: 'MANTANWEB',
        href: 'https://mantan-web.jp/article/20260629dog00m200044000a.html',
        lang: 'ja',
      },
      jump420,
    ],
    fr: {
      title: 'Hunter × Hunter dépasse les 100 millions d’exemplaires',
      lead: 'La série franchit ce cap avec la sortie du tome 39 au Japon, près de deux ans après le précédent volume.',
      body: 'Ce chiffre cumule les exemplaires en circulation depuis le début de la série en 1998, éditions numériques comprises. Shueisha propose un extrait du tome 39 en japonais sur le site du Jump.',
    },
    en: {
      title: 'Hunter × Hunter passes 100 million copies in circulation',
      lead: 'The series reaches the milestone as volume 39 debuts in Japan, almost two years after the previous volume.',
      body: 'The total counts copies in circulation since the series began in 1998, including digital editions. Shueisha has made a Japanese preview of volume 39 available through the Jump website.',
    },
  },
  {
    slug: 'jump-411',
    date: '2026-06-29',
    section: 'chapters',
    image: 'ocean',
    sources: [
      {
        name: 'MANTANWEB',
        href: 'https://mantan-web.jp/article/20260621dog00m200023000a.html',
        lang: 'ja',
      },
      viz,
    ],
    fr: {
      title: 'Le chapitre 411 marque le retour dans le Jump',
      lead: 'Après un an et demi d’attente, Hunter × Hunter revient dans le numéro 31 du Weekly Shonen Jump.',
      body: 'Le dernier chapitre de la précédente série de parutions, le 410, remontait à décembre 2024. Le catalogue anglophone de VIZ permet de retrouver les deux chapitres consécutifs et leurs dates de sortie.',
    },
    en: {
      title: 'Chapter 411 brings the series back to Jump',
      lead: 'After a year and a half away, Hunter × Hunter returns in issue 31 of Weekly Shonen Jump.',
      body: 'Chapter 410, the end of the previous run, came out in December 2024. The English-language VIZ catalog lists the two consecutive chapters and their release dates.',
    },
  },
  {
    slug: 'togashi-431',
    date: '2026-06-14',
    section: 'studio',
    image: 'ink',
    sources: [manuscript('2066167513214505229')],
    fr: {
      title: 'Togashi finit d’encrer les personnages du chapitre 431',
      lead: 'Yoshihiro Togashi a fini de repasser à l’encre les personnages du chapitre 431.',
      body: 'Le mangaka précise quelle partie du dessin il vient d’achever. Son message ne donne aucune indication sur l’avancement des décors ni sur la date de remise du chapitre complet.',
    },
    en: {
      title: 'Character inking is complete for chapter 431',
      lead: 'Yoshihiro Togashi has finished inking the characters in chapter 431.',
      body: 'The artist singles out one stage of the drawing process. The post does not say how far along the backgrounds are or when he expects to deliver the finished chapter.',
    },
  },
  {
    slug: 'togashi-421',
    date: '2026-05-26',
    section: 'studio',
    image: 'ink',
    sources: [manuscript('2059299316800569524')],
    fr: {
      title: 'Le manuscrit du chapitre 421 est prêt',
      lead: 'Yoshihiro Togashi annonce avoir achevé les planches du chapitre 421.',
      body: 'L’auteur accompagne son message d’une photo de son travail. Il y indique le numéro du chapitre et l’étape atteinte. La rédaction du Jump annoncera séparément la date à laquelle le public pourra le lire.',
    },
    en: {
      title: 'The manuscript for chapter 421 is ready',
      lead: 'Yoshihiro Togashi reports that he has completed the pages for chapter 421.',
      body: 'The artist shared a photograph of his work alongside the chapter number and production milestone. The editors at Jump will announce the publication date separately.',
    },
  },
  {
    slug: 'viz-38',
    date: '2026-01-06',
    section: 'books',
    image: 'press',
    sources: [
      {
        name: 'VIZ',
        href: 'https://www.viz.com/manga-books/manga/hunter-x-hunter-volume-38-0/product/8650',
        lang: 'en',
      },
      kana38,
    ],
    fr: {
      title: 'Le tome 38 paraît en anglais chez VIZ',
      lead: 'Six mois après la sortie française, VIZ publie les 208 pages du tome 38 en anglais.',
      body: 'Le volume rejoint la collection Shonen Jump de l’éditeur américain. Sa fiche rassemble un extrait en anglais, les références du livre papier et un accès à l’édition numérique.',
    },
    en: {
      title: 'VIZ releases volume 38 in English',
      lead: 'Six months after its French release, the 208-page volume arrives in English.',
      body: 'The book joins the US publisher’s Shonen Jump imprint. Its catalog page includes an English preview, paperback details and a link to the digital edition.',
    },
  },
  {
    slug: 'kana-38',
    date: '2025-07-04',
    section: 'books',
    image: 'crossing',
    sources: [kana38, collector],
    fr: {
      title: 'Le tome 0 accompagne le collector du tome 38',
      lead: 'Kana propose le tome 38 en édition classique et en version collector avec un second livre.',
      body: 'Le second livre est le tome 0. En 2013, seuls les spectateurs japonais du film Phantom Rouge pouvaient le recevoir en salle. Kana l’a inclus dans l’édition collector française.',
    },
    en: {
      title: 'Volume 0 joins the French collector’s edition of volume 38',
      lead: 'Kana releases a standard volume 38 alongside a two-book collector’s set.',
      body: 'The second book is volume 0. In 2013, Japanese moviegoers received it at screenings of Phantom Rouge. Kana included it in the French collector’s edition.',
    },
  },
  {
    slug: 'manga-plus-fr',
    date: '2022-10-23',
    section: 'chapters',
    image: 'ocean',
    sources: [
      {
        name: 'Kana',
        href: 'https://www.kana.fr/hunter-x-hunter-sera-en-francais-sur-manga-plus-en-simultrad/',
        lang: 'fr',
      },
    ],
    fr: {
      title: 'La lecture en français arrive sur MANGA Plus',
      lead: 'Kana annonce la publication des nouveaux chapitres en français au rythme des sorties japonaises à partir du 23 octobre.',
      body: 'Cette traduction simultanée permet aux lecteurs francophones de suivre la prépublication avant la sortie des tomes reliés. L’annonce de Kana détaille les conditions de lecture proposées au lancement du service en 2022.',
    },
    en: {
      title: 'French chapters launch on MANGA Plus',
      lead: 'Kana brings French translations to MANGA Plus on the Japanese publication schedule starting October 23.',
      body: 'The simultaneous release lets French readers follow individual chapters before the collected volumes reach bookstores. Kana’s original announcement explains how access worked when the service launched in 2022.',
    },
  },
]
