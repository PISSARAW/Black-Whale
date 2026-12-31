import type { Messages } from '../types'

export const messagesTourBody = {
  body: {
    title: 'Ce que vous faites de ce corps',
    aiming: (name) => `Vous visez ${name}`,
    aimingNobody: 'Personne dans l’axe',
    readingTitle: 'Ce que votre aura en dit',
    reading: {
      blind: 'Vos nœuds sont encore fermés : vous n’en sentez rien.',
      pressure: 'Vos nœuds sont encore fermés, mais quelque chose pèse sur vous depuis lui.',
      ren: 'Son aura est levée : vous la sentez d’ici.',
      ten: 'Il tient son aura contre lui.',
      still:
        'Rien ne vient de lui. Un Zetsu et une absence d’aura se ressemblent — le Gyo tranche.',
      zetsu: 'Sous le Gyo : il se tient volontairement introuvable.',
      en: 'Il est dans votre En.',
      beast: 'Sous le Gyo : une bête se tient avec lui.',
    },
    held: (name, what) => `${name} — ${what}`,
    needleOrder: (name) => `Ordre à ${name} : lève la main`,
    worn: (name) =>
      `Vous portez le visage de ${name}. Aucune aura ne le montre ; seul le toucher le trahit.`,
    stolen: (name, technique) => `${name} — capacité arrachée (${technique})`,
    returned: (name, technique) =>
      `${name} — la chaîne se déroule, ${technique} lui revient, et l'aura avec`,
    delivered: (name) =>
      `Un oiseau se pose, met ce qu’il portait dans la main de ${name}, et repart`,
    consoleOn: (name, days) =>
      `Le portable est sur ${name} · ${days} jour${days === 1 ? '' : 's'} à rester près de lui`,
    marks: {
      bound: 'retenu',
      controlled: 'agit sur un ordre qui n’est pas le sien',
      masked: 'ne porte pas son propre visage',
      marked: 'porte une marque qui attend sa condition',
      soothed: 'apaisé',
      linked: 'lié à vous',
      drained: 'forcé au Zetsu',
      struck: 'à terre',
    },
    ephemeral: 'Rien de ceci ne survit à la pièce que vous quittez.',
    refusals: {
      'not-a-body': 'Cette technique ne s’adresse pas à un corps.',
      'no-target': 'Personne devant vous.',
      oath: 'Le serment tient : cette chaîne ne se referme que sur la Brigade fantôme.',
      'no-aura': 'Rien à éprouver : l’archive ne déclare aucun Nen chez lui.',
      resisted: 'Son aura est levée — la visite n’affirmera pas que l’aiguille passe.',
      suicide:
        'Le cinquième rite est la mort de celui qui le lance. La visite ne le fera pas : elle vous montre la préparation et s’arrête là.',
      unhurt: 'La chaîne referme ce qui est ouvert, et la visite ne blesse personne.',
      'emperor-time': 'Judgment Chain exige Emperor Time.',
      'thumb-occupied': 'Le pouce tient déjà une capacité.',
      'no-target-ability': 'Il n’a aucune capacité à voler.',
      'objects-only':
        'La main gauche copie des choses. Ch. 371 a fermé la page avec Kortopi et emporté tout ce qu’elle avait fait : l’archive ne consigne aucune personne copiée, ni aucune main pour le faire.',
      'spares-nobody':
        'La chaleur ne trie pas ce qu’elle prend. Ch. 258 montre son propre porteur criant à ses compagnons de se mettre à couvert, et c’est tout ce que la capacité dit de qui elle épargne : personne.',
      'palm-only':
        'L’émission part de la paume vers ce qu’elle vise ; le canon n’en dit pas plus. Ce qu’elle fait à la personne qui s’y tient n’est pas consigné, et la visite ne l’inventera pas.',
      'no-matter':
        'Rien que de l’air entre vous et lui. Le coup circule dans une surface ; il ne traverse pas un vide.',
      'only-birds':
        'La manipulation ne prend que les oiseaux. Visant une personne, elle ne tient rien — et un oiseau n’a rien à remettre à quelqu’un qui n’attend pas le courrier d’un Zodiaque.',
      'allied-soldier': 'Stand By Me ne peut être prêté qu’à un soldat allié de Benjamin.',
      'benjamin-alive':
        'Bohemian Rhapsody exige la mort de Benjamin ; la visite canonique ne la simule pas.',
    },
    tells: {
      'declares-aura': 'Le catalogue en fait un utilisateur de Nen.',
      'declares-nothing': 'Le catalogue ne déclare rien de son Nen.',
      'holds-zetsu': 'Le Zetsu a tenu sous le tir.',
      'holds-sealed':
        'La chaîne oscille : son entrée porte quelque chose que l’archive ne date pas.',
      'holds-plain': 'La chaîne reste immobile.',
      unsealed: 'Le corps a répondu à la place de la personne.',
      'heart-skips': 'Son cœur manque un battement sous ce qu’il vient de dire.',
      'heart-steady': 'Son cœur garde la mesure dessous.',
      'not-speaking': 'Rien ne se dit. Un cœur sans question n’est qu’un cœur.',
    },
  },
} satisfies Partial<Messages['tour']>
