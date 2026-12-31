import type { ObjectContext } from '../objects'
import { changeBalance } from '../book'
import { seaPassages } from './seaPassages'
import { randomFrom } from '../activities'
import { materialPlaces } from '../locations'
import { shiso, rockyArea, northernCape } from '@black-whale/island-kit/geography'
import { day, hour, minute, resource } from './state'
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

const names = ['Renard du jardin', 'Oiseau des brumes', 'Cerf de l’île']
const fruits = ['pomme', 'poire', 'figue', 'prune']
export function followSeaPassage(context: ObjectContext) {
  if (context.site !== '95') return 'Entre dans la grotte matérialisée.'
  if (context.target !== context.book.field.fields['grotte-mer'])
    return 'Le passage s’enfonce en boucle. Tu reviens dans la même chambre.'
  context.visitSite('68')
  return recordMoment(context, 'Tu as trouvé le chemin de la surface.')
}

export const placeEffects: Effects = {
  '000': [
    action('Prendre possession du château', (context) => {
      writeField(context, 'titre', 'Souverain de Limeiro')
      context.visitSite('85')
      return recordMoment(context, 'Le château et ses 10 000 habitants reconnaissent le souverain.')
    }),
    action(
      'Promulguer un ordre',
      (context) => {
        if (!context.book.field.fields.titre) return 'Prends d’abord possession de Limeiro.'
        if (!context.target.trim()) return 'Énonce une loi ou une directive.'
        writeField(context, 'loi', context.target.trim())
        return recordMoment(context, `Limeiro applique une nouvelle directive · ${context.target}.`)
      },
      [{ label: 'Directive pour les habitants' }],
    ),
  ],
  '001': [
    action('Approcher les animaux du jardin', (context) => {
      const animal = randomFrom(names) ?? names[0]
      writeField(context, `compagnon:${context.material.key}`, animal)
      context.visitSite('93')
      return recordMoment(context, `Un ${animal.toLowerCase()} s’est familiarisé avec toi.`)
    }),
  ],
  '002': [
    action('Explorer la grotte changeante', (context) => {
      const passage = randomFrom(seaPassages)!
      const previous = context.book.field.fields['grotte-mer']
      const next =
        passage === previous
          ? passage === 'puits central'
            ? 'galerie ouest'
            : 'puits central'
          : passage
      writeField(context, 'grotte-mer', next)
      context.visitSite('95')
      return recordMoment(
        context,
        'La grotte s’est reconfigurée. Retrouve le passage vers la surface.',
      )
    }),
    action('Suivre un passage de la grotte', followSeaPassage, [options('Passage', seaPassages)]),
  ],
  '004': [
    action('Prendre un bain de 30 minutes', (context) => {
      const field = context.book.field
      const key = `bain:${context.material.key}`
      const date = Math.floor(time(context) / day).toString()
      if (field.fields[key] === date) return 'Le bain quotidien a déjà été pris.'
      writeField(context, key, date)
      return queue(
        context,
        { label: 'Bain thermal', event: 'peau', value: 'Lisse et soignée' },
        30 * minute,
      )
    }),
  ],
  '005': [
    action('Traverser la cavité', (context) => {
      const field = context.book.field
      if (field.fields['grotte-retour']) return 'Le passage de retour est encore ouvert.'
      const destination = randomFrom([shiso, rockyArea, northernCape]) ?? shiso
      writeField(context, 'grotte-retour', String(context.material.key))
      writeField(context, 'grotte-retour-point', `${destination.x + 0.9},${destination.y + 1.65}`)
      context.travel(destination)
      return recordMoment(context, 'La cavité a débouché dans un secteur désert de l’île.')
    }),
    action('Revenir gratuitement par la cavité', (context) => {
      if (!context.book.field.fields['grotte-retour']) return 'Traverse d’abord la cavité.'
      delete context.book.field.fields['grotte-retour']
      delete context.book.field.fields['grotte-retour-point']
      context.visitSite('97')
      return recordMoment(context, 'Retour gratuit à la cavité.')
    }),
  ],
  '006': [
    action('Puiser la source et laisser fermenter', (context) =>
      queue(
        context,
        {
          label: 'Fermentation de la source',
          event: `stock:${randomFrom(['Hydromel', 'Cidre', 'Vin fruité'])}`,
        },
        7 * day,
      ),
    ),
  ],
  '008': [
    action('Relâcher un poisson dans l’étang', (context) => {
      const field = context.book.field
      if (field.jobs.some(({ key }) => key === context.material.key))
        return 'Un poisson est déjà en cours de reproduction.'
      if (!resource(field, 'fish', -1)) return 'Pêche d’abord un poisson.'
      return queue(
        context,
        { label: 'Reproduction dans l’étang', event: 'stock:fish', amount: 2 },
        day,
      )
    }),
  ],
  '009': [
    action('Récolter les fruits', (context) => {
      const field = context.book.field
      if (field.jobs.some(({ key }) => key === context.material.key))
        return 'Les fruits repousseront le lendemain.'
      const count = 2 + Math.floor(Math.random() * 5)
      resource(field, 'fruit', count)
      queue(context, { label: 'Repousse des fruits', event: 'arbre', value: 'Fruits mûrs' }, day)
      return recordMoment(context, `${count} fruits récoltés · ${randomFrom(fruits)}.`)
    }),
  ],
  '055': [
    action(
      'Confier un grief au gérant',
      (context) => {
        const rival = context.book.met.includes(context.target)
        if (!rival || !context.detail.trim())
          return 'Désigne un rival rencontré, puis explique le grief.'
        const paid = context.detail.toLowerCase().startsWith('grave ')
        if (paid && !changeBalance(context.book, -1_000))
          return 'Il faut 1 000 J pour convenir d’une sanction renforcée.'
        if (paid) context.book.rivalMoves[context.target] = 'start'
        return setCondition(context, `grief:${context.target}`, {
          name: 'Sanction du gérant',
          value: paid
            ? 'Le rival est renvoyé à Shiso'
            : 'Le rival est écarté de l’échange pendant une heure',
          until: time(context) + hour,
        })
      },
      [
        { label: 'Identifiant du rival rencontré (lat, mot, gor, his)' },
        { label: 'Grief (préfixe « grave » pour la sanction renforcée)' },
      ],
    ),
  ],
  '056': [
    action(
      'Développer une photo du passé',
      (context) => {
        const { moments } = context.book.field
        const date = context.target ? Date.parse(context.target) : moments.at(-1)?.date
        if (!date || !Number.isFinite(date) || date > time(context))
          return 'Renseigne une date et une heure déjà vécues.'
        const frames = moments
          .filter((item) => item.date <= date)
          .slice(context.detail === 'Séquence' ? -3 : -1)
        if (!frames.length) return 'Le carnet ne contient aucun souvenir de cette époque.'
        resource(context.book.field, 'photos', frames.length)
        writeField(
          context,
          `photo:${context.material.key}`,
          frames.map(({ label }) => label).join(' → '),
        )
        return recordMoment(
          context,
          `${frames.length} tirage(s) développé(s) à partir des souvenirs.`,
        )
      },
      [
        { label: 'Date et heure ISO (vide pour le dernier souvenir)' },
        options('Tirage', ['Photo', 'Séquence']),
      ],
    ),
  ],
  '057': [
    action('Créer une pièce secrète ici', (context) => {
      const field = context.book.field
      const has = field.props.some(({ key }) => key === context.material.key)
      if (has) {
        context.visitSite('103')
        return 'Tu entres seul dans ta pièce secrète.'
      }
      const result = setProp(context, 'hideout', { name: 'Pièce secrète', size: 2 })
      context.visitSite('103')
      return result
    }),
  ],
  '058': [
    action(
      'Visionner le secret en privé',
      (context) => {
        if (!context.book.met.includes(context.target)) return 'Désigne un joueur rencontré.'
        const stack = context.book.rivals[context.target] ?? []
        const clue = stack.find(({ original }) => original)
        return clue
          ? `Projection privée · une carte a été transformée dans ce classeur.`
          : `Projection privée · ce joueur dissimule ${stack.length} carte(s) dans ses affaires.`
      },
      [{ label: 'Identifiant du joueur rencontré (lat, mot, gor, his)' }],
    ),
  ],
  '059': [
    action(
      'Étudier une langue pendant 1 heure',
      (context) => {
        if (!context.target.trim()) return 'Choisis d’abord une langue.'
        return queue(
          context,
          {
            label: `Étude · ${context.target}`,
            event: `stock:langue:${context.target}`,
            amount: 60,
          },
          hour,
        )
      },
      [{ label: 'Langue' }],
    ),
    action(
      'Activer le minuteur',
      (context) => {
        const field = context.book.field
        const key = `langue:${context.target}`
        const charge = field.stock[key] ?? 0
        if (!charge) return 'Il faut d’abord charger une langue par l’étude.'
        if (field.conditions.langue?.until && field.conditions.langue.until > time(context))
          return 'Une langue est déjà active.'
        resource(field, key, -charge)
        return setCondition(context, 'langue', {
          name: 'Langue maîtrisée',
          value: context.target,
          until: time(context) + charge * minute,
        })
      },
      [{ label: 'Langue étudiée' }],
    ),
  ],
  '060': [
    action(
      'Demander la restitution d’un objet perdu',
      (context) => {
        const field = context.book.field
        if (field.jobs.some(({ key }) => key === context.material.key))
          return 'Une livraison est déjà en cours.'
        const prop = field.props.find(
          ({ key, name }) =>
            key === Number(context.target) ||
            name.toLowerCase() === context.target.toLowerCase().trim(),
        )
        if (!prop) return 'Décris un objet effectivement déposé dans le monde.'
        const since = Number(field.fields[`dépot:${prop.key}`] ?? time(context))
        if (time(context) - since < 30 * day)
          return 'L’objet doit être perdu depuis au moins un mois.'
        const placement = context.stage?.locate(2.65) ?? prop.placement
        field.props = field.props.filter(({ key }) => key !== prop.key)
        return queue(
          context,
          {
            label: `Livraison de ${prop.name}`,
            event: 'delivery',
            delivery: {
              ...prop,
              placement,
              point: placement?.point ?? prop.point,
              motion: undefined,
            },
          },
          day,
        )
      },
      [{ label: 'Nom exact de l’objet' }],
    ),
  ],
  '061': [
    action('Lancer l’examen · 500 J', (context) => {
      if (!changeBalance(context.book, -500))
        return 'Le terminal exige 500 J et de la place pour la monnaie.'
      const fields = context.book.field.fields
      const abnormal =
        fields.forme === 'Fantôme' || fields.santé === 'Anomalie' || fields.santé === 'K.-O.'
      return recordMoment(
        context,
        abnormal ? 'Bilan · anomalie détectée.' : 'Bilan · aucune anomalie détectée.',
      )
    }),
  ],
  '062': [
    action(
      'Donner un ordre au club pendant 1 heure intérieure',
      (context) => {
        const field = context.book.field
        if (!context.target.trim())
          return 'Formule un ordre pour les personnes présentes dans le club.'
        field.offset += day
        return recordMoment(
          context,
          `Club du roi · ordre exécuté : ${context.target}. Un jour s’est écoulé dehors.`,
        )
      },
      [{ label: 'Ordre' }],
    ),
  ],
  '063': [
    action(
      'Commander et récupérer le complément nutritif',
      (context) => {
        if (!context.target.trim()) return 'Choisis un plat.'
        resource(context.book.field, 'meals', 1)
        return setCondition(context, 'satiete', {
          name: 'Satiété illusoire',
          value: context.target,
          until: time(context) + hour,
        })
      },
      [{ label: 'Plat demandé' }],
    ),
  ],
}

export function enterManifestation(context: Parameters<typeof setProp>[0]) {
  const site = materialPlaces[context.material.id]
  if (!site) return ''
  context.visitSite(site)
  return 'Tu entres dans le lieu matérialisé.'
}
