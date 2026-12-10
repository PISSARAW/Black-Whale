import { objectSubject, projectObject, relocateSubject } from './worldObjects'
import { belowLimit, convert } from '../book'
import { titleOf } from '../catalogue'
import type { ObjectContext } from '../objects'
import { cities } from '../locations'
import { hour, minute, resource } from './state'
import { action, recordMoment, setCondition, setProp, time, writeField, type Effects } from './play'

const assemble = (label: string, form: string, size?: number) =>
  action(label, (context) => setProp(context, form, { name: titleOf(context.material.id), size }))
const putOn = (label: string, key: string, name: string) =>
  action(label, (context) => setCondition(context, key, { name, value: 'Porté' }))
const fill = (name: string) =>
  action('Remplir avec 1 L d’eau', (context) => {
    const { book, material } = context
    if (book.field.fields[`récipient:${material.key}`] === 'Plein')
      return 'Le récipient est déjà plein.'
    if (!resource(book.field, 'water', -1)) return 'Il faut de l’eau dans la réserve.'
    writeField(context, `récipient:${material.key}`, 'Plein')
    return setProp(context, 'jar', { name: `${name} pleine` })
  })
const pourOut = (name: string) =>
  action('Vider dans la réserve', (context) => {
    const key = `récipient:${context.material.key}`
    if (context.book.field.fields[key] !== 'Plein') return 'Le récipient est vide.'
    resource(context.book.field, 'water', 1)
    writeField(context, key, 'Vide')
    return setProp(context, 'jar', { name: `${name} vide` })
  })
const fetchCompanion = (name: string, value: string) =>
  action(`Faire agir ${name}`, (context) => {
    const { material } = context
    const key = `créature:${material.key}`
    writeField(context, key, value)
    return setProp(context, 'creature', { name, size: material.id === '527' ? 2 : 1 })
  })
const masonry = (name: string) => [
  action(`Poser ${name}`, (context) => setProp(context, 'building', { name })),
  action('Récupérer la pièce de construction', (context) => {
    const { book, material } = context
    const prop = book.field.props.find(({ key }) => key === material.key)
    if (!prop) return 'Pose d’abord la pièce.'
    book.field.props = book.field.props.filter(({ key }) => key !== material.key)
    resource(book.field, 'blocks', 1)
    material.used = true
    return recordMoment(context, 'Une pièce est ajoutée aux matériaux de construction.')
  }),
]

function startRest(context: ObjectContext) {
  const field = context.book.field
  const duration = field.conditions.repos?.until ? 0 : 8 * hour
  field.offset += duration
  writeField(context, 'mood', 'Calme')
  delete field.conditions.humeur
  setProp(context, 'rest', { name: titleOf(context.material.id) })
  return recordMoment(
    context,
    duration ? 'Tu as dormi huit heures.' : 'Le sommeil délégué te permet de rester actif.',
  )
}

export const freeEffects: Effects = {
  '100': [
    action('Déplier la carte vierge', (context) => {
      const discovered = cities.filter(({ id }) => context.book.visited.includes(id))
      writeField(
        context,
        'carte',
        discovered.map(({ name }) => name).join(', ') || 'Contour de l’île',
      )
      if (discovered.at(-1)) context.showSite(discovered.at(-1)!.id)
      return recordMoment(context, `Carte mise à jour · ${discovered.length} ville(s) relevée(s).`)
    }),
  ],
  '101': [
    action('Déplier la carte détaillée', (context) => {
      writeField(context, 'carte', cities.map(({ name }) => name).join(', '))
      context.showSite('18')
      return recordMoment(
        context,
        'La carte détaillée repère les villes et les spécialités, dont les sorts de Masadora.',
      )
    }),
  ],
  '102': [
    action('Présenter le bon au comptoir de Masadora', (context) => {
      if (context.site !== '50') return 'Présente le bon à la boutique de sorts de Masadora.'
      if (!belowLimit(context.book, '017') || !convert(context.book, '017', context.now))
        return 'Le plafond du Souffle de l’Archange est atteint.'
      context.material.used = true
      return 'Le bon est validé. Range le Souffle de l’Archange.'
    }),
  ],
  '110': [
    action('Lire l’invitation et porter le badge', (context) => {
      writeField(context, 'badge', 'Invitation du souverain')
      context.showSite('24')
      return recordMoment(
        context,
        'L’invitation montre Limeiro et le badge ouvre l’accès au château.',
      )
    }),
  ],
  '163': [
    action('Écouter les villageois malades', (context) => {
      context.visitSite('15')
      return recordMoment(
        context,
        'Les villageois demandent de l’aide et des médicaments contre leur malédiction.',
      )
    }),
  ],
  '263': [
    action('Parler aux villageois guéris', (context) => {
      context.visitSite('15')
      writeField(context, 'village', 'Habitants guéris')
      return recordMoment(
        context,
        'Les villageois reconnaissent le porteur qui a levé leur malédiction.',
      )
    }),
  ],
  '266': [
    action('Donner le billet à Elena', (context) => {
      if (context.site !== '54') return 'Elena valide ce billet au port.'
      context.material.used = true
      context.leave()
      return 'Elena valide le billet et ouvre la sortie.'
    }),
  ],
  '527': [fetchCompanion('le cyclope', 'Défend son territoire ; son œil reste exposé')],
  '585': [fetchCompanion('le cheval à bulles', 'Projette un écran de bulles bruyantes')],
  '598': [fetchCompanion('le chef de la meute', 'Rappelle les loups tant que le chef tient')],
  '607': [assemble('Déposer le billet matérialisé', 'document')],
  '673': [
    action('Faire bondir le Marimotchi', (context) =>
      setProp(
        { ...context, position: { x: context.position.x + 1.5, y: context.position.y } },
        'ball',
        { name: 'Marimotchi en mouvement' },
      ),
    ),
  ],
  '697': [
    fetchCompanion(
      'le lézard mélanine',
      'Se dissimule parmi ses taches ; la tache du dos l’assomme',
    ),
  ],
  '711': [
    action('Laisser le rat manipuler un objet', (context) => {
      const field = context.book.field
      const target = objectSubject(context, Number(context.target))
      if (!target) return 'Dépose d’abord un objet à déplacer.'
      const destination = context.stage?.locate(3.2)
      if (!destination) return 'Il faut un emplacement à portée.'
      field.props = field.props
        .filter(({ key }) => key !== target.key)
        .concat(relocateSubject(target, destination))
      return recordMoment(context, `Le rat déplace ${target.name} avec son Nen.`)
    }),
  ],
  '1217': [
    action('Manger le Galgaida', (context) => {
      context.material.used = true
      delete context.book.field.conditions.voix
      return setCondition(context, 'satiete', {
        name: 'Repas de Galgaida',
        value: 'Rassasié',
        until: time(context) + hour,
      })
    }),
  ],
  '10388': [
    action(
      'Poster le gardien devant une résidence',
      (context) => {
        const result = setProp(context, 'person', { name: 'Gardien en faction' })
        writeField(context, 'garde', context.target.trim() || context.site || 'Refuge')
        return result
      },
      [{ label: 'Résidence à garder' }],
    ),
  ],
  '14170': [
    action('Verser l’essence dans la réserve du véhicule', (context) => {
      context.material.used = true
      resource(context.book.field, 'fuel', 1)
      return recordMoment(context, 'Un litre de carburant est prêt pour le Roi du plastique.')
    }),
  ],
  '21449': [
    assemble('Déposer la pierre', 'rock'),
    action('Lancer la pierre vers la marque', (context) =>
      projectObject(context, { range: 6, peak: 2, form: 'rock', name: 'Pierre lancée', size: 0.3 }),
    ),
  ],
  '25003': [assemble('Poser le bloc rocheux', 'rock', 1.5)],
  '25008': [
    action('Faire tomber le gros rocher', (context) =>
      projectObject(context, {
        range: 4,
        peak: 4.1,
        fall: true,
        form: 'rock',
        name: 'Gros rocher',
        size: 3,
      }),
    ),
  ],
  '12322': [
    action('Allumer la lampe de poche', (context) => {
      const field = context.book.field
      const key = `pile:${context.material.key}`
      const charge = Number(field.fields[key] ?? 60)
      if (charge < 10) return 'La pile est déchargée.'
      writeField(context, key, String(charge - 10))
      return setCondition(context, 'lampe', {
        name: 'Lampe de poche',
        value: `Éclairée · pile restante ${charge - 10} min`,
        until: time(context) + 10 * minute,
      })
    }),
    action('Éteindre la lampe', (context) => {
      delete context.book.field.conditions.lampe
      return 'La lampe est éteinte.'
    }),
  ],
  '12354': [
    action(
      'Consulter le terminal',
      (context) => {
        writeField(context, 'note-terminal', context.target.trim())
        const { book } = context
        return `Terminal · ${book.jenny} J, ${book.specified.length} cartes imposées et ${book.visited.length} villes visitées.`
      },
      [{ label: 'Note à enregistrer (facultatif)' }],
    ),
  ],
  '12458': [
    action('Démarrer le chronomètre', (context) => {
      writeField(context, `chrono:${context.material.key}`, String(time(context)))
      return 'Le chronomètre est lancé.'
    }),
    action('Lire le temps écoulé', (context) => {
      const start = Number(context.book.field.fields[`chrono:${context.material.key}`])
      return start
        ? `Temps écoulé · ${Math.floor((time(context) - start) / 1000)} s.`
        : 'Démarre le chronomètre.'
    }),
  ],
  '13221': [
    action('Creuser à cet endroit', (context) => {
      const field = context.book.field
      const patch = `terre:${Math.round(context.position.x)}:${Math.round(context.position.y)}`
      if (field.fields[patch]) return 'Cet emplacement a déjà été creusé.'
      writeField(context, patch, 'Creusé')
      resource(field, 'earth', 1)
      return setProp(context, 'hole', { name: 'Terre déblayée' })
    }),
  ],
  '13332': [
    action('Attacher deux objets déposés', (context) => {
      const chosen = [Number(context.target), Number(context.detail)].filter(Boolean)
      const recent = chosen.length
        ? chosen.flatMap((key) => objectSubject(context, key) ?? [])
        : context.book.field.props.filter(({ key }) => key !== context.material.key).slice(-2)
      if (recent.length < 2) return 'Dépose deux objets avant de les attacher.'
      writeField(context, `liaison:${context.material.key}`, recent.map(({ key }) => key).join('+'))
      return setProp(context, 'rope', {
        name: `Lien · ${recent.map(({ name }) => name).join(' et ')}`,
      })
    }),
  ],
  '13596': [
    action(
      'Observer un repère à longue distance',
      (context) => {
        const city = cities.find(({ id }) => id === context.target)
        if (!city) return 'Pointe la longue-vue dans une direction.'
        context.showSite(city.id)
        return recordMoment(context, `La longue-vue révèle un repère de ${city.name}.`)
      },
      [{ label: 'Repère', options: cities.map(({ id, name }) => ({ label: name, value: id })) }],
    ),
  ],
  '13669': [
    assemble('Poser le ballon', 'ball'),
    action('Frapper le ballon', (context) =>
      projectObject(context, {
        range: 7.5,
        peak: 1.15,
        form: 'ball',
        name: 'Ballon après le tir',
        size: 0.5,
      }),
    ),
  ],
  '15979': [fill('Jarre'), pourOut('Jarre')],
  '15980': [fill('Jarre brune'), pourOut('Jarre brune')],
  '16445': [
    action('Charger la terre et la déposer ailleurs', (context) => {
      const { book, material } = context
      const key = `brouette:${material.key}`
      const loaded = book.field.fields[key] === 'Chargée'
      if (!resource(book.field, 'earth', loaded ? 1 : -1))
        return 'Creuse d’abord pour obtenir de la terre.'
      writeField(context, key, loaded ? 'Vide' : 'Chargée')
      return setProp(context, 'vehicle', {
        name: loaded ? 'Brouette déchargée' : 'Brouette chargée',
      })
    }),
  ],
  '17421': [action('Poser l’oreiller et dormir', startRest)],
  '17423': [action('Se couvrir et dormir', startRest)],
  '18232': [
    action('Se sécher avec la serviette', (context) => {
      delete context.book.field.conditions.mouillé
      return setCondition(context, 'sec', { name: 'Séché', value: 'La serviette a absorbé l’eau.' })
    }),
  ],
  '18790': [putOn('Attacher le masque', 'masque', 'Masque ajusté')],
  '21132': [
    assemble('Déposer la flèche ordinaire', 'projectile'),
    action('Tirer la flèche ordinaire avec l’arc équipé', (context) => {
      if (!context.book.equipped.includes('086')) return 'Équipe un arc avant de viser la marque.'
      context.material.used = true
      return setProp(context, 'projectile', {
        name: 'Flèche ordinaire dans la marque',
        placement: context.stage?.locate(8),
      })
    }),
  ],
  '21229': [assemble('Planter l’arbre', 'tree', 2.8)],
  '21244': [assemble('Planter le cactus', 'cactus', 1.4)],
  '21673': [assemble('Faire monter le lierre sur le mur', 'vine', 1.4)],
  '21761': [
    action('Boire un verre d’eau', (context) => {
      if (!resource(context.book.field, 'water', -1)) return 'Il faut un litre d’eau.'
      delete context.book.field.conditions.voix
      return recordMoment(context, 'Tu bois. Une éventuelle voix imitée disparaît.')
    }),
    assemble('Poser le verre', 'jar', 0.25),
  ],
  '21983': [
    action('Manger un repas avec la fourchette', (context) => {
      if (!resource(context.book.field, 'food', -1)) return 'Il faut un repas préparé.'
      delete context.book.field.conditions.voix
      return setCondition(context, 'satiete', {
        name: 'Repas consommé',
        value: 'Rassasié',
        until: time(context) + hour,
      })
    }),
    assemble('Poser la fourchette', 'projectile', 0.25),
  ],
  '21987': [
    action('Servir un repas dans l’assiette', (context) => {
      if (!(context.book.field.stock.food > 0)) return 'Fais d’abord préparer un repas.'
      return setProp(context, 'dish', { name: 'Assiette garnie', size: 0.45 })
    }),
  ],
  '23665': masonry('une brique'),
  '23669': masonry('un grand pavé'),
  '23670': masonry('un pavé'),
}
