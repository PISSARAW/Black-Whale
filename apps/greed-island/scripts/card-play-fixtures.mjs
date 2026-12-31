import assert from 'node:assert/strict'

const values = {
  '007': ['Fille'],
  '010': ['Stratège'],
  '011': ['Explorer Masadora', 'Rester à Shiso'],
  '020': ['Midi · calme'],
  '024': ['Acheter un paquet'],
  '026': ['Récolter'],
  '027': ['18'],
  '028': ['lat/mot/confiance/7'],
  '029': ['Paquet de sorts de Masadora'],
  '031': ['Un habitant disparu de l’île', 'Une question'],
  '032': ['Voix de Latarza'],
  '033': ['Féminine'],
  '034': ['lat', 'Combien de cartes ai-je ?'],
  '055': ['lat', 'Une carte a disparu'],
  '058': ['lat'],
  '059': ['français'],
  '062': ['Ouvrir la salle'],
  '063': ['Ragoût'],
  '069': ['Mains nues'],
  '070': ['Épaules larges'],
  '072': ['Portrait'],
  '077': ['Tenue de cérémonie'],
  '091': ['Automobile'],
  '099': ['Cuisiner'],
  10388: ['Maison'],
  13596: ['18'],
}

const affected = {
  '007': ['jobs', 'grossesse'],
  '011': ['fields', 'balance'],
  '012': ['jobs', 'mot-doré'],
  '013': ['stock', 'chance'],
  '014': ['fields', 'lien-coupé:lat'],
  '018': ['conditions', 'humeur'],
  '019': ['conditions', 'astral'],
  '020': ['fields', 'mood'],
  '021': ['conditions', 'rayons'],
  '024': ['jobs', 'documentaire:'],
  '026': ['jobs', 'stock:fruit'],
  '027': ['fields', 'passage'],
  '028': ['conditions', 'sentiment:lat:mot'],
  '031': ['jobs', 'letter'],
  '032': ['conditions', 'voix'],
  '033': ['conditions', 'sexe'],
  '035': ['props', 'Chat caméléon'],
  '036': ['jobs', 'repair'],
  '046': ['stock', 'gold'],
  '047': ['conditions', 'repos'],
  '048': ['conditions', 'parfum'],
  '049': ['stock', 'water'],
  '050': ['jobs', 'compagnon:'],
  '051': ['fields', 'compagnon:'],
  '052': ['stock', 'pearl'],
  '053': ['jobs', 'lucane:'],
  '054': ['fields', 'famille'],
  '055': ['conditions', 'grief:lat'],
  '056': ['stock', 'photos'],
  '057': ['props', 'Pièce secrète'],
  '059': ['jobs', 'stock:langue:'],
  '060': ['jobs', 'delivery'],
  '063': ['stock', 'meals'],
  '064': ['conditions', 'attachement:lat'],
  '068': ['conditions', 'vigueur'],
  '069': ['fields', 'mains'],
  '070': ['jobs', 'musculature'],
  '071': ['conditions', 'attire'],
  '073': ['conditions', 'jade'],
  '074': ['fields', 'amitie:gor'],
  '077': ['fields', 'style'],
  '079': ['fields', 'alliance'],
  '080': ['conditions', 'levitation'],
  '081': ['props', 'Planète bleue'],
  '085': ['fields', 'armure:'],
  '091': ['props', 'Automobile'],
  '092': ['conditions', 'identité'],
  '097': ['props', 'Reproduction'],
  '098': ['stock', 'silver'],
  '099': ['jobs', 'stock:food'],
  100: ['fields', 'carte'],
  101: ['fields', 'carte'],
  110: ['fields', 'badge'],
  1217: ['conditions', 'satiete'],
  10388: ['props', 'Gardien en faction'],
  14170: ['stock', 'fuel'],
  12322: ['conditions', 'lampe'],
  12458: ['fields', 'chrono:'],
  13221: ['props', 'Terre déblayée'],
  13332: ['fields', 'liaison:'],
  15979: ['fields', 'récipient:'],
  15980: ['fields', 'récipient:'],
  16445: ['fields', 'brouette:'],
  18790: ['conditions', 'masque'],
}

const actors = new Set(['030', '064', '074', '079', '082', '088', '092', '094'])
const equip = new Set(['084', '085', '086', '087', '089', '090', '095'])
const clockJobs = new Map([
  ['004', 1],
  ['006', 8],
  ['008', 2],
  ['009', 2],
  ['012', 2],
  ['024', 2],
  ['026', 1],
  ['031', 2],
  ['036', 2],
  ['050', 2],
  ['053', 2],
  ['059', 1],
  ['060', 2],
  ['070', 8],
  ['099', 1],
])

function planCardEffect(spec, id, { book, day }) {
  if (Number(id) >= 37 && Number(id) <= 45) {
    spec.target = 'Intense · 1 an'
    spec.finish = 366 * day
    spec.after = (after) =>
      assert.equal(
        Object.keys(after.field.fields).filter((key) => key.startsWith('talent:')).length,
        1,
      )
  }
  if (clockJobs.has(id))
    spec.finish = (clockJobs.get(id) + (id === '053' ? book.field.offset / day : 0)) * day
  if (id === '007') spec.finish = 38 * day
  if (id === '004')
    spec.after = (after) => assert.equal(after.field.fields.peau, 'Lisse et soignée')
  if (id === '060')
    spec.after = (after) => assert.ok(after.field.props.some(({ name }) => name === 'Bloc déposé'))
  if (id === '036')
    spec.after = (after) => assert.equal(after.field.fields[`repair:${spec.targetKeys[0]}`], 'prêt')
}

function populateBook({ book, context, now }, id, { day, hour, activities, inventory }) {
  if (id === '102') {
    book.rivals.mot = []
    context.site = '50'
  }
  if (id === '266') context.site = '54'
  if (id === '080') book.field.offset = (Math.floor(now / day) + 1) * day + 12 * hour - now
  book.jenny = 120_000
  book.visited.push('12')
  activities.meet(book, 'lat')
  activities.meet(book, 'mot')
  book.field.stock = { water: 3, fish: 1, fruit: 1, earth: 2, food: 3, gold: 5, photos: 1, fuel: 1 }
  book.field.fields['portrait:lat'] = 'Latarza'
  book.field.fields['mefaits:lat'] = '5'
  book.field.memories = [...book.field.moments]
  if (id === '013') book.luck = 'star'
  if (id === '089') book.specified.push(inventory.allocate(book, '023'))
  if (id === '21132') book.equipped.push('086')
}

function setCardTargets(spec, id, { book, context, activities, inventory }) {
  if (actors.has(id)) spec.targetKeys = [-520]
  if (id === '074') {
    activities.meet(book, 'gor')
    context.city = '22'
    context.inSector = true
    spec.targetKeys = [-522]
  }
  if (id === '014') spec.target = 'lat'
  if (['083', '084', '096'].includes(id)) {
    const card = inventory.allocate(book, '046')
    if (id === '084') {
      card.original = '047'
      card.corrupt = true
    }
    book.free.push(card)
    spec.present = [card]
    spec.targetKeys = [card.key]
  }
}

function setPropTargets(spec, id, { book, context, now, inventory, day }) {
  if (['036', '060', '097', '13332', '711'].includes(id)) {
    const props = ['Bloc déposé', 'Deuxième bloc'].map((name) => {
      const item = { ...inventory.allocate(book, '25003'), placement: context.stage.locate(2) }
      book.material.push(item)
      book.field.props.push({
        key: item.key,
        name,
        form: 'rock',
        size: 1,
        ...item.placement,
        placement: item.placement,
      })
      book.field.fields[`dépot:${item.key}`] = String(now - 31 * day)
      return item
    })
    spec.targetKeys = props.slice(0, id === '13332' ? 2 : 1).map(({ key }) => key)
    if (id === '036') book.field.fields[`repair:${spec.targetKeys[0]}`] = 'cassé'
  }
}

export function cardFixture(test, id, { inventory, activities, hour, day }) {
  const { book, context, now } = test
  const [target, detail] = values[id] ?? []
  const spec = { target, detail, equip: equip.has(id), equipOnly: id === '095' }
  planCardEffect(spec, id, { book, day })
  populateBook(test, id, { day, hour, activities, inventory })
  setCardTargets(spec, id, { book, context, activities, inventory })
  setPropTargets(spec, id, { book, context, now, inventory, day })
  return spec
}

function verifyFieldEffect(book, id) {
  const rule = affected[id]
  if (rule) {
    const [where, key] = rule
    const entries = book.field[where]
    const observed = Array.isArray(entries)
      ? entries.some((value) => (value.event ?? value.name).startsWith(key))
      : Object.keys(entries).some(
          (entry) => entry === key || (key.endsWith(':') && entry.startsWith(key)),
        )
    assert.ok(observed, `L’effet attendu ${where}/${key} manque`)
  }
}

function verifyInventoryEffect(book, id, material) {
  if (id === '083') assert.equal(book.field.fields[`repair:${material.key}`], 'cassé')
  if (id === '086') assert.equal(material.uses, 1)
  if (id === '089') assert.equal(book.specified.length, 0)
  if (id === '097')
    assert.equal(book.field.props.find(({ name }) => name.startsWith('Reproduction')).size, 2)
  if (id === '098') assert.equal(book.field.stock.silver, 1000)
  if (id === '096') assert.ok(book.pending.some((copy) => copy.id === '1015' && copy.placement))
  if (id === '266') assert.ok(book.outside)
}

export function verifyOutcome({ book, context, cues }, id, material) {
  const result = cues.at(-1)
  assert.ok(
    result.item || ['gem', 'angel', 'dice', 'spell'].includes(result.kind),
    'Retour générique au lieu d’un effet',
  )
  verifyFieldEffect(book, id)
  if (id === '002') assert.equal(context.site, '95')
  if (id === '003') assert.equal(book.field.stock.water, 5)
  if (id === '017') assert.equal(book.field.fields.santé, 'Rétablie')
  if (id === '025') assert.ok(['star', 'skull'].includes(book.luck))
  if (id === '065') assert.equal(book.field.fields.age, '19')
  if (id === '066') assert.equal(book.field.fields.weight, '59')
  if (id === '067') assert.equal(book.field.fields.height, '166')
  verifyInventoryEffect(book, id, material)
}

export function verifyNextStep({ book, now }, { id, material }, run) {
  function collectFortune() {
    const reserve = id === '076' ? 'fortune errante' : 'fortune solitaire'
    const balance = book.jenny
    const amount = book.field.stock[reserve]
    run({}, true)
    assert.equal(book.jenny, balance + 10_000)
    assert.equal(book.field.stock[reserve], amount - 10_000)
  }
  const followUp = new Map([
    [
      '000',
      () => {
        run({ target: 'Protéger la place du château' }, true)
        assert.equal(book.field.fields.loi, 'Protéger la place du château')
      },
    ],
    [
      '013',
      () => {
        run({}, true)
        assert.equal(book.field.stock.chance, 0)
        assert.equal(book.jenny, 120_500)
      },
    ],
    [
      '019',
      () => {
        run({})
        assert.equal(book.field.conditions.astral, undefined)
      },
    ],
    [
      '021',
      () => {
        const current = book.field.conditions.rayons.value
        assert.match(run({ target: 'Paquet de sorts', detail: 'Profonde' }, true), /opaque/)
        assert.equal(book.field.conditions.rayons.value, current)
      },
    ],
    [
      '023',
      () => {
        run({}, true)
        assert.equal(book.field.fields[`marque-page:${material.key}`], 'posé')
      },
    ],
    [
      '024',
      () => {
        assert.match(run({}, true), /Enregistrement/)
      },
    ],
    [
      '035',
      () => {
        run({ target: 'Petit éléphant' })
        assert.ok(book.field.props.some(({ name }) => name === 'Petit éléphant'))
      },
    ],
    [
      '049',
      () => {
        run({})
        assert.ok(book.field.conditions.chant)
      },
    ],
    [
      '051',
      () => {
        run({})
        run({})
        assert.match(run({}, true), /Je peux parler maintenant/)
      },
    ],
    [
      '056',
      () => {
        const before = book.field.stock.photos
        assert.match(run({ detail: 'Séquence' }, true), /3 tirage/)
        assert.equal(book.field.stock.photos, before + 3)
      },
    ],
    [
      '059',
      () => {
        run({ target: 'français' }, true)
        assert.equal(book.field.conditions.langue.value, 'français')
        assert.ok(book.field.conditions.langue.until >= now + 60 * 60_000)
      },
    ],
    [
      '080',
      () => {
        run({})
        assert.equal(book.field.conditions.levitation, undefined)
      },
    ],
    [
      '091',
      () => {
        run({})
        assert.equal(book.field.conditions.conduite.value, 'Automobile')
        assert.equal(book.field.stock.fuel, 0)
      },
    ],
    [
      '12458',
      () => {
        assert.match(run({}), /Temps écoulé/)
      },
    ],
    ['076', collectFortune],
    ['078', collectFortune],
  ])
  followUp.get(id)?.()
}
