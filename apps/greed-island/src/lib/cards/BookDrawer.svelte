<script lang="ts">
  import { tick } from 'svelte'
  import { usesTouchLayout } from '../touchLayout'
  import Conversation from './effects/Conversation.svelte'
  import FieldJournal from './effects/FieldJournal.svelte'
  import { presentRival } from './effects/spellManifestations'
  import { gainInScene } from './effects/stage'
  import QuizCompetition from './QuizCompetition.svelte'
  import CardDetail from './CardDetail.svelte'
  import {
    cashSlots,
    completeSet,
    freeCapacity,
    freeUsed,
    moveCopy,
    storePending,
    type Book,
    type Copy,
  } from './book'
  import {
    cardsByNumber,
    catalogue,
    categories,
    imposed,
    titleOf,
    type Category,
  } from './catalogue'
  import {
    challengeLatarza,
    challengeOrigin,
    inspectByRival,
    rehearseCorruption,
  } from './spellAttacks'
  import { cityFor, isImposed, isRivalImposed, showCopies, type SpellContext } from './spellContext'
  import { participants } from './locations'
  import './book.css'

  let {
    open = $bindable(),
    worldQuiz = $bindable(false),
    book,
    context,
    message,
    report,
    heal,
    locate,
  }: {
    open: boolean
    worldQuiz?: boolean
    book: Book
    context: Omit<SpellContext, 'copy' | 'target' | 'detail'>
    message: string
    report: (message: string) => void
    heal: () => boolean
    locate: (site: string) => void
  } = $props()

  type Tab =
    | 'specified'
    | 'free'
    | 'pending'
    | 'material'
    | 'catalogue'
    | 'players'
    | 'journal'
    | 'competition'
  const tabs: { id: Tab; name: string }[] = [
    { id: 'specified', name: 'Poches imposées' },
    { id: 'free', name: 'Poches libres' },
    { id: 'pending', name: 'À ranger' },
    { id: 'material', name: 'Objets' },
    { id: 'catalogue', name: 'Catalogue' },
    { id: 'players', name: 'Rencontres' },
    { id: 'competition', name: 'Compétition' },
    { id: 'journal', name: 'Carnet de terrain' },
  ]
  const blankCopy: Copy = { key: -1, id: '' }
  let dialog = $state<HTMLDialogElement>()
  let tab = $state<Tab>('specified')
  let search = $state('')
  let category = $state<Category | ''>('')
  let chosen = $state('000')
  let serial = $state(-1)
  let filled = $derived(book.specified.filter(({ original }) => original !== '1020').length)
  let copy = $derived(
    tab === 'specified'
      ? book.specified.find(({ id }) => id === chosen)
      : tab === 'free'
        ? book.free.find(({ key }) => key === serial)
        : undefined,
  )
  let material = $derived(
    tab === 'material' ? book.material.find(({ key }) => key === serial) : undefined,
  )
  let card = $derived(cardsByNumber.get((copy ?? material)?.id ?? chosen))
  let action = $derived({ ...context, copy: copy ?? blankCopy, target: '', detail: '' })
  let filtered = $derived(
    catalogue.filter(
      (item) =>
        (!category || category === item.category) &&
        normalize(`${item.id} ${item.name} ${item.aliases}`).includes(normalize(search)),
    ),
  )
  let contact = $derived(
    book.contact && book.contact.until > context.now ? book.contact : undefined,
  )

  $effect(() => {
    if (open && dialog && !dialog.open) {
      if (document.pointerLockElement) document.exitPointerLock()
      if (book.pending.length) tab = 'pending'
      dialog.showModal()
    } else if (!open && dialog?.open) {
      dialog.close()
    }
  })

  function normalize(value: string) {
    return value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase('fr')
      .trim()
  }

  function select(id: string, key = -1) {
    chosen = id
    serial = key
  }

  async function selectFromList(id: string, key = -1) {
    select(id, key)
    if (!usesTouchLayout()) return
    await tick()
    dialog?.querySelector('.book-sheet')?.scrollIntoView({ block: 'start' })
  }

  export function showCompetition() {
    showTab('competition')
  }

  function showTab(next: Tab) {
    tab = next
    if (next === 'free' && book.free.length) select(book.free[0].id, book.free[0].key)
    if (next === 'material' && book.material.length)
      select(book.material.at(-1)!.id, book.material.at(-1)!.key)
  }

  function store(item: Copy, pocket: 'specified' | 'free') {
    report(storePending(book, item.key, pocket))
    if (book[pocket].some(({ key }) => key === item.key)) {
      if (book.pending.length === 0) tab = pocket
      select(item.id, item.key)
    }
  }

  function materialize(item: Copy) {
    report(gainInScene(context, item))
    tab = 'material'
    select(item.id, item.key)
  }

  function moveSelected() {
    if (!copy || (tab !== 'specified' && tab !== 'free')) return
    const to = tab === 'specified' ? 'free' : 'specified'
    const selected = copy
    report(moveCopy(book, selected, to))
    if (book[to].some(({ key }) => key === selected.key)) {
      tab = to
      select(selected.id, selected.key)
    }
  }
</script>

<dialog
  class="greed-book"
  bind:this={dialog}
  oncancel={(event) => {
    event.preventDefault()
    open = false
  }}
  aria-labelledby="book-title"
>
  <header class="book-header">
    <div>
      <h2 id="book-title">Classeur</h2>
      <p>
        {filled} / 100 imposées · {freeUsed(book)} / {freeCapacity} libres · {book.jenny.toLocaleString(
          'fr-FR',
        )} J
      </p>
    </div>
    <button class="book-close" onclick={() => (open = false)} aria-label="Fermer le classeur"
      >Fermer <span aria-hidden="true">×</span></button
    >
  </header>
  <div class="book-tabs" aria-label="Rubriques du classeur">
    {#each tabs as item (item.id)}
      <button aria-pressed={tab === item.id} onclick={() => showTab(item.id)}>
        {item.name}{item.id === 'pending' && book.pending.length ? ` (${book.pending.length})` : ''}
      </button>
    {/each}
  </div>
  <div hidden={tab !== 'competition'}>
    <QuizCompetition {book} {report} bind:worldQuiz />
  </div>
  {#if message}<p class="book-message" role="status">{message}</p>{/if}
  {#if book.hex}
    <p class="book-message danger" role="status">
      {book.hex.id === '1013'
        ? 'Retour au départ · Pont-levis'
        : `${titleOf(book.hex.id)} · Mur défensif ou Réflexion`}.
      {Math.max(0, Math.ceil((book.hex.due - context.now) / 1000))} s pour répondre dans tes poches libres.
    </p>
  {/if}
  {#if contact}
    <div class="book-message">
      Contact avec {participants.find(({ id }) => id === contact.rival)?.name}
      · {Math.ceil((contact.until - context.now) / 1000)} s
      <button
        onclick={() => {
          book.contact = undefined
          report('Contact interrompu.')
        }}>Couper</button
      >
      <Conversation {book} rival={contact.rival} {report} />
    </div>
  {/if}
  {#if tab === 'pending'}
    <div class="pending-section">
      {#each book.pending as item (item.key)}
        <div class="pending-row">
          <div>
            <strong>{item.id} · {titleOf(item.id)}</strong>
            <p>
              {Math.max(0, Math.ceil((item.expires - context.now) / 1000))} s pour ranger la carte.
            </p>
          </div>
          {#if isImposed(item)}
            <button
              disabled={book.specified.some(({ id }) => id === item.id)}
              onclick={() => store(item, 'specified')}>Ranger en poche imposée</button
            >
          {/if}
          <button disabled={freeUsed(book) >= freeCapacity} onclick={() => store(item, 'free')}
            >Ranger en poche libre</button
          >
        </div>
      {:else}
        <p>Aucune carte en main. Les cartes obtenues apparaissent ici avant leur rangement.</p>
      {/each}
    </div>
  {:else if tab === 'journal'}
    <FieldJournal
      {book}
      now={context.now}
      {report}
      locate={(site) => {
        context.showSite(site)
        locate(site)
        open = false
      }}
    />
  {:else if tab === 'players'}
    <div class="pending-section">
      {#each participants.filter(({ id }) => book.met.includes(id)) as person (person.id)}
        <div class="pending-row">
          <div>
            <strong>{person.name}</strong>
            {#if book.tracked.includes(person.id)}<p>
                Pistage · {cityFor(book, person.id)?.name ?? 'hors du jeu'}
              </p>{/if}
            {#if book.watched.includes(person.id) && cityFor(book, person.id)}
              <p>
                Surveillance · {showCopies((book.rivals[person.id] ?? []).filter(isRivalImposed))}
              </p>
            {/if}
          </div>
          {#if person.id === 'mot' && context.city === cityFor(book, 'mot')?.id && context.city && !book.outside}
            <button
              onclick={() =>
                report(
                  presentRival(context, { id: '1013', rival: 'mot' }, () =>
                    challengeOrigin(book, Date.now()),
                  ),
                )}>S’entraîner contre Retour au départ</button
            >
            <button
              onclick={() =>
                report(
                  presentRival(context, { id: '1022', rival: 'mot' }, () =>
                    rehearseCorruption(book),
                  ),
                )}>S’entraîner contre Corruption</button
            >
          {/if}
          {#if person.id === 'lat' && context.city === '12' && !book.outside}
            <button
              onclick={() =>
                report(
                  presentRival(context, { id: '1007', rival: 'lat' }, () =>
                    challengeLatarza(book, Date.now()),
                  ),
                )}>Affronter un Larcin de Latarza</button
            >
            <button
              onclick={() =>
                report(
                  presentRival(context, { id: '1002', rival: 'lat' }, () => inspectByRival(book)),
                )}>Éprouver le Rideau contre Radioscopie</button
            >
          {/if}
        </div>
      {:else}
        <p>Les joueurs rencontrés dans les secteurs s’inscrivent ici.</p>
      {/each}
    </div>
  {:else if tab !== 'competition'}
    <div class="book-content">
      <section class="book-index" aria-label="Liste des cartes">
        {#if tab === 'specified'}
          <div class="pocket-grid">
            {#each imposed as item (item.id)}
              {@const filled = book.specified.find(({ id }) => id === item.id)}
              <button
                class:filled={Boolean(filled)}
                aria-pressed={chosen === item.id}
                aria-label={`${item.id} · ${item.name}${filled ? '' : ' · poche vide'}`}
                title={item.name}
                onclick={() => selectFromList(item.id)}>{item.id}</button
              >
            {/each}
          </div>
          {#if filled === 0}<p>
              Le Caveau de Riquewihr, à Antokiba, propose le défi du Galgaida.
            </p>{/if}
          {#if completeSet(book)}<p>
              Les cartes 001–099 sont réunies. Ouvre Compétition pour disputer le quiz.
            </p>{/if}
        {:else if tab === 'free'}
          {#if book.jenny}<p>
              Coupures de jenny · {cashSlots(book.jenny)} poche(s) utilisée(s)
            </p>{/if}
          <ul class="book-list">
            {#each book.free as item (item.key)}
              <li>
                <button
                  aria-pressed={serial === item.key}
                  onclick={() => selectFromList(item.id, item.key)}
                  ><span>{item.id}</span>{titleOf(item.id)}</button
                >
              </li>
            {:else}<li><p>Tes poches libres sont vides.</p></li>{/each}
          </ul>
        {:else if tab === 'material'}
          <ul class="book-list">
            {#each book.material as item (item.key)}
              <li>
                <button
                  aria-pressed={serial === item.key}
                  onclick={() => selectFromList(item.id, item.key)}
                  ><span>{item.id}</span>{titleOf(item.id)}{item.used ? ' · épuisé' : ''}</button
                >
              </li>
            {:else}<li>
                <p>Aucun objet matérialisé. Utilise Gain sur une carte d’objet de ton livre.</p>
              </li>{/each}
          </ul>
        {:else}
          <div class="book-filters">
            <label
              >Rechercher <input
                type="search"
                bind:value={search}
                placeholder="Numéro, nom ou alias"
              /></label
            >
            <label
              >Type
              <select bind:value={category}>
                <option value="">Tous les types</option>
                {#each Object.entries(categories) as [id, label] (id)}<option value={id}
                    >{label}</option
                  >{/each}
              </select>
            </label>
          </div>
          <ul class="book-list">
            {#each filtered as item (item.id)}
              <li>
                <button aria-pressed={chosen === item.id} onclick={() => selectFromList(item.id)}
                  ><span>{item.id}</span>{item.name}</button
                >
              </li>
            {:else}<li><p>Aucune carte trouvée.</p></li>{/each}
          </ul>
        {/if}
      </section>
      <div class="book-sheet">
        {#if card && (tab === 'specified' || tab === 'catalogue' || copy || material)}
          {#key `${tab}:${card.id}:${serial}`}
            <CardDetail
              {card}
              {copy}
              {material}
              context={action}
              pocket={tab === 'specified' || tab === 'free' ? tab : undefined}
              {heal}
              {report}
              onGain={materialize}
              onSpellPresented={() => (open = false)}
              onMove={moveSelected}
            />
          {/key}
        {:else}
          <p>Choisis une carte pour consulter sa fiche.</p>
        {/if}
      </div>
    </div>
  {/if}
  {#if book.guards.holy || book.guards.curtain || book.equipped.length}
    <footer class="book-footer">
      {#if book.guards.holy}<span>Eau bénite · {book.guards.holy} protections</span>{/if}
      {#if book.guards.curtain}<span>Rideau occultant actif</span>{/if}
      {#each book.equipped as id (id)}<span>{titleOf(id)} équipé</span>{/each}
    </footer>
  {/if}
</dialog>
