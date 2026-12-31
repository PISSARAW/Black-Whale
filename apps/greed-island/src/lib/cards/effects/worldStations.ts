import type { Placement } from './stage'
import { offset } from '@black-whale/island-kit/placeLayout'
import { commonHouse } from '@black-whale/island-kit/civicInteriors'
import type { Book } from '../book'
import type { FieldProp } from './state'

const plans: Record<string, { id: string; name: string; form: string }> = {
  '93': { id: '001', name: 'Animal du jardin', form: 'creature' },
  '96': { id: '004', name: 'Berge du bain thermal', form: 'basin' },
  '97': { id: '005', name: 'Seuil de la cavité', form: 'passage' },
  '98': { id: '006', name: 'Coupe de la source', form: 'jar' },
  '99': { id: '008', name: 'Berge de l’étang', form: 'fish' },
  '100': { id: '009', name: 'Panier sous l’arbre', form: 'harvest' },
  '101': { id: '055', name: 'Comptoir du gérant', form: 'document' },
  '102': { id: '056', name: 'Appareil du studio des souvenirs', form: 'tool' },
  '103': { id: '057', name: 'Comptoir des refuges', form: 'document' },
  '104': { id: '058', name: 'Projecteur du vidéoclub', form: 'tool' },
  '105': { id: '059', name: 'Pupitre de l’école de langues', form: 'document' },
  '106': { id: '061', name: 'Table d’examen', form: 'tool' },
  '107': { id: '062', name: 'Fauteuil du roi', form: 'rest' },
  '108': { id: '063', name: 'Table du restaurant virtuel', form: 'dish' },
}

function villagers(book: Book, placement: Placement): FieldProp[] {
  const healed = book.flags.includes('alexandrite')
  if (!book.flags.includes('retour-village') && !healed) return []
  const necklace = book.material.find(({ id, used }) => id === '084' && !used)
  const name = healed ? 'Villageois guéris' : 'Villageois malades'
  return [
    {
      key: -275,
      id: healed ? '263' : '163',
      form: 'person',
      name,
      size: 0.9,
      point: placement.point,
      placement,
      materialKey: necklace?.key,
      station: necklace && !healed ? 'cure' : undefined,
    },
  ]
}

export function villageOnIsland(book: Book): FieldProp[] {
  const {
    center,
    villagers: { x, z },
  } = commonHouse
  return villagers(book, { point: offset(center, x, z) })
}

export function sectorStations(book: Book, sector: string): FieldProp[] {
  if (sector === '15') return villagers(book, { sector, point: { x: 0, y: 1.65 } })
  const plan = plans[sector]
  if (!plan) return []
  const material = book.material.find(({ id, used }) => plan.id === id && !used)
  if (!material) return []
  const busy = book.field.jobs.some(({ key }) => material.key === key)
  return [
    {
      ...plan,
      key: -200 - Number(sector),
      materialKey: material.key,
      size: 0.82,
      point: { x: 0, y: 0 },
      station: busy ? 'wait' : 'use',
      display: busy ? 'busy' : 'ready',
      inscription: book.field.fields[`affiche:${material.key}`],
    },
  ]
}

export function caveReturn(book: Book): FieldProp[] {
  const key = Number(book.field.fields['grotte-retour'])
  if (!key || !book.material.some((item) => item.key === key && item.id === '005' && !item.used))
    return []
  const [x, y] = (book.field.fields['grotte-retour-point'] ?? '').split(',').map(Number)
  if (!Number.isFinite(x) || !Number.isFinite(y)) return []
  return [
    {
      key: -319,
      materialKey: key,
      id: '005',
      name: 'Cavité de retour',
      form: 'passage',
      size: 0.87,
      point: { x, y },
      station: 'return',
    },
  ]
}
