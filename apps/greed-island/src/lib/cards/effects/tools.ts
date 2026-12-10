import { belowLimit, changeBalance, convert } from '../book'
import { imposed, titleOf } from '../catalogue'
import { knownInput as known, preference } from './worldRules'
import { cities, finds } from '../locations'
import { randomFrom } from '../activities'
import { activeCondition, day, hour, resource } from './state'
import {
  action,
  options,
  queue,
  recordMoment,
  setCondition,
  setProp,
  time,
  writeField,
  type Effects,
} from './play'
import type { ObjectContext } from '../objects'

const advice = (context: ObjectContext) => {
  const { book } = context
  if (book.pending.length)
    return 'Range les cartes déjà converties avant l’expiration des 60 secondes.'
  if (book.specified.length === 0)
    return 'Termine le plat d’Antokiba, puis vends la carte au comptoir.'
  if (!book.visited.includes('18'))
    return 'Repère Masadora : les paquets de sorts s’achètent dans sa boutique.'
  if (book.equipped.includes('084') && !book.flags.includes('alexandrite'))
    return 'Retourne chez les villageois avec le collier, après leur avoir apporté de l’aide.'
  return 'Insère tes cartes authentiques dans les poches imposées pour préparer le quiz.'
}

function thousandWishes(context: ObjectContext) {
  const verbs = [
    'Posséder',
    'Observer',
    'Photographier',
    'Cartographier',
    'Raconter',
    'Étudier',
    'Protéger',
    'Exposer',
    'Retrouver',
    'Cataloguer',
  ]
  const requests = verbs.flatMap((verb) =>
    imposed.map(({ id, name }) => ({ id, verb, label: `${verb} · ${name}` })),
  )
  const selected: typeof requests = []
  for (let remaining = 3; remaining > 0; remaining--) {
    const index = Math.floor(Math.random() * requests.length)
    selected.push(requests.splice(index, 1)[0])
  }
  context.material.used = true
  const result = selected.map(({ id, verb, label }) => {
    if (verb === 'Posséder' && id !== '000' && convert(context.book, id, context.now))
      return `${label} · carte en main`
    if (verb === 'Photographier') resource(context.book.field, 'photos', 1)
    if (verb === 'Cartographier' && finds[id]) context.showSite(finds[id])
    writeField(context, `vœu:${verb}:${id}`, titleOf(id))
    return label
  })
  return recordMoment(
    context,
    `Sur les 1 000 vœux distincts, le génie a choisi : ${result.join(' ; ')}.`,
  )
}

const horoscope = ['Plafond', 'Portée', 'Poche', 'Contre', 'Matérialisation']

export const toolEffects: Effects = {
  '007': [
    action(
      'Porter la pierre sans interruption',
      (context) => {
        if (!context.target) return 'Choisis l’une des deux variétés.'
        if (context.book.field.fields.grossesse) return 'Une grossesse est déjà en cours.'
        if (context.book.field.jobs.some(({ key }) => key === context.material.key))
          return 'La pierre est déjà portée.'
        return queue(
          context,
          {
            label: `Pierre de 3 kg · ${context.target}`,
            event: 'grossesse',
            value: `En cours · ${context.target}`,
          },
          37 * day,
        )
      },
      [options('Variété de pierre', ['Fille', 'Garçon'])],
    ),
    action('Retirer la pierre pendant le premier mois', (context) => {
      const field = context.book.field
      const job = field.jobs.find(({ key }) => key === context.material.key)
      if (!job || job.due - time(context) <= 7 * day)
        return 'La phase du port continu est terminée ou n’a pas commencé.'
      field.jobs = field.jobs.filter(({ key }) => key !== context.material.key)
      return 'Le port est interrompu. Il faudra recommencer un mois complet.'
    }),
  ],
  '010': [
    action(
      'Chercher une rencontre',
      (context) => {
        const rival = preference(context.book, context.target)
        if (!rival) return 'Aucune rencontre ne correspond dans cette partie.'
        const city = cities.find(({ id }) => id === rival.city)
        context.showSite(rival.city)
        writeField(context, 'rendezvous', `${rival.name} · ${city?.name} · 18 h`)
        return recordMoment(context, `Le guide indique ${rival.name}, à ${city?.name} à 18 h.`)
      },
      [options('Profil recherché', ['Stratège', 'Explorateur', 'Combattant'])],
    ),
  ],
  '011': [
    action(
      'Peser deux décisions',
      (context) => {
        const values = [context.target.trim(), context.detail.trim()]
        if (!values[0] || !values[1] || values[0] === values[1])
          return 'Présente deux options distinctes.'
        const priority = context.book.pending.length
          ? /ranger|classeur/i
          : /explorer|carte|masadora/i
        const recommended = values.find((value) => priority.test(value)) ?? randomFrom(values)!
        writeField(context, 'balance', recommended)
        writeField(
          context,
          `plateau:${context.material.key}`,
          recommended === values[0] ? 'gauche' : 'droite',
        )
        return recordMoment(context, `La balance penche vers « ${recommended} ».`)
      },
      [{ label: 'Première option' }, { label: 'Deuxième option' }],
    ),
  ],
  '012': [
    action('Apprendre le mot doré', (context) => {
      const word = randomFrom(horoscope)!
      return queue(context, { label: `Mot doré · ${word}`, event: 'mot-doré', value: word }, day)
    }),
  ],
  '013': [
    action('Épargner le prochain coup de chance', (context) => {
      if (context.book.luck !== 'star')
        return 'Il faut un coup de chance disponible, par exemple une étoile du Dé du risque.'
      context.book.luck = undefined
      resource(context.book.field, 'chance', 1)
      return recordMoment(context, 'Un coup de chance a été mis en réserve.')
    }),
    action('Convertir la chance en jenny', (context) => {
      const { book } = context
      if (!(book.field.stock.chance > 0)) return 'Aucune chance en réserve.'
      if (!changeBalance(book, 500)) return 'Libère une poche pour recevoir les jenny.'
      resource(book.field, 'chance', -1)
      return recordMoment(context, 'Une chance épargnée a rapporté 500 J dans cette partie.')
    }),
  ],
  '014': [
    action(
      'Découper le portrait',
      (context) => {
        const field = context.book.field
        const portrait = `portrait:${context.target}`
        if (!field.fields[portrait] || !resource(field, 'photos', -1))
          return 'Il faut photographier une personne rencontrée.'
        delete field.fields[portrait]
        writeField(context, `lien-coupé:${context.target}`, 'Oui')
        return recordMoment(
          context,
          'Le portrait est découpé. Cette personne n’apparaîtra plus devant toi.',
        )
      },
      [known],
    ),
  ],
  '015': [action('Soumettre les 1 000 vœux du livre', thousandWishes)],
  '016': [
    action('Demander conseil au roi des fées', (context) => recordMoment(context, advice(context))),
  ],
  '018': [
    action('Recevoir le clin d’œil', (context) => {
      const field = context.book.field
      const habit = Number(field.fields.accoutumance ?? 0) + 1
      writeField(context, 'accoutumance', String(habit))
      return setCondition(context, 'humeur', {
        name: habit > 3 ? 'Dépendance' : 'Euphorie',
        value: `Intensité ${habit}`,
        until: time(context) + hour,
      })
    }),
  ],
  '019': [
    action('Quitter son corps en dormant', (context) => {
      const field = context.book.field
      if (field.fields.forme === 'Fantôme') return 'Le délai est dépassé : le corps a été perdu.'
      if (activeCondition(field, 'astral', time(context)))
        return 'Tu es déjà en projection astrale.'
      setProp(context, 'rest', { name: 'Corps endormi' })
      return setCondition(context, 'astral', {
        name: 'Projection astrale',
        value: 'Le corps reste sur place',
        until: time(context) + day,
      })
    }),
    action('Retourner au corps', (context) => {
      const field = context.book.field
      const body = field.props.find(({ key }) => key === context.material.key)
      if (!body || !activeCondition(field, 'astral', time(context)))
        return 'Ton corps ne peut plus être rejoint.'
      field.props = field.props.filter(({ key }) => key !== body.key)
      delete field.conditions.astral
      if (!body.placement?.sector) context.travel(body.placement?.point ?? body.point)
      return recordMoment(context, 'L’esprit a rejoint le corps avant la fin des 24 h.')
    }),
  ],
  '020': [
    action(
      'Régler l’horloge',
      (context) => {
        const value = context.target || 'Midi · calme'
        writeField(context, 'mood', value)
        delete context.book.field.conditions.humeur
        return recordMoment(context, `L’aiguille est réglée sur ${value.toLowerCase()}.`)
      },
      [options('Réglage', ['Midi · calme', 'Concentration', 'Vigilance', 'Repos'])],
    ),
  ],
  '021': [
    action(
      'Observer à travers la matière',
      (context) => {
        if (context.target === 'Paquet de sorts')
          return 'Le papier des paquets de Masadora reste opaque.'
        const field = context.book.field
        const prop = field.props.at(-1)
        const depth = context.detail || 'Faible'
        const result =
          depth === 'Profonde' && prop
            ? `Structure derrière la surface : ${prop.name}`
            : 'Première couche : contours et reliefs'
        return setCondition(context, 'rayons', { name: 'Vision aux rayons X', value: result })
      },
      [
        options('Cible', ['Paroi', 'Paquet de sorts']),
        options('Profondeur', ['Faible', 'Profonde']),
      ],
    ),
  ],
  '022': [
    action('Fouiller la poche de Toraemon', (context) => {
      if (context.material.used) return 'La poche a déjà été vidée.'
      const cards = ['047', '052', '074', '076', '080', '081'].filter((id) =>
        belowLimit(context.book, id),
      )
      const first = randomFrom(cards)
      const second = randomFrom(cards.filter((id) => id !== first))
      const count = [first, second].filter(
        (id) => id && convert(context.book, id, context.now),
      ).length
      if (!count) return 'La poche ne peut rien livrer. Libère une place pour une carte.'
      context.material.uses = count
      context.material.used = true
      return recordMoment(context, `Toraemon révèle ${count} objet(s) dans sa poche.`)
    }),
  ],
}
