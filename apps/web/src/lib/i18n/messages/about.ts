export const aboutEn = {
  nav: 'About and method',
  title: 'About Explore Black Whale',
  seoDescription:
    'Who maintains Black Whale, how Hunter × Hunter facts are verified, how uncertainty and spoilers are handled, and how to submit corrections.',
  lede: 'A search engine and knowledge base for Hunter × Hunter.',
  ourMethod: 'Our method',
  register: 'Source register',
  tabs: {
    project: 'The project',
    method: 'Method',
    spoilers: 'Spoilers',
    contribute: 'Contribute',
  },
  chapters: (first: number, last: number) => `Chapters ${first} to ${last}`,
  scopeTitle: 'What the archive covers',
  scope: (first: number, last: number) =>
    `The public catalogue documents selected events from chapters ${first}–${last}, focusing on the succession contest, the voyage and the people aboard the Black Whale.`,
  maintainer: 'Ginks maintains this unofficial, non-commercial project.',
  methodTitle: 'From manga to archive',
  method:
    'Each fact is recorded in a structured catalogue and checked against the manga. Published summaries cite the chapters that support them.',
  uses: 'These same records feed the timeline, character profiles and ship reconstruction.',
  example: 'See an example from chapter 359',
  shipSources: 'Ship reconstruction sources',
  spoilersTitle: 'Read at your own pace',
  spoilers:
    'On Black Whale, the server applies your spoiler limit. Names and summaries beyond that limit are never sent to your browser.',
  uncertaintyTitle: 'What if we’re unsure?',
  uncertainty:
    'We flag inferences and dates supplied by the community so you can tell them apart from facts stated in the manga.',
  demo: 'Reading example',
  readTo: (chapter: number) => `Read to ch. ${chapter}`,
  chapter: 'Chapter 359',
  hidden: 'Summary hidden',
  restricted: 'Your spoiler limit still hides chapter 359.',
  correctionsTitle: 'Suggest a correction',
  corrections:
    'Spotted an error? Include the chapter and the passage in question. Corrections are reviewed in the public GitHub repository.',
  repository: 'Open the repository',
  reuse: 'Reuse the project',
  licences: 'The licence depends on what you use.',
  maps: 'Catalogue data and ship maps',
  code: 'Source code',
  follow: 'Follow Explore Black Whale',
  community: 'Explore the community',
  social: 'Social media',
  updated: (date: string) => `Updated ${date}`,
  disclaimer:
    'Yoshihiro Togashi created Hunter × Hunter, published by Shueisha. Black Whale is unaffiliated with either rights holder and hosts no scans.',
}

export const aboutFr: typeof aboutEn = {
  nav: 'À propos et méthode',
  title: 'À propos d’Explore Black Whale',
  seoDescription:
    'Qui maintient Black Whale, comment les faits de Hunter × Hunter sont vérifiés, comment les incertitudes et spoilers sont gérés et comment proposer une correction.',
  lede: 'Un moteur de recherche et une base de connaissances sur Hunter × Hunter.',
  ourMethod: 'Notre méthode',
  register: 'Registre des sources',
  tabs: { project: 'Le projet', method: 'Méthode', spoilers: 'Spoilers', contribute: 'Contribuer' },
  chapters: (first, last) => `Chapitres ${first} à ${last}`,
  scopeTitle: 'Ce que couvre l’archive',
  scope: () =>
    'Le catalogue public suit les passagers du Black Whale à travers une sélection d’événements du voyage et de la guerre de succession.',
  maintainer: 'Ginks assure la maintenance de ce projet non officiel et non commercial.',
  methodTitle: 'Du manga à l’archive',
  method:
    'Chaque fait est consigné dans un catalogue structuré, puis vérifié dans le manga. Les résumés renvoient aux chapitres qui les étayent.',
  uses: 'Ce même catalogue alimente la chronologie, les fiches des personnages et la reconstitution du navire.',
  example: 'Voir un exemple du chapitre 359',
  shipSources: 'Sources de la reconstitution',
  spoilersTitle: 'Lire à son rythme',
  spoilers:
    'Sur Black Whale, le serveur applique votre limite de spoilers. Les noms et les résumés masqués ne sont jamais envoyés à votre navigateur.',
  uncertaintyTitle: 'Et en cas de doute ?',
  uncertainty:
    'Les déductions et les dates proposées par la communauté sont signalées pour les distinguer des faits établis dans le manga.',
  demo: 'Exemple de lecture',
  readTo: (chapter) => `Lu jusqu’au ${chapter}`,
  chapter: 'Chapitre 359',
  hidden: 'Résumé masqué',
  restricted: 'Votre limite de spoilers masque toujours le chapitre 359.',
  correctionsTitle: 'Proposer une correction',
  corrections:
    'Vous avez repéré une erreur ? Indiquez le chapitre et le passage concernés. Les corrections sont relues dans le dépôt public sur GitHub.',
  repository: 'Ouvrir le dépôt',
  reuse: 'Réutiliser le projet',
  licences: 'La licence dépend des éléments que vous réutilisez.',
  maps: 'Données du catalogue et cartes du navire',
  code: 'Code source',
  follow: 'Suivre Explore Black Whale',
  community: 'Explorer la communauté',
  social: 'Réseaux sociaux',
  updated: (date) => `Mis à jour le ${date}`,
  disclaimer:
    'Yoshihiro Togashi a créé Hunter × Hunter, publié par Shueisha. Black Whale n’est affilié à aucun de ces ayants droit et n’héberge aucun scan.',
}
