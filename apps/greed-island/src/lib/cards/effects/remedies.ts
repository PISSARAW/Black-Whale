import type { ObjectContext } from '../objects'
import { day, hour, resource } from './state'
import { nearbyParticipants } from './worldRules'
import {
  action,
  options,
  queue,
  recordMoment,
  setCondition,
  spendUse,
  time,
  writeField,
  type Effects,
} from './play'

const familiarTarget = [{ label: 'Joueur rencontré à proximité', hint: 'lat, mot, gor ou his' }]
function dose(
  context: ObjectContext,
  key: 'age' | 'weight' | 'height',
  config: { amount: number; cap: number; unit: string },
) {
  const field = context.book.field
  const next = Number(field.fields[key]) + config.amount
  if (!spendUse(context.material, config.cap)) return 'Le flacon est vide.'
  if (next <= 0) {
    writeField(context, 'santé', 'K.-O.')
    return recordMoment(context, 'La dose dépasse la limite du corps. Le personnage est K.-O.')
  }
  writeField(context, key, String(next))
  delete field.conditions.voix
  return recordMoment(context, `Nouveau profil du personnage · ${next} ${config.unit}.`)
}

export const remedyEffects: Effects = {
  '064': [
    action(
      'Embrasser la pilule et la proposer à la cible',
      (context) => {
        const person = nearbyParticipants(context).find(({ id }) => id === context.target)
        if (!person) return 'Approche-toi de la personne choisie.'
        if (!spendUse(context.material, 500)) return 'Le flacon est vide.'
        return setCondition(context, `attachement:${person.id}`, {
          name: 'Attachement enchanté',
          value: person.name,
          until: time(context) + 7 * day,
        })
      },
      familiarTarget,
    ),
  ],
  '065': [
    action('Prendre une pilule · −1 an', (context) =>
      dose(context, 'age', { amount: -1, cap: 100, unit: 'ans' }),
    ),
  ],
  '066': [
    action('Prendre une pilule · −1 kg', (context) =>
      dose(context, 'weight', { amount: -1, cap: 200, unit: 'kg' }),
    ),
  ],
  '067': [
    action('Prendre une pilule · +1 cm', (context) => {
      const result = dose(context, 'height', { amount: 1, cap: 100, unit: 'cm' })
      return Number(context.book.field.fields.age) >= 20
        ? result
        : `${result} La prise est déconseillée avant 20 ans.`
    }),
  ],
  '068': [
    action('Prendre une pilule de vigueur', (context) => {
      if (!spendUse(context.material, 500)) return 'Le flacon est vide.'
      return setCondition(context, 'vigueur', {
        name: 'Vigueur accrue',
        value: 'Endurance augmentée',
      })
    }),
  ],
  '069': [
    action(
      'Appliquer le produit',
      (context) => {
        if (!spendUse(context.material, 10)) return 'Le flacon est vide.'
        const field = context.book.field
        writeField(context, 'hair', String(Number(field.fields.hair) + 1))
        if (context.target === 'Mains nues')
          writeField(context, 'mains', 'Poils apparus sur les mains')
        return recordMoment(
          context,
          context.target === 'Mains nues'
            ? 'Pousse sur la tête et les mains.'
            : 'Pousse sur la tête, mains protégées.',
        )
      },
      [options('Application', ['Avec des gants', 'Mains nues'])],
    ),
  ],
  '070': [
    action(
      'Boire 1 L par jour durant une semaine',
      (context) => {
        const field = context.book.field
        if (!context.target.trim()) return 'Décris la musculature visée.'
        if (field.jobs.some(({ key }) => key === context.material.key))
          return 'Un cycle est déjà en cours.'
        const used = context.material.uses ?? 0
        if (used >= 70) return 'Les 70 bouteilles ont été utilisées.'
        context.material.uses = used + 7
        return queue(
          context,
          {
            label: 'Cycle de sept prises quotidiennes',
            event: 'musculature',
            value: context.target,
          },
          7 * day,
        )
      },
      [{ label: 'Musculature recherchée' }],
    ),
  ],
  '071': [
    action('Vaporiser les phéromones', (context) => {
      const people = nearbyParticipants(context)
      const details = people.map(({ name }) => name).join(', ')
      return setCondition(context, 'attire', {
        name: 'Phéromones incontrôlées',
        value: details || 'Les personnes rencontrées peuvent te suivre.',
        until: time(context) + hour,
      })
    }),
  ],
  '072': [
    action(
      'Insérer une photo du visage souhaité',
      (context) => {
        const field = context.book.field
        const key = `repair:${context.material.key}`
        if (field.fields[key] === 'cassé')
          return 'La machine est cassée. Utilise la Salle de réparation.'
        if (!context.target.trim()) return 'Décris le visage sur la photo.'
        if (!resource(field, 'photos', -1)) return 'Il faut une photographie dans le carnet.'
        const failed = Math.random() < 0.05
        const broken = Math.random() < 0.01
        if (!failed) writeField(context, 'visage', context.target.trim())
        if (broken) writeField(context, key, 'cassé')
        return recordMoment(
          context,
          `${failed ? 'L’opération a échoué.' : 'Le visage est remodelé.'}${broken ? ' La machine s’est cassée.' : ''}`,
        )
      },
      [{ label: 'Visage figurant sur la photo' }],
    ),
  ],
}
