<script lang="ts">
  import BiscuitTraining from '../BiscuitTraining.svelte'
  import {
    lessonProgress,
    nextBiscuitLesson,
    playBiscuitTrial,
    type BiscuitLesson,
  } from '../biscuitTraining'
  import type { TourCharacterId } from '../tourCharacters'
  import RewardCase from './RewardCase.svelte'
  import { sealCase } from './rewardCase'
  import type { CardStage } from './effects/stage'
  import FieldActivities from './effects/FieldActivities.svelte'
  import { availableParticipant } from './locations'
  import {
    acquireSeaCave,
    convertVillagers,
    seaCaveOpen,
    waitForSeaCave,
  } from './effects/challengeRewards'
  import Challenges from './Challenges.svelte'
  import { owned, removeCopy, type Book } from './book'
  import {
    beginMeal,
    buyPack,
    buyPassage,
    claimRuler,
    cureVillage,
    exchangeSpells,
    helpVillage,
    meet,
    playSlots,
    changeSlotMachine,
    slotsBroken,
    redeemVoucher,
    reward,
    sellGalgaida,
    takeBite,
    tradePasses,
  } from './activities'
  import { cityFor } from './spellContext'
  import { participants } from './locations'

  let {
    book,
    site,
    city,
    now,
    report,
    openBook,
    leave,
    stage,
    character,
    startGenthru,
  }: {
    book: Book
    site: string
    city?: string
    now: number
    report: (message: string) => void
    openBook: () => void
    leave: () => void
    stage?: CardStage
    character: TourCharacterId
    startGenthru: () => void
  } = $props()
  const challengeSites = new Set(['33', '59', '60', '67', '84'])
  const activitySites = new Set([
    '15',
    '16',
    '34',
    '39',
    '50',
    '52',
    '54',
    '57',
    '68',
    '85',
    '87',
    '17',
    '19',
    '65',
    '53',
  ])
  let people = $derived(
    participants.filter(
      ({ id }) =>
        cityFor(book, id)?.id === city &&
        !book.met.includes(id) &&
        availableParticipant(book, id, now),
    ),
  )
  let activeMeal = $derived(book.meal && book.meal.end > now ? book.meal : undefined)
  let ticket = $derived(book.free.find(({ id }) => id === '266'))
  let nextTraining = $derived(nextBiscuitLesson(book, character))
  let training = $derived(nextTraining?.site === site ? nextTraining : undefined)
  let finishingTraining = $state<BiscuitLesson>()
  let trainingTimer: ReturnType<typeof setTimeout> | undefined
  let shownTraining = $derived(finishingTraining?.site === site ? finishingTraining : training)
  let capture = $derived(
    training?.kind === 'capture'
      ? { id: training.creatures[lessonProgress(book, training)], onCapture: recordTrainingCapture }
      : undefined,
  )
  let isSite = $derived(
    shownTraining || site === '80' || activitySites.has(site) || challengeSites.has(site),
  )
  $effect(() => () => clearTimeout(trainingTimer))

  function finishTraining(lesson: BiscuitLesson, result: string) {
    if (lesson.kind === 'timing' || lesson.kind === 'read' || lesson.kind === 'shape') {
      clearTimeout(trainingTimer)
      finishingTraining = lesson
      trainingTimer = setTimeout(() => {
        finishingTraining = undefined
      }, 1150)
    }
    report(result)
  }

  function recordTrainingCapture(creature: string) {
    return training?.kind === 'capture'
      ? playBiscuitTrial(book, character, { site, id: training.id, creature })
      : ''
  }

  function playMachine() {
    const result = playSlots(book, Date.now())
    if (result.startsWith('7 ·') || result.startsWith('La machine')) {
      stage?.emit('use', '025', {
        item: {
          motion: 'machine',
          phase: 'use',
          action: 'Jouer à Dorias',
          result,
          broken: slotsBroken(book),
          subject: 'dorias',
        },
      })
    }
    report(result)
  }

  function leaveWithTicket() {
    if (!ticket) return
    removeCopy(book, ticket.key)
    leave()
    report('Elena valide le billet. Tu quittes Greed Island.')
  }
</script>

{#if (isSite || people.length) && !book.outside}
  <section class="card-activity" aria-label="Activités liées aux cartes">
    {#if challengeSites.has(site)}
      {#key site}<Challenges {book} {site} {report} />{/key}
    {:else if site === '34'}
      <h3>Le défi du Galgaida</h3>
      <p>Termine le plat en moins de 30 minutes pour recevoir la carte 1217.</p>
      {#if activeMeal}
        <p>
          {activeMeal.remaining} portion(s) · {Math.ceil((activeMeal.end - now) / 1000)} s restantes
        </p>
        <button onclick={() => report(takeBite(book, Date.now()))}>Manger une portion</button>
      {:else}
        <button onclick={() => report(beginMeal(book, Date.now()))}>Commander le plat</button>
      {/if}
    {:else if site === '39' || site === '52'}
      <h3>Comptoir d’échange</h3>
      <button onclick={() => report(sellGalgaida(book))}>Vendre un Galgaida · 30 000 J</button>
    {:else if site === '50'}
      <h3>Boutique de sorts</h3>
      <p>{book.jenny.toLocaleString('fr-FR')} J disponibles. Trois cartes tirées par paquet.</p>
      <button onclick={() => report(buyPack(book, Date.now()))}>Acheter un paquet · 10 000 J</button
      >
      <button onclick={() => report(exchangeSpells(book, Date.now()))}
        >Échanger un exemplaire des 40 sorts</button
      >
      <button onclick={() => report(redeemVoucher(book, Date.now()))}>Présenter un bon 102</button>
    {:else if site === '16'}
      <h3>Objets de la zone rocheuse</h3>
      <button onclick={() => report(reward(book, '21449', Date.now()))}>Ramasser une pierre</button>
      <button onclick={() => report(reward(book, '25008', Date.now()))}
        >Convertir un gros rocher</button
      >
    {:else if site === '15'}
      <h3>Les villageois malades</h3>
      {#if !book.flags.includes('aide-village')}
        <p>Les habitants n’ont plus de quoi acheter leur traitement.</p>
        <button onclick={() => report(helpVillage(book))}
          >Offrir de l’argent et des vêtements · 80 000 J</button
        >
      {:else}
        <p>
          Les habitants te confieront leur forme carte si tu reviens les aider avec le Collier du
          Paladin.
        </p>
        {#if book.flags.includes('retour-village') && !book.flags.includes('alexandrite')}
          <button
            disabled={[...book.free, ...book.pending].some(({ id }) => id === '163')}
            onclick={() => report(convertVillagers(book, Date.now()))}
            >Convertir les villageois malades · 163</button
          >
        {/if}
        <button onclick={() => report(cureVillage(book, Date.now()))}
          >Dissiper la malédiction avec le collier</button
        >
      {/if}
    {:else if site === '87'}
      <RewardCase {book} {report} />
    {:else if site === '54'}
      <h3>Sortie de Greed Island</h3>
      <p>
        Le responsable du port cède un billet contre paiement. Tarif de cette expédition · 10 000 J.
      </p>
      <button onclick={() => report(buyPassage(book, Date.now()))}>Obtenir le billet 266</button>
      <button disabled={!ticket} onclick={leaveWithTicket}>Présenter ton billet à Elena</button>
      {#if book.flags.includes('souverain')}
        <button
          disabled={book.exportKeys.length !== 3}
          onclick={() => {
            if (!sealCase(book)) return
            leave()
            report('Elena valide les trois cartes du coffret.')
          }}>Faire valider le coffret par Elena</button
        >
      {/if}
    {:else if site === '57'}
      <h3>Machines à sous de Dorias</h3>
      <p>Trois 7 donnent une carte. Une chance sur 10 000 par partie avant l’effet du dé.</p>
      {#if slotsBroken(book)}
        <p>Les rouleaux sont brisés. Cette machine est hors service.</p>
        <button onclick={() => report(changeSlotMachine(book))}>Passer à une autre machine</button>
      {:else}
        <button onclick={playMachine}>Jouer · 50 J</button>
      {/if}
      <button onclick={() => report(tradePasses(book, Date.now()))}
        >Échanger un philtre 064 contre un laissez-passer</button
      >
      {#if book.luck}<p>Le prochain tirage reçoit l’effet du dé.</p>{/if}
    {:else if site === '68'}
      <h3>Entrée de la grotte sous-marine</h3>
      <p>
        {book.flags.includes('razor')
          ? 'Le passage révélé par les pirates est à ta portée.'
          : 'Les pirates de Soufrabi gardent le secret du passage.'}
      </p>
      {#if book.flags.includes('razor') && !seaCaveOpen(book, now)}
        <button onclick={() => report(waitForSeaCave(book, Date.now()))}
          >Attendre la marée du matin</button
        >
      {:else}
        <button
          disabled={!book.flags.includes('razor')}
          onclick={() => report(acquireSeaCave(book, Date.now()))}>Convertir l’entrée · 002</button
        >
      {/if}
    {:else if site === '85'}
      <h3>Dwun et List</h3>
      <button
        disabled={!owned(book).some(({ id }) => id === '110')}
        onclick={() => report(claimRuler(book, Date.now()))}>Présenter ton invitation</button
      >
    {/if}
    {#if site === '80'}
      <h3>La fosse de Genthru</h3>
      {#if book.flags.includes('histoire:genthru')}
        <p>Genthru est vaincu.</p>
      {:else}
        <p>Attire Genthru au-dessus de la fosse, puis fais tomber le gros rocher.</p>
        <button onclick={startGenthru}>Affronter Genthru dans la clairière</button>
      {/if}
    {/if}
    {#if shownTraining}
      {#key shownTraining.id}
        <BiscuitTraining {book} {character} lesson={shownTraining} report={finishTraining} />
      {/key}
    {/if}
    <FieldActivities {book} {site} {report} {stage} {capture} />
    {#each people as person (person.id)}
      <button onclick={() => report(meet(book, person.id))}>Rencontrer {person.name}</button>
    {/each}
    {#if book.pending.length}
      <button class="activity-book" onclick={openBook}
        >Ranger les cartes · {book.pending.length}</button
      >
    {/if}
  </section>
{/if}

<style>
  section {
    background: #e9e3ce;
    color: #23332b;
    border-radius: 0.6rem;
    padding: 0.85rem 1rem;
    margin: 0.7rem 0;
  }
  button {
    margin: 0.3rem 0.35rem 0.1rem 0;
  }
  .activity-book {
    color: #faf4df;
    background: #325242;
    border-color: #325242;
  }
  .activity-book:hover:not(:disabled) {
    color: #23332b;
  }
</style>
