import type { Locale } from '$lib/i18n/config'
import type { HideoutClue, Site } from '$lib/war/hideout'
import type { File, Cast, Theory } from '$lib/war/desk/model'
import { warPlan } from './warPlan'
import { warCases } from './warCases'
import { visiblePeople } from './warPeople'
import { mysteriesAt } from './theories/mysteries'

type Text = (fr: string, en: string) => string
type Subject = [string, string, string, number[]]
type Brief = {
  name: string
  intro: string
  photo: string
  room: string
  details: string[]
  cast: Subject[]
  theories: Theory[]
  archive?: string
}

function silent(t: Text): Brief {
  return {
    name: 'Silent Majority',
    intro: t(
      'Loberry voit une poupée masquée au milieu du cours de Nen. Une seule autre personne peut la voir.',
      'Loberry spots a masked doll during the Nen lesson. Only one other person can see it.',
    ),
    photo: 'timeline/woble-wide',
    room: t('Chambre 1014', 'Room 1014'),
    archive: 'silent-majority',
    details: [
      t(
        'L’utilisateur précise que deux personnes voient la poupée masquée. Loberry est celle à qui il l’a attachée.',
        'The user says two people can see the masked doll. Loberry is the one it has been attached to.',
      ),
      t(
        'Kurapika demande qui connaît déjà le Nen. Furykov et Belerainte lèvent la main. Le meurtrier compte quatre autres initiés qui se taisent, lui compris.',
        'Kurapika asks who already knows Nen. Furykov and Belerainte raise their hands. The killer counts four more users who remain silent, including the killer.',
      ),
      t(
        'Quatre créatures attaquent le cou de Barrigen devant la classe. Quand Yuri interroge Loberry, la poupée a disparu de sa vue.',
        'Four creatures attack Barrigen’s neck in front of the class. By the time Yuri asks Loberry, she can no longer see the doll.',
      ),
      t(
        'Myuhan crie dès son entrée aux toilettes. Kurapika fait fermer le salon et charge Bill de surveiller la porte de la chambre.',
        'Myuhan cries out as he enters the bathroom. Kurapika seals the lounge and has Bill guard the bedroom door.',
      ),
    ],
    cast: [
      ['loberry', 'Loberry', t('Témoin', 'Witness'), [0, 2]],
      ['kurapika', 'Kurapika', t('Professeur', 'Teacher'), [1, 3]],
      ['barrigen', 'Barrigen', t('Victime', 'Victim'), [2]],
      ['myuhan', 'Myuhan', t('Victime', 'Victim'), [3]],
    ],
    theories: [
      {
        title: t('Loberry tient les fils', 'Loberry pulls the strings'),
        reasoning: t(
          'Elle repère la poupée. Mais la règle énoncée par l’utilisateur distingue celui qui commande de celle qui voit.',
          'She spots the doll. Yet the user’s own rule separates the person in control from the witness.',
        ),
        support: [],
        against: [0],
      },
      {
        title: t('Un élève cache son Nen', 'A student is hiding their Nen'),
        reasoning: t(
          'Dans son décompte, le meurtrier se range parmi les quatre initiés qui se taisent. Reste à mettre un nom sur chacun.',
          'The killer counts themself among the four silent users. Their names are still missing.',
        ),
        support: [1],
        against: [],
      },
      {
        title: t(
          'Le tueur doit rester dans le salon avec sa cible',
          'The killer needs the target in the lounge',
        ),
        reasoning: t(
          'Cette condition expliquerait une attaque en plein cours. Il suffit d’une victime hors du salon pour la réfuter.',
          'That condition could explain an attack during class. A single victim outside the lounge would disprove it.',
        ),
        support: [],
        against: [3],
      },
    ],
  }
}

function twins(t: Text): Brief {
  return {
    name: t('Les deux sœurs', 'The twins'),
    room: t('Canot de sauvetage', 'Lifeboat'),
    photo: 'rooms/tier-1-lifeboats-port-pod-cabin',
    intro: t(
      'Le solo de Melody couvre leur départ. Que reste-t-il de la tentative de fuite une fois la musique arrêtée ?',
      'Melody’s solo covers their departure. What happens to the escape once the music stops?',
    ),
    cast: [
      ['prince-kacho', 'Kacho', t('10ᵉ prince', '10th prince'), [1, 2]],
      ['prince-fugetsu', 'Fugetsu', t('11ᵉ prince', '11th prince'), [1, 2]],
      ['melody', 'Melody', t('Musicienne', 'Musician'), [0]],
      ['keeney', 'Keeney', t('Escorte', 'Escort'), [1]],
    ],
    details: [
      t(
        'La mélodie détourne l’attention des passagers et laisse aux sœurs une fenêtre pour quitter le banquet.',
        'The performance diverts the passengers’ attention, giving the sisters time to leave the banquet.',
      ),
      t(
        'Keeney conduit les sœurs jusqu’au canot. Des mains surgissent dès qu’elles s’éloignent du Black Whale.',
        'Keeney brings the sisters to the lifeboat. Hands appear as soon as they leave the Black Whale.',
      ),
      t(
        'Kacho meurt hors du navire. Sa bête gardienne prend ses traits pour rester auprès de Fugetsu.',
        'Kacho dies outside the ship. Her guardian beast takes her likeness to stay by Fugetsu.',
      ),
    ],
    theories: [
      {
        title: t('Les deux sœurs survivent', 'Both sisters survive'),
        reasoning: t(
          'La présence de deux passagères au départ ne suffit pas à établir qui revient en vie.',
          'Two passengers leaving together tells us little about who comes back alive.',
        ),
        support: [],
        against: [2],
      },
      {
        title: t('Une seule revient en vie', 'Only one returns alive'),
        reasoning: t(
          'Ce qui se passe après la mise à l’eau permet de distinguer Kacho de son double.',
          'The events after launch let us tell Kacho apart from her double.',
        ),
        support: [2],
        against: [],
        decisive: 2,
      },
    ],
  }
}
function lineage(t: Text): Brief {
  return {
    name: t('L’enfant de Beyond', 'Beyond’s child'),
    room: t('Cellule de Beyond', 'Beyond’s cell'),
    photo: 'rooms/tier-1-vvip-prison-beyond-cell',
    intro: t(
      'Longhi propose un marché à Kurapika. Jusqu’où son témoignage permet-il de remonter dans la famille royale ?',
      'Longhi offers Kurapika a deal. How far into the royal family can her testimony take us?',
    ),
    archive: 'beyond-netero-child',
    details: [
      t(
        'Longhi dévoile son lien avec Beyond et propose un pacte entre les camps de Tubeppa et de Woble. Elle soupçonne une filiation royale sans identifier de prince.',
        'Longhi reveals her connection to Beyond and proposes a pact between Tubeppa and Woble. She suspects a royal blood tie without identifying any prince.',
      ),
    ],
    cast: [
      ['longhi', 'Longhi', t('Témoin', 'Witness'), [0]],
      ['beyond-netero', 'Beyond', t('Père présumé', 'Possible father'), [0]],
      ['kurapika', 'Kurapika', t('Interlocuteur', 'Listener'), [0]],
      ['prince-tubeppa', 'Tubeppa', t('Alliance', 'Ally'), [0]],
    ],
    theories: [
      {
        title: t('Beyond est le père d’un prince', 'Beyond fathered a prince'),
        reasoning: t(
          'Longhi pense que Beyond cherche à placer son enfant sur le trône. Il manque une preuve de parenté avec un prince précis.',
          'Longhi thinks Beyond wants his child on the throne. A link to a specific prince is still missing.',
        ),
        support: [0],
        against: [],
      },
      {
        title: t('Aucun prince n’est son enfant', 'None of the princes is his child'),
        reasoning: t(
          'Une alliance lui donnerait aussi de l’influence à la cour. Il faudrait établir la filiation d’un prince pour écarter cette lecture.',
          'An alliance could also give him influence at court. Confirmed parentage of one prince would rule this out.',
        ),
        support: [],
        against: [],
      },
    ],
  }
}
function rights(t: Text): Brief {
  return {
    name: t('La succession de Halkenburg', 'Halkenburg’s claim'),
    room: t('Hôpital central', 'Central hospital'),
    photo: 'timeline/hospital-central-clinic',
    intro: t(
      'Le corps d’origine de Halkenburg s’éteint à l’hôpital. À quoi le rituel reconnaît-il encore un prince ?',
      'Halkenburg’s original body dies in hospital. How does the ritual recognise a prince?',
    ),
    details: [
      t(
        'Depuis le tribunal, Halkenburg transfère sa conscience dans le corps de Balsamilco.',
        'At the courthouse, Halkenburg transfers his consciousness into Balsamilco.',
      ),
      t(
        'L’hôpital du niveau 3 constate la mort de son corps d’origine. Un cortège funèbre est annoncé.',
        'His original body dies in the hospital on Tier 3. A funeral procession is announced.',
      ),
      t(
        'Halkenburg, sous les traits de Balsamilco, communique à Benjamin les horaires des funérailles.',
        'In Balsamilco’s body, Halkenburg gives Benjamin the funeral schedule.',
      ),
      t(
        'Dans la chambre funéraire, Nasubi observe la flamme restée éteinte. Les droits du prince suivent son âme.',
        'Nasubi observes the unlit flame in the burial chamber. The prince’s rights follow his soul.',
      ),
    ],
    cast: [
      ['prince-halkenburg', 'Halkenburg', t('9ᵉ prince', '9th prince'), [0, 1, 2, 3]],
      ['balsamilco-might', 'Balsamilco', t('Hôte', 'Host'), [0, 2]],
      ['prince-benjamin', 'Benjamin', t('Destinataire', 'Recipient'), [2]],
      ['nasubi-hui-guo-rou', 'Nasubi', t('Roi de Kakin', 'King of Kakin'), [3]],
    ],
    theories: [
      {
        title: t('La mort du corps l’élimine', 'Death of the body eliminates him'),
        reasoning: t(
          'Un acte de décès suffirait alors à mettre fin à sa participation au rituel.',
          'A death certificate would then be enough to end his participation in the ritual.',
        ),
        support: [],
        against: [3],
      },
      {
        title: t('Ses droits suivent son âme', 'His rights follow his soul'),
        reasoning: t(
          'Le transfert explique sa survie. Seule une réaction du rituel peut établir son droit au trône.',
          'The transfer explains his survival. Only the ritual itself can establish his claim to the throne.',
        ),
        support: [0, 2, 3],
        against: [],
        decisive: 3,
      },
    ],
  }
}
function hideout(t: Text, clues: HideoutClue[]): Brief {
  const track = (site: Site, title: string, reasoning: string) => ({
    site,
    title,
    reasoning,
    support: clues.flatMap((c, i) => (c.suggests === site ? [i] : [])),
    against: clues.flatMap((c, i) => (c.excludes?.includes(site) ? [i] : [])),
  })
  const after = (chapter: number) => clues.flatMap((c, i) => (c.chapter === chapter ? [i] : []))
  return {
    name: t('Le repaire des Heil-Ly', 'Heil-Ly hideout'),
    intro: t(
      'Une porte s’ouvre en 3101. De l’autre côté, les distances à bord du navire perdent leur sens.',
      'A door opens in 3101. On the other side, distances aboard the ship lose their meaning.',
    ),
    room: t('Cabine 3101', 'Cabin 3101'),
    photo: 'timeline/room-3101',
    details: [],
    cast: [
      ['tassi', 'Tassi', t('Passager', 'Passenger'), [0]],
      ['bille', 'Bille', t('Témoin', 'Witness'), [0]],
      ['hinrigh-biganduffno', 'Hinrigh', t('Éclaireur', 'Scout'), [...after(398), ...after(399)]],
      ['borksen', 'Borksen', t('Témoin', 'Witness'), after(409)],
    ],
    theories: [
      track(
        'room',
        t('Dans la cabine 3101', 'Inside cabin 3101'),
        t(
          'La porte et la pièce d’arrivée se trouvent-elles au même endroit ?',
          'Are the doorway and the destination in the same place?',
        ),
      ),
      track(
        'centre',
        t('Près du centre du navire', 'Near the ship’s centre'),
        t(
          'Un point de repère dont on connaît la position aiderait à tester cette piste.',
          'A landmark with a known position would help test this theory.',
        ),
      ),
      track(
        'outer',
        t('À la périphérie', 'Near the hull'),
        t(
          'Pour écarter le bord du navire, il faudrait mesurer la distance à la coque.',
          'Ruling out the edge would require a distance from the hull.',
        ),
      ),
    ],
  }
}
function available(theory: Theory, count: number) {
  const within = (n: number) => n < count
  return {
    ...theory,
    support: theory.support.filter(within),
    against: theory.against.filter(within),
    decisive:
      theory.decisive !== undefined && within(theory.decisive) ? theory.decisive : undefined,
  }
}
function portraits(cast: Subject[], known: Set<string>, count: number): Cast[] {
  return cast.flatMap(([id, name, role, indices]) => {
    const refs = indices.filter((i) => i < count)
    return known.has(id) && refs.length ? [{ id, name, role, refs }] : []
  })
}
function leads(
  rows: ReturnType<typeof mysteriesAt>[number]['rows'],
  known: Set<string>,
  locale: Locale,
): Cast[] {
  const subjects: Subject[] = [
    ['shedule', 'Shedule', 'bw-001', [1]],
    ['ryoji', 'Ryoji', 'bw-002', [0, 3]],
    ['belerainte', 'Belerainte', 'bw-005', [1, 2]],
    ['slakka', 'Slakka', 'bw-007', [3]],
  ]
  return subjects.flatMap(([id, name, track, refs]) => {
    const row = rows.find((item) => item.id === track)?.current
    if (!row || !known.has(id)) return []
    const source = {
      title: row.title[locale],
      test: row.hypotheses[0].test[locale],
      author: row.sources[0].author,
      href: '/mysteries/silent-majority?mode=read&track=' + track,
    }
    return [{ id, name, role: locale === 'fr' ? 'Piste' : 'Lead', refs, source }]
  })
}
type Window = { chapter: number; locale: Locale }
export async function dossiers({ chapter, locale }: Window, clues: HideoutClue[]): Promise<File[]> {
  const fr = locale === 'fr'
  const t: Text = (a, b) => (fr ? a : b)
  const files = warCases(chapter, locale)
  if (!files.length) return []
  const known = new Set((await visiblePeople(chapter)).map((p) => p.id))
  const archives = mysteriesAt(chapter)
  const briefs: Record<string, Brief> = {
    silent: silent(t),
    twins: twins(t),
    lineage: lineage(t),
    rights: rights(t),
  }
  const cases = files.map(({ key, question, resolved, evidence }) => {
    const brief = briefs[key]
    return {
      key,
      question,
      resolved,
      brief,
      clues: evidence.map(({ id, chapter, text }, i) => ({
        event: id,
        chapter,
        title: text,
        detail: brief.details[i],
      })) as File['clues'],
    }
  })
  if (clues.length)
    cases.splice(1, 0, {
      key: 'heil-ly',
      question: t('Où se trouve le repaire des Heil-Ly ?', 'Where is the Heil-Ly hideout?'),
      resolved: false,
      brief: hideout(t, clues),
      clues,
    })
  return Promise.all(
    cases.map(async ({ brief, ...record }) => {
      const { cast, archive, theories, name, intro, photo, room } = brief
      const n = record.clues.length
      const match = archives.find((a) => a.slug === archive)
      const path = match?.path
      return {
        ...record,
        name,
        intro,
        photo,
        room,
        people: portraits(cast, known, n),
        suspects: record.key === 'silent' && match ? leads(match.rows, known, locale) : [],
        theories: theories.map((h) => available(h, n)),
        further: path ? path + '?chapter=' + chapter : undefined,
        plan: await warPlan(record.key, n, fr),
        cutaway: record.key === 'twins' ? await warPlan('pod', n, fr) : undefined,
      }
    }),
  )
}
