import { cureVillage } from '../activities'
import { equipmentStage } from './materialPresentation'
import { objectSubject } from './worldObjects'
import { changeBalance, owned } from '../book'
import { randomFrom } from '../activities'
import { cities, participants } from '../locations'
import { cityFor } from '../spellContext'
import { resolveEquipmentSpell } from '../spells'
import { shiso } from '@black-whale/island-kit/geography'
import { activeCondition, day, hour, minute, resource } from './state'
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
import { nearbyParticipants } from './worldRules'
import type { ObjectContext } from '../objects'

const rivalInput = {
  label: 'Joueur',
  options: participants.map(({ id, name }) => ({ label: name, value: id })),
}
const errant = { bank: 'fortune errante', source: 'Rubis errant', value: 300_000 }
const lonely = { bank: 'fortune solitaire', source: 'Saphir de solitude', value: 300_000 }

function fortune(context: ObjectContext, terms: typeof errant) {
  const { book, material, city } = context
  if (material.uses) return 'La fortune de cet exemplaire a déjà été ouverte.'
  material.uses = 1
  resource(book.field, terms.bank, terms.value)
  if (terms === lonely) writeField(context, 'isolement', 'Vie solitaire')
  else {
    const location = city ?? context.site ?? 'prairie'
    writeField(context, 'errance-lieu', location)
    writeField(context, 'errance-depuis', String(time(context)))
  }
  return recordMoment(context, `${terms.source} · fortune portée au compte de l’expédition.`)
}

const withdrawFortune = (terms: typeof errant) =>
  action('Prendre 10 000 J sur la fortune', (context) => {
    const { book, material } = context
    if (!material.uses || (book.field.stock[terms.bank] ?? 0) < 10_000)
      return 'Il n’y a plus de coupure disponible pour cette fortune.'
    if (!changeBalance(book, 10_000)) return 'Libère une poche pour recevoir la coupure.'
    resource(book.field, terms.bank, -10_000)
    return recordMoment(context, 'Une coupure de 10 000 J rejoint tes poches libres.')
  })

function weapons(context: ObjectContext, ids: string[]) {
  const { book } = context
  const person = nearbyParticipants(context).find(({ id }) => id === context.target)
  if (!person) return 'Il faut atteindre un adversaire rencontré à courte portée.'
  const timepoint = time(context)
  if (
    activeCondition(book.field, `paladin:${person.id}`, timepoint) ||
    activeCondition(book.field, `forteresse:${person.id}`, timepoint)
  ) {
    return 'Le coup est porté. Le Collier du Paladin ou Forteresse neutralise son sort.'
  }
  const id = randomFrom(ids)!
  return resolveEquipmentSpell({
    ...context,
    stage: equipmentStage(context),
    copy: { key: context.material.key, id },
  })
}

export const equipmentEffects: Effects = {
  '073': [
    action('Porter le jade contre le prochain malheur', (context) =>
      setCondition(context, 'jade', {
        name: 'Jade des ténèbres',
        value: 'Le prochain malheur sera détourné',
      }),
    ),
  ],
  '074': [
    action(
      'Cultiver une amitié durable',
      (context) => {
        const person = nearbyParticipants(context).find(({ id }) => id === context.target)
        if (!person || !['gor', 'his'].includes(person.id))
          return 'Rencontre une personne dont le profil correspond à l’aigue-marine.'
        writeField(context, `amitie:${person.id}`, 'Amitié durable')
        return recordMoment(context, `${person.name} devient un allié durable.`)
      },
      [rivalInput],
    ),
  ],
  '075': [
    action('Porter l’alexandrite et accepter l’événement', (context) => {
      const { book } = context
      if (Math.random() < 0.5) {
        resource(book.field, 'pearl', 1)
        return recordMoment(context, 'Un événement exceptionnel t’a fait découvrir une perle.')
      }
      const destination = randomFrom(cities)!
      context.travel(destination.point)
      return recordMoment(
        context,
        `Un événement exceptionnel t’a fait dévier vers ${destination.name}.`,
      )
    }),
  ],
  '076': [
    action('Accepter la fortune et l’errance', (context) => fortune(context, errant)),
    withdrawFortune(errant),
  ],
  '077': [
    action(
      'Recevoir les spécialistes de la beauté',
      (context) => {
        writeField(context, 'style', context.target || 'Apparence lumineuse')
        setProp(context, 'person', { name: 'Spécialiste de la beauté' })
        return recordMoment(
          context,
          'Des spécialistes se rassemblent et transforment ton apparence.',
        )
      },
      [
        options('Nouvelle apparence', [
          'Apparence lumineuse',
          'Tenue de cérémonie',
          'Allure naturelle',
        ]),
      ],
    ),
  ],
  '078': [
    action('Accepter la fortune et la solitude', (context) => fortune(context, lonely)),
    withdrawFortune(lonely),
  ],
  '079': [
    action(
      'Offrir le diamant en demandant la main',
      (context) => {
        const person = nearbyParticipants(context).find(({ id }) => id === context.target)
        if (!person) return 'Présente le diamant à une personne rencontrée et à proximité.'
        context.material.used = true
        writeField(context, 'alliance', person.name)
        return recordMoment(
          context,
          `${person.name} accepte la demande. L’alliance est inscrite dans le carnet.`,
        )
      },
      [rivalInput],
    ),
  ],
  '080': [
    action('Léviter en plein soleil', (context) => {
      const hourOfDay = Math.floor(time(context) / hour) % 24
      if (context.indoors || hourOfDay < 6 || hourOfDay >= 18)
        return 'La pierre exige la lumière du soleil, dehors entre 6 h et 18 h de l’île.'
      return setCondition(context, 'levitation', {
        name: 'Pierre de lévitation',
        value: 'Une personne soulevée',
        until: Math.floor(time(context) / day) * day + 18 * hour,
      })
    }),
    action('Revenir au sol', (context) => {
      delete context.book.field.conditions.levitation
      return 'Tu reviens au sol.'
    }),
  ],
  '081': [
    action('Examiner la gemme sous la lumière', (context) => {
      setProp(context, 'gem', { name: 'Planète bleue' })
      return recordMoment(context, 'Planète bleue est exposée. Sa composition demeure inconnue.')
    }),
  ],
  '082': [
    action(
      'Lever le bâton et prononcer le nom',
      (context) => {
        const { book } = context
        const person = participants.find(({ id }) => id === context.target && book.met.includes(id))
        if (!person) return 'Prononce le nom d’une personne déjà rencontrée.'
        const yours = Number(book.field.fields.mefaits ?? 0)
        const theirs = Number(
          book.field.fields[`mefaits:${person.id}`] ?? (person.id === 'his' ? 5 : 1),
        )
        if (yours === theirs) return 'Le bâton ne départage pas deux comptes égaux.'
        if (yours > theirs) {
          context.travel(shiso)
          return recordMoment(
            context,
            'Le bâton juge tes méfaits plus graves. Tu es renvoyé à Shiso.',
          )
        }
        book.rivalMoves[person.id] = 'start'
        return recordMoment(context, `${person.name} reçoit la calamité et se retrouve à Shiso.`)
      },
      [rivalInput],
    ),
  ],
  '083': [
    action(
      'Éprouver une carte avec l’Épée de vérité',
      (context) => {
        const field = context.book.field
        const broken = `repair:${context.material.key}`
        if (field.fields[broken] === 'cassé')
          return 'La lame se régénère après un jour au fourreau.'
        const copy = owned(context.book).find(({ key }) => key === Number(context.target))
        if (!copy) return 'Indique le numéro d’exemplaire d’une carte à éprouver.'
        if (copy.original) {
          context.book.free = context.book.free.filter(({ key }) => key !== copy.key)
          context.book.specified = context.book.specified.filter(({ key }) => key !== copy.key)
          return recordMoment(context, 'La lame a tranché l’apparence trompeuse de la carte.')
        }
        writeField(context, broken, 'cassé')
        return queue(
          context,
          {
            label: 'Régénération de la lame au fourreau',
            event: 'repair',
            value: String(context.material.key),
          },
          day,
        )
      },
      [{ label: 'Numéro d’exemplaire de la carte' }],
    ),
  ],
  '084': [
    action('Toucher les villageois avec le collier', (context) => {
      if (!context.book.equipped.includes('084')) return 'Équipe d’abord le Collier du Paladin.'
      if (context.site !== '15') {
        context.visitSite('15')
        return 'Approche-toi des villageois pour les toucher avec le collier.'
      }
      return cureVillage(context.book, context.now)
    }),
  ],
  '085': [
    action('Recevoir un coup d’arme matérialisée en exercice', (context) => {
      const { book, material } = context
      if (!book.equipped.includes('085')) return 'Équipe d’abord l’armure.'
      const field = book.field
      const max = `armure:${material.key}`
      const limit = Number(field.fields[max] ?? 1 + Math.floor(Math.random() * 100))
      writeField(context, max, String(limit))
      material.uses = (material.uses ?? 0) + 1
      if ((material.uses ?? 0) < limit)
        return recordMoment(context, 'L’armure annule le coup de l’arme matérialisée.')
      book.equipped = book.equipped.filter((id) => id !== '085')
      writeField(context, `repair:${material.key}`, 'cassé')
      return recordMoment(context, 'L’armure annule le coup, puis casse.')
    }),
  ],
  '087': [
    action('Déployer le bouclier', (context) => {
      if (!context.book.equipped.includes('087')) return 'Équipe d’abord le Bouclier de la foi.'
      return recordMoment(context, 'Le Bouclier de la foi écarte les sorts concernés à 20 m.')
    }),
  ],
  '088': [
    action(
      'Porter un coup avec le marteau',
      (context) =>
        weapons(context, [
          '1006',
          '1007',
          '1008',
          '1021',
          '1022',
          '1023',
          '1027',
          '1028',
          '1029',
          '1033',
        ]),
      [rivalInput],
    ),
  ],
  '090': [
    action('Relire le souvenir exact le plus récent', (context) => {
      if (!context.book.equipped.includes('090'))
        return 'Équipe le casque pour mémoriser les événements.'
      return (
        context.book.field.memories.at(-1)?.label ??
        'Aucun souvenir n’a encore été enregistré avec le casque.'
      )
    }),
  ],
  '091': [
    action(
      'Assembler le véhicule à l’échelle réelle',
      (context) => {
        if (!context.target) return 'Choisis un véhicule.'
        writeField(context, 'vehicule', context.target)
        return setProp(context, 'vehicle', { name: context.target, size: 2 })
      },
      [options('Véhicule', ['Automobile', 'Motocyclette', 'Petit bateau'])],
    ),
    action('Faire le plein et conduire', (context) => {
      const { book } = context
      if (!book.field.fields.vehicule) return 'Assemble d’abord ton véhicule.'
      if (!resource(book.field, 'fuel', -1))
        return 'Le carburant est vendu séparément. Matérialise puis verse de l’essence.'
      return setCondition(context, 'conduite', {
        name: 'Véhicule en marche',
        value: book.field.fields.vehicule,
        until: time(context) + 10 * minute,
      })
    }),
  ],
  '092': [
    action(
      'Donner la moitié du billet',
      (context) => {
        const person = nearbyParticipants(context).find(({ id }) => id === context.target)
        const city = person && cityFor(context.book, person.id)
        if (!person || !city)
          return 'Il faut donner la moitié du billet en présence de la personne.'
        if ((context.material.uses ?? 0) >= 1_000) return 'Le carnet est épuisé.'
        context.material.uses = (context.material.uses ?? 0) + 1
        context.travel(city.point)
        return setCondition(context, 'identité', {
          name: 'Substitution',
          value: person.name,
          until: time(context) + day,
        })
      },
      [rivalInput],
    ),
  ],
  '093': [
    action(
      'Consulter un souvenir de vie',
      (context) => {
        const { moments } = context.book.field
        const term = context.target.toLocaleLowerCase('fr')
        const entry = moments.findLast(({ label }) => label.toLocaleLowerCase('fr').includes(term))
        if (!entry) return 'Aucun épisode du carnet ne correspond.'
        return `Encyclopédie · ${entry.label}`
      },
      [{ label: 'Personne, conversation ou souvenir' }],
    ),
  ],
  '094': [
    action(
      'Porter un coup avec l’épée du bandit',
      (context) => weapons(context, ['1021', '1006', '1007']),
      [rivalInput],
    ),
  ],
  '095': [
    action('Vérifier le rideau de la cape', (context) => {
      if (!context.book.equipped.includes('095')) return 'Équipe d’abord la cape.'
      return recordMoment(context, 'Rideau occultant reste actif tant que la cape est portée.')
    }),
  ],
  '097': [
    action(
      'Prendre le portrait d’un joueur à portée',
      (context) => {
        const person = nearbyParticipants(context).find(({ id }) => id === context.target)
        if (!person) return 'Approche-toi de la personne choisie.'
        resource(context.book.field, 'photos', 1)
        writeField(context, `portrait:${person.id}`, person.name)
        return recordMoment(context, `Portrait de ${person.name} ajouté à tes photographies.`)
      },
      [rivalInput],
    ),
    action(
      'Développer une photo en volume',
      (context) => {
        const field = context.book.field
        const prop = objectSubject(context, Number(context.detail))
        if (!prop) return 'Dépose ou manifeste d’abord le sujet à photographier.'
        const scale = Number(context.target)
        if (![0.5, 1, 2].includes(scale)) return 'Choisis une échelle.'
        resource(field, 'photos', 1)
        return setProp(context, prop.form, {
          key: -2_000 - context.material.key,
          name: `Reproduction · ${prop.name}`,
          size: prop.size * scale,
          source: prop.source ?? prop.id,
          placement: context.stage?.locate(2.65),
        })
      },
      [options('Échelle', ['0.5', '1', '2'])],
    ),
  ],
}
