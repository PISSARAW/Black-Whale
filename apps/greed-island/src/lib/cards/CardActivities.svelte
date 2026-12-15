<script lang="ts">
  import RivalEvents from './RivalEvents.svelte'
  import RivalParley from './RivalParley.svelte'
  import { besideRoadRival } from './rivalRoad'
  import BomberStory from './BomberStory.svelte'
  import { bomberSites } from './bomberStory'
  import type { Point } from '../terrain'
  import { playStoryScene, storyScenesAt } from '../mainStory'
  import BiscuitTraining from '../BiscuitTraining.svelte'
  import {
    lessonProgress,
    nextBiscuitLesson,
    playBiscuitTrial,
    type BiscuitLesson,
  } from '../biscuitTraining'
  import type { TourCharacterId } from '../tourCharacters'
  import QuestActivities from './quests/QuestActivities.svelte'
  import TradeShop from './quests/TradeShop.svelte'
  import { questSites } from './quests/catalogue'
  import { tradeRareCards } from './quests/trade'
  import RewardCase from './RewardCase.svelte'
  import { hasCleared, sealCase, selectedRewards } from './rewardCase'
  import type { CardStage } from './effects/stage'
  import FieldActivities from './effects/FieldActivities.svelte'
  import { availableParticipant, exchangeOpponent, exchangeSite } from './locations'
  import {
    acquireSeaCave,
    convertVillagers,
    seaCaveOpen,
    waitForSeaCave,
  } from './effects/challengeRewards'
  import Challenges from './Challenges.svelte'
  import type { RazorStart } from './razorWorldSession'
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
    type SlotMachine,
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
    character,
    site,
    position,
    city,
    now,
    report,
    openBook,
    close,
    leave,
    stage,
    startGenthru,
    startRazor,
  }: {
    book: Book
    character: TourCharacterId
    site: string
    position: Point
    city?: string
    now: number
    report: (message: string) => void
    openBook: () => void
    close: () => void
    leave: () => void
    stage?: CardStage
    startGenthru: () => string
    startRazor: (request: RazorStart) => boolean
  } = $props()
  const challengeSites = new Set(['33', '59', '60', '67'])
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
    '62',
  ])
  let people = $derived(
    participants.filter(
      ({ id }) =>
        (exchangeOpponent(id) && !book.rivalMoves[id]
          ? site === exchangeSite
          : cityFor(book, id)?.id === city) &&
        !book.met.includes(id) &&
        availableParticipant(book, id, now),
    ),
  )
  let activeMeal = $derived(book.meal && book.meal.end > now ? book.meal : undefined)
  let ticket = $derived(book.free.find(({ id }) => id === '266'))
  let storyScenes = $derived(storyScenesAt(book, site))
  let nextTraining = $derived(nextBiscuitLesson(book, character))
  let training = $derived(nextTraining?.site === site ? nextTraining : undefined)
  let finishingTraining = $state<BiscuitLesson>()
  let trainingTimer: ReturnType<typeof setTimeout> | undefined
  let shownTraining = $derived(finishingTraining?.site === site ? finishingTraining : training)
  $effect(() => () => clearTimeout(trainingTimer))

  let capture = $derived(
    training?.kind === 'capture'
      ? { id: training.creatures[lessonProgress(book, training)], onCapture: recordTrainingCapture }
      : undefined,
  )
  let isSite = $derived(
    shownTraining ||
      besideRoadRival(book, 'nara', { position, now }) ||
      besideRoadRival(book, 'soren', { position, now }) ||
      storyScenes.some(({ available }) => available) ||
      activitySites.has(site) ||
      challengeSites.has(site) ||
      questSites.has(site) ||
      bomberSites.includes(site) ||
      Object.keys(book.quests).length > 0,
  )
  let elenaDialog = $state<HTMLDialogElement>()

  const machines: { id: SlotMachine; name: string }[] = [
    { id: 'mixed', name: 'Prix du casino' },
    { id: 'rainbow', name: '079 · Diamant arc-en-ciel' },
    { id: 'helmet', name: '090 · Casque de mémoire' },
    { id: 'dice', name: '025 · Dé du risque' },
  ]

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
      ? playBiscuitTrial(book, character, { site, id: training.id, input: { creature } })
      : ''
  }

  function confrontGenthru() {
    const message = startGenthru()
    if (message) report(message)
    else close()
  }

  function playMachine(machine: SlotMachine) {
    const result = playSlots(book, Date.now(), machine)
    if (result.startsWith('7 ·') || result.startsWith('La machine')) {
      stage?.emit('use', '025', {
        item: {
          motion: 'machine',
          phase: 'use',
          action: 'Jouer à Dorias',
          result,
          broken: slotsBroken(book, machine),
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

  function leaveWithCoffret() {
    if (!sealCase(book)) return
    elenaDialog?.close()
    leave()
  }
</script>

{#if (isSite || people.length) && !book.outside}
  <section class="card-activity" aria-label="Activités liées aux cartes">
    {#if challengeSites.has(site)}
      {#key site}<Challenges {book} {site} {report} {startRazor} />{/key}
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
      {#key site}<TradeShop {book} {site} {report} />{/key}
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
      {#if hasCleared(book)}
        <button
          disabled={selectedRewards(book).length !== 3}
          onclick={() => elenaDialog?.showModal()}>Faire valider le coffret par Elena</button
        >
        <dialog
          class="elena-dialog"
          bind:this={elenaDialog}
          aria-labelledby="elena-title"
          aria-describedby="elena-confirmation"
          oncancel={(event) => event.preventDefault()}
          onkeydown={(event) => event.stopPropagation()}
        >
          <h3 id="elena-title">Elena</h3>
          <p id="elena-confirmation">Elena valide les trois cartes du coffret.</p>
          <button onclick={leaveWithCoffret}>Quitter Greed Island</button>
        </dialog>
      {/if}
    {:else if site === '57'}
      <h3>Machines à sous de Dorias</h3>
      <p>Trois 7 donnent une carte. Une chance sur 10 000 par partie avant l’effet du dé.</p>
      {#each machines as machine (machine.id)}
        <div>
          <span>{machine.name}</span>
          {#if slotsBroken(book, machine.id)}
            <button onclick={() => report(changeSlotMachine(book, machine.id))}
              >Passer à une autre machine · {machine.name}</button
            >
          {:else}
            <button onclick={() => playMachine(machine.id)}
              >{machine.id === 'mixed' ? 'Jouer · 50 J' : `Jouer · ${machine.name} · 50 J`}</button
            >
          {/if}
        </div>
      {/each}
      <button onclick={() => report(tradePasses(book, Date.now()))}
        >Échanger un philtre 064 contre un laissez-passer</button
      >
      <button onclick={() => report(tradePasses(book, Date.now(), '066'))}
        >Accepter l’autre offre de Kazsule · 066 contre 064</button
      >
      {#if book.luck}<p>Le prochain tirage reçoit l’effet du dé.</p>{/if}
    {:else if site === '62'}
      <h3>L’offre de Tsezguerra</h3>
      <p>
        La Parcelle de forêt, la Grotte de disparition et le Dragon miniature sont proposés en lot.
        En face, le Jade des ténèbres.
      </p>
      <button onclick={() => report(tradeRareCards(book, false, Date.now()))}
        >Céder le 073 contre 001, 005 et 051</button
      >
      <button onclick={() => report(tradeRareCards(book, true, Date.now()))}
        >Céder 001, 005 et 051 contre le 073</button
      >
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
        disabled={!owned(book).some(({ id, original }) => id === '110' && original !== '1020')}
        onclick={() => report(claimRuler(book, Date.now()))}>Présenter ton invitation</button
      >
    {/if}
    {#each storyScenes as scene (scene.id)}
      {#if scene.available}
        <h3>{scene.title}</h3>
        <p>{scene.done ? scene.result : scene.prompt}</p>
        {#if !scene.done && scene.id === 'genthru'}
          <button onclick={confrontGenthru}>Affronter Genthru dans la clairière</button>
        {:else if !scene.done}
          <button onclick={() => report(playStoryScene(book, scene.id, { site, correct: true }))}
            >{scene.action}</button
          >
          {#if scene.wrong}
            <button onclick={() => report(playStoryScene(book, scene.id, { site, correct: false }))}
              >{scene.wrong[0]}</button
            >
          {/if}
        {/if}
      {/if}
    {/each}
    {#if shownTraining}
      {#key shownTraining.id}
        <BiscuitTraining {book} {character} lesson={shownTraining} report={finishTraining} />
      {/key}
    {/if}
    <QuestActivities {book} {site} {now} {stage} {report} {close} {character} />
    <BomberStory {book} {site} {now} {report} />
    <RivalParley {book} {position} {report} {now} />
    <RivalEvents {book} {site} {position} {stage} {report} {close} />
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
  .elena-dialog {
    width: min(28rem, calc(100% - 2rem));
    padding: 1.25rem;
    border: 1px solid var(--border);
    border-radius: 0.65rem;
    background: var(--panel);
    color: #f2ecdb;
  }

  .elena-dialog::backdrop {
    background: rgb(0 0 0 / 70%);
  }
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
