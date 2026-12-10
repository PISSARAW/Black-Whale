import { titleOf } from '../catalogue'
import { owned } from '../book'
import { buyPack, packPrice, randomFrom } from '../activities'
import { cities } from '../locations'
import { findTradeProduct, knownInput as known, nearbyParticipants } from './worldRules'
import { day, hour } from './state'
import {
  action,
  options,
  queue,
  recordMoment,
  setCondition,
  setProp,
  spendUse,
  time,
  writeField,
  type Effects,
} from './play'

const deceased = options('Destinataire', [
  'Un habitant disparu de l’île',
])
const tales = [
  'Le marchand sans ombre suit les traces d’un animal qui change de forme à chaque croisement.',
  'La navigatrice franchit trois portes : la troisième débouche sur la place d’où elle était partie.',
  'Le joueur se trompe de poche, puis découvre que la carte dont il se croyait privé était devenue un objet.',
  'Un jardinier retrouve l’ombre de son arbre dans le reflet d’un étang où nul poisson n’avait encore nagé.',
]
const forecastOptions = options('Hypothèse', [
  'Acheter un paquet',
  'Gagner au casino',
  'Quitter l’île',
])
export const serviceEffects: Effects = {
  '023': [
    action('Ouvrir le livre', (context) => {
      const field = context.book.field
      const key = `récit:${context.material.key}`
      const bookmarked = field.fields[`marque-page:${context.material.key}`] === 'posé'
      const fresh = randomFrom(tales.filter((tale) => tale !== field.fields[key]))!
      const story = bookmarked ? (field.fields[key] ?? fresh) : fresh
      writeField(context, key, story)
      return story
    }),
    action('Poser ou retirer le marque-page', (context) => {
      const field = context.book.field
      const key = `marque-page:${context.material.key}`
      writeField(context, key, field.fields[key] === 'posé' ? 'retiré' : 'posé')
      return `Marque-page ${field.fields[key]}.`
    }),
  ],
  '024': [
    action(
      'Programmer le documentaire de 30 h',
      (context) => {
        const { book } = context
        const forecasts: Record<string, string> = {
          'Acheter un paquet':
            book.jenny < packPrice
              ? 'Le marchand refuse le paiement.'
              : 'Le paquet débite 10 000 J et présente trois sorts.',
          'Gagner au casino':
            book.luck === 'star'
              ? 'Le prochain coup a la faveur du dé.'
              : 'La machine exige trois 7. Le résultat reste incertain.',
          'Quitter l’île':
            'Elena valide un billet ou un coffret. Le sort Sortie constitue une autre voie.',
        }
        const result = forecasts[context.target]
        if (!result) return 'Choisis une hypothèse.'
        return queue(
          context,
          {
            label: `Documentaire · ${context.target}`,
            event: `documentaire:${context.material.key}`,
            value: result,
          },
          30 * hour,
        )
      },
      [forecastOptions],
    ),
    action('Visionner et enregistrer', (context) => {
      const result = context.book.field.fields[`documentaire:${context.material.key}`]
      return result
        ? recordMoment(context, `Enregistrement · ${result}`)
        : 'Le documentaire de 30 h est encore en cours ou n’a pas été programmé.'
    }),
  ],
  '026': [
    action(
      'Confier un travail aux nains et dormir',
      (context) => {
        const stock = context.target === 'Récolter' ? 'fruit' : 'earth'
        if ((context.book.field.stock[stock] ?? 0) < 1)
          return 'Réalise d’abord ce travail toi-même pour le confier aux nains.'
        return queue(
          context,
          { label: `Travail des nains · ${context.target}`, event: `stock:${stock}`, amount: 7 },
          8 * hour,
        )
      },
      [options('Travail', ['Récolter', 'Déblayer'])],
    ),
  ],
  '027': [
    action(
      'Présenter un laissez-passer',
      (context) => {
        if (!context.target || !spendUse(context.material, 1000))
          return 'Il faut une destination et un billet inutilisé.'
        writeField(context, 'passage', context.target)
        context.visitSite(context.target)
        return recordMoment(context, 'Le billet ouvre l’accès à ce lieu.')
      },
      [
        {
          label: 'Destination',
          options: cities
            .map(({ id, name }) => ({ label: name, value: id }))
            .concat([{ label: 'Pièce des récompenses de Limeiro', value: '87' }]),
        },
      ],
    ),
  ],
  '028': [
    action(
      'Régler les émotions entre deux personnes',
      (context) => {
        const [from, to, mood, intensity] = context.target.split('/')
        const level = Number(intensity)
        if (from === to || !context.book.met.includes(from) || !context.book.met.includes(to))
          return 'Choisis deux autres joueurs rencontrés.'
        if (
          ![
            'amitié',
            'joie',
            'confiance',
            'peur',
            'rivalité',
            'colère',
            'tristesse',
            'admiration',
            'jalousie',
            'surprise',
          ].includes(mood) ||
          !Number.isInteger(level) ||
          level < 1 ||
          level > 10
        )
          return 'Utilise une émotion connue et une intensité de 1 à 10.'
        return setCondition(context, `sentiment:${from}:${to}`, {
          name: 'Sentiment réglé',
          value: `${from} → ${to} · ${mood} ${level}/10`,
        })
      },
      [{ label: 'Réglage', hint: 'Ex. lat/mot/confiance/7' }],
    ),
  ],
  '029': [
    action(
      'Réserver un produit vendu en boutique',
      (context) => {
        const product = findTradeProduct(context.target)
        if (!product) return 'Choisis un produit commercial disponible.'
        if ((context.material.uses ?? 0) >= 1000) return 'Le carnet est épuisé.'
        const before = context.book.jenny
        const result = buyPack(context.book, context.now)
        if (context.book.jenny < before) spendUse(context.material, 1000)
        return result
      },
      [options('Produit commercial', ['Paquet de sorts de Masadora'])],
    ),
  ],
  '030': [
    action(
      'Demander une faveur au joueur assis',
      (context) => {
        const participant = nearbyParticipants(context).find(({ id }) => id === context.target)
        if (!participant) return 'Demande à une personne rencontrée et présente de s’asseoir.'
        if (!spendUse(context.material, 1)) return 'Cette faveur a déjà été utilisée.'
        context.showSite(participant.city)
        return recordMoment(context, `${participant.name} indique un repère de sa ville.`)
      },
      [known],
    ),
  ],
  '031': [
    action(
      'Envoyer une carte postale',
      (context) => {
        if (
          !deceased.options?.some(({ value }) => value === context.target) ||
          !context.detail.trim()
        )
          return 'Adresse le message à un défunt.'
        const field = context.book.field
        if (field.jobs.some(({ key }) => key === context.material.key))
          return 'Une réponse est déjà attendue.'
        if (!spendUse(context.material, 1000)) return 'Le lot de cartes est épuisé.'
        return queue(
          context,
          {
            label: `Réponse de ${context.target}`,
            event: 'letter',
            value: `J’ai reçu ton message au sujet de « ${context.detail.trim()} ».`,
          },
          day,
        )
      },
      [deceased, { label: 'Message' }],
    ),
  ],
  '032': [
    action(
      'Prendre la voix choisie',
      (context) => {
        if (!context.target || !spendUse(context.material, 500))
          return 'Choisis une voix et prends un bonbon disponible.'
        return setCondition(context, 'voix', { name: 'Voix imitée', value: context.target })
      },
      [{ label: 'Voix à imiter' }],
    ),
  ],
  '033': [
    action(
      'Manger un biscuit hormonal',
      (context) => {
        if (!spendUse(context.material, 200)) return 'La boîte est vide.'
        delete context.book.field.conditions.voix
        return setCondition(context, 'sexe', {
          name: 'Transformation hormonale',
          value: context.target || 'Sexe transformé',
          until: time(context) + day,
        })
      },
      [options('Forme temporaire', ['Féminine', 'Masculine'])],
    ),
  ],
  '034': [
    action(
      'Faire remplir le questionnaire',
      (context) => {
        const person = nearbyParticipants(context).find(({ id }) => id === context.target)
        if (!person || !context.detail.trim())
          return 'Pose une question à un joueur rencontré et présent.'
        return recordMoment(
          context,
          `${person.name} répond sincèrement : « Je t’ai vu avec ${owned(context.book).length} cartes. »`,
        )
      },
      [known, { label: 'Question sur toi-même' }],
    ),
  ],
  '035': [
    action('Apprivoiser le chat', (context) => {
      writeField(context, `compagnon:${context.material.key}`, 'Chat caméléon apprivoisé')
      return setProp(context, 'creature', { name: 'Chat caméléon' })
    }),
    action(
      'Changer sa forme en gardant son volume',
      (context) => {
        if (!context.book.field.fields[`compagnon:${context.material.key}`])
          return 'Apprivoise d’abord le chat.'
        return setProp(context, 'creature', { name: context.target || 'Chat caméléon', size: 1 })
      },
      [options('Forme animale', ['Petit éléphant', 'Grand hamster', 'Chat caméléon'])],
    ),
  ],
  '036': [
    action(
      'Fermer la salle avec l’objet cassé',
      (context) => {
        const field = context.book.field
        const item = context.book.material.find(({ key }) => key === Number(context.target))
        if (!item || field.fields[`repair:${item.key}`] !== 'cassé')
          return 'Indique le numéro d’exemplaire d’un objet cassé.'
        return queue(
          context,
          { label: `Réparation de ${titleOf(item.id)}`, event: 'repair', value: String(item.key) },
          day,
        )
      },
      [{ label: 'Numéro d’exemplaire marqué cassé' }],
    ),
  ],
}
