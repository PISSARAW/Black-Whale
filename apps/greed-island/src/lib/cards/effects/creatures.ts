import { titleOf } from '../catalogue'
import { randomFrom } from '../activities'
import { day, hour, resource, year } from './state'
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

const talents = [
  'athlétisme',
  'arts',
  'politique',
  'musique',
  'pilotage',
  'écriture',
  'jeu',
  'interprétation',
  'gestion',
]
const eggEffects: Effects = Object.fromEntries(
  talents.map((talent, index) => {
    const id = String(37 + index).padStart(3, '0')
    return [
      id,
      [
        action(
          'Organiser 3 h d’incubation quotidienne',
          (context) => {
            const years =
              { 'Intense · 1 an': 1, 'Régulier · 5 ans': 5, 'Faible · 10 ans': 10 }[
                context.target
              ] ?? 10
            const field = context.book.field
            if (field.fields[`talent:${talent}`]) return 'Ce talent est déjà acquis.'
            return queue(
              context,
              {
                label: `Éclosion · ${talent}`,
                event: `talent:${talent}`,
                value: `Expert · ${years * 365 * 3} h d’incubation`,
              },
              years * year,
            )
          },
          [
            options('Intensité du désir', [
              'Intense · 1 an',
              'Régulier · 5 ans',
              'Faible · 10 ans',
            ]),
          ],
        ),
      ],
    ]
  }),
)

function uniqueDay(context: ObjectContext) {
  const date = String(Math.floor(time(context) / day))
  const key = `quotidien:${context.material.key}`
  if (date === context.book.field.fields[key]) return false
  writeField(context, key, date)
  return true
}

function showCompanion(context: ObjectContext, state: string) {
  writeField(context, `compagnon:${context.material.key}`, state)
  return setProp(context, 'creature', { name: titleOf(context.material.id) })
}

export const creatureEffects: Effects = {
  ...eggEffects,
  '046': [
    action('Préparer le bain quotidien', (context) => {
      if (!uniqueDay(context)) return 'La poudre a déjà été récupérée aujourd’hui.'
      resource(context.book.field, 'gold', 500)
      return recordMoment(context, 'Environ 500 g d’or sont récupérés dans l’eau du bain.')
    }),
  ],
  '047': [
    action('Confier ton sommeil à la jeune fille', (context) =>
      setCondition(context, 'repos', {
        name: 'Sommeil délégué',
        value: 'Reste actif pendant 24 h',
        until: time(context) + day,
      }),
    ),
  ],
  '048': [
    action('Rester auprès de la jeune fille', (context) => {
      const field = context.book.field
      writeField(context, 'mood', 'Calme')
      delete field.conditions.humeur
      const result = setProp(context, 'person', { name: 'Fille aux parfums' })
      setCondition(context, 'parfum', {
        name: 'Parfum apaisant',
        value: 'Stress dissipé à proximité',
      })
      return result
    }),
  ],
  '049': [
    action('Installer la sirène dans un bassin', (context) => {
      if (!resource(context.book.field, 'water', -1))
        return 'Il faut un litre d’eau pour préparer le bassin.'
      return showCompanion(context, 'Sirène installée dans un milieu favorable')
    }),
    action('Écouter la sirène chanter', (context) => {
      if (!context.book.field.fields[`compagnon:${context.material.key}`])
        return 'Installe d’abord la sirène dans son bassin.'
      return setCondition(context, 'chant', {
        name: 'Chant de la sirène',
        value: 'Mélodie claire · calme',
        until: time(context) + hour,
      })
    }),
  ],
  '050': [
    action('Élever la prochaine génération', (context) => {
      const key = `compagnon:${context.material.key}`
      const forms = ['Dinosaure des marais', 'Dinosaure des prairies', 'Dinosaure des rochers']
      const next = randomFrom(forms.filter((form) => form !== context.book.field.fields[key]))
      return queue(
        context,
        { label: 'Croissance d’une génération de dinosaures', event: key, value: next },
        day,
      )
    }),
  ],
  '051': [
    action('Soigner et éduquer le dragon', (context) => {
      context.material.uses = (context.material.uses ?? 0) + 1
      return showCompanion(
        context,
        (context.material.uses ?? 0) >= 3
          ? 'Dragon capable de parler'
          : 'Dragon sociable pendant son apprentissage',
      )
    }),
    action('Écouter le dragon', (context) =>
      (context.material.uses ?? 0) >= 3
        ? recordMoment(context, 'Le dragon dit : « Je peux parler maintenant. »')
        : 'Le dragon apprend encore.',
    ),
  ],
  '052': [
    action('Récolter la perle', (context) => {
      if ((context.material.uses ?? 0) > 0 || !uniqueDay(context))
        return 'Ce criquet a déjà donné sa perle.'
      context.material.uses = 1
      resource(context.book.field, 'pearl', 1)
      return recordMoment(context, 'Une perle est ajoutée au carnet de ressources.')
    }),
    action('Attendre la pullulation', (context) =>
      queue(
        context,
        { label: 'Pullulation des criquets à perles', event: 'stock:pearl', amount: 12 },
        12 * year,
      ),
    ),
  ],
  '053': [
    action('Laisser le lucane former une colonie', (context) => {
      if (context.book.field.jobs.some(({ key }) => key === context.material.key))
        return 'Le lucane sortira au crépuscule.'
      showCompanion(context, 'Colonie d’insectes au service du lucane')
      const now = time(context)
      const dusk = Math.floor(now / day) * day + 18 * hour
      return queue(
        context,
        {
          label: 'Sortie du lucane au crépuscule',
          event: `lucane:${context.material.key}`,
          value: String(now < dusk ? dusk : dusk + day),
        },
        now < dusk ? dusk - now : dusk + day - now,
      )
    }),
  ],
  '054': [
    action('Relâcher le papillon capturé', (context) => {
      context.material.used = true
      writeField(context, 'famille', 'Prospérité sur plusieurs générations')
      return recordMoment(context, 'La prospérité du papillon accompagne désormais ta famille.')
    }),
  ],
  '098': [
    action('Mélanger 5 g d’or à sa nourriture', (context) => {
      const field = context.book.field
      if (!(field.stock.gold >= 5)) return 'Il faut 5 g d’or.'
      if (!uniqueDay(context)) return 'Le chien a déjà reçu sa ration quotidienne.'
      resource(field, 'gold', -5)
      resource(field, 'silver', 1_000)
      return recordMoment(context, 'Le Chien d’argent produit 1 kg d’argent.')
    }),
  ],
  '099': [
    action(
      'Confier une tâche au Panda domestique',
      (context) => {
        const field = context.book.field
        if (!context.target) return 'Choisis une tâche.'
        if (context.target === 'Garder l’enfant' && !field.fields.enfant)
          return 'Il n’y a pas d’enfant à garder.'
        if (context.target === 'Cuisiner')
          return queue(context, { label: 'Cuisine du Panda', event: 'stock:food', amount: 2 }, hour)
        return queue(
          context,
          { label: `Panda · ${context.target}`, event: 'maison', value: context.target },
          hour,
        )
      },
      [options('Tâche', ['Cuisiner', 'Ranger la maison', 'Garder l’enfant', 'Jardiner', 'Coudre'])],
    ),
  ],
}
