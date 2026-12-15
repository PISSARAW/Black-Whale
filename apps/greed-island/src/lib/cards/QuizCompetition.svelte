<script lang="ts">
  import { onMount } from 'svelte'
  import { base } from '$app/paths'
  import { owned, type Book } from './book'
  import { competitionMember, restoreMembership, saveMembership } from './roomMembership'
  import type { CompetitionView } from './competition'
  import { recordRazorVictory, rulerInvitation } from './effects/challengeRewards'
  import { availableParticipant, participants } from './locations'
  import {
    collectionCount,
    newEntry,
    questionDuration,
    quizQuestion,
    quizSize,
    recordAnswer,
  } from './quiz'

  let {
    book,
    report,
    worldQuiz = $bindable(false),
  }: {
    book: Book
    report: (message: string) => void
    worldQuiz?: boolean
  } = $props()
  const rivalKnowledge = [67, 57, 78, 70]
  let name = $state('')
  let code = $state('')
  let member = $derived($competitionMember)
  let room = $state<CompetitionView>()
  let error = $state('')
  let busy = $state(false)
  let clock = $state(Date.now())
  let offset = $state(0)
  let practice = $state<ReturnType<typeof newEntry>>()
  let simulated = $state<{ name: string; score: number }[]>([])
  let practiceStarted = $state(0)
  let count = $derived(collectionCount(book))
  let invitation = $derived(
    book.flags.includes('souverain') ||
      [...owned(book), ...book.pending].some(
        ({ id, original }) => id === '110' && original !== '1020',
      ),
  )
  let canClaim = $derived(room?.won || book.flags.includes('quiz-vainqueur'))
  let question = $derived(
    practice && practice.last + 1 < quizSize ? quizQuestion(practice.last + 1) : undefined,
  )
  let practiceWon = $derived(
    practice && !question && practice.score > 0 && practice.score >= (simulated[0]?.score ?? 0),
  )
  let announced = 0

  $effect(() => {
    worldQuiz = Boolean(member && room?.endsAt !== undefined && room.now < room.endsAt)
  })

  onMount(() => {
    restoreMembership()
    if (member) void sync('status')
    const timer = window.setInterval(() => {
      clock = Date.now()
      if (member && !busy && !book.outside) void sync('status')
    }, 1000)
    return () => window.clearInterval(timer)
  })

  function showRanking(data: CompetitionView) {
    room = data
    offset = room.now - Date.now()
    if (room.won && !book.flags.includes('quiz-vainqueur')) book.flags.push('quiz-vainqueur')
    if (room.startsAt && announced !== room.startsAt) {
      announced = room.startsAt
      report(
        'Avis d’Eta · Les 99 cartes sont réunies. Le quiz mondial est annoncé dans le classeur.',
      )
    }
    if (!member) saveMembership({ code: room.code, player: room.player })
  }

  async function sync(action: string, extra: Record<string, unknown> = {}) {
    const blocked = () => busy || (book.outside && action !== 'leave')
    if (blocked()) return
    busy = true
    if (action !== 'status') error = ''
    try {
      const response = await fetch(`${base}/competition`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, ...member, cards: count, ...extra }),
      })
      const data = await response.json()
      const checkResponse = () => {
        if (!response.ok) {
          if (response.status === 404 && member) forgetRoom()
          throw new Error(data.message)
        }
      }
      checkResponse()
      error = ''
      if (data.razorCleared && !book.flags.includes('razor')) report(recordRazorVictory(book))
      if (action === 'leave') {
        forgetRoom()
        return
      }
      showRanking(data)
    } catch (failure) {
      error = failure instanceof Error ? failure.message : 'Le salon est indisponible.'
    } finally {
      busy = false
    }
  }

  function forgetRoom() {
    saveMembership()
    room = undefined
    announced = 0
  }

  function startSolo() {
    if (count < 99 || book.outside || member) return
    practice = newEntry()
    practiceStarted = Date.now()
    simulated = participants
      .flatMap(({ id, name }, index) => {
        if (!availableParticipant(book, id, practiceStarted)) return []
        const held = (book.rivals[id] ?? []).filter(
          ({ id, original }) => /^0[0-9]{2}$/.test(id) && id !== '000' && original !== '1020',
        ).length
        const chance = Math.min(95, rivalKnowledge[index] + held)
        let score = 0
        for (let i = 0; i < quizSize; i++) if (Math.random() * 100 < chance) score++
        return [{ name, score }]
      })
      .sort((a, b) => b.score - a.score)
  }

  function answerSolo(index: number) {
    if (
      !practice ||
      !question ||
      !recordAnswer(practice, practice.last + 1, {
        option: index,
        elapsed: Date.now() - practiceStarted,
      })
    )
      return
    if (practiceWon) claim()
  }

  function claim() {
    report(rulerInvitation(book, Boolean(canClaim || practiceWon), Date.now()))
  }

  function secondsTo(time: number) {
    return Math.max(0, Math.ceil((time - clock - offset) / 1000))
  }

  function minutesTo(time: number) {
    const seconds = secondsTo(time)
    return `${Math.floor(seconds / 60)} min ${seconds % 60} s`
  }
</script>

<section class="book-actions competition" aria-label="Compétition de Greed Island">
  {#if book.outside}
    <p>Les annonces et les épreuves sont accessibles depuis l’île.</p>
  {:else}
    <h3>Course aux cartes et quiz d’Eta</h3>
    {#if invitation}
      <p>Ton invitation permet de réclamer la carte 000 au château de Limeiro.</p>
    {:else if canClaim}
      <button class="primary" onclick={claim}>Recevoir l’invitation du souverain · 110</button>
    {/if}
    {#if error}<p role="status">{error}</p>{/if}
    {#if member}
      <p>Salon <strong>{member.code}</strong> · Partage ce code avec les autres joueurs.</p>
      <button disabled={busy} onclick={() => sync('leave')}>Quitter le salon</button>
      {#if room}
        {#if room.startsAt === undefined}
          <p>
            Le premier joueur à remplir ses poches 001–099 déclenche l’annonce pour tout le salon.
            Il faut au moins deux joueurs.
          </p>
        {:else if room.now < room.startsAt}
          <p role="status">
            Eta annonce le quiz. Départ dans {minutesTo(room.startsAt)}. Tous les joueurs du salon
            peuvent participer.
          </p>
        {:else if room.question}
          {@const active = room.question}
          <h4>
            Question {active.index + 1}/{quizSize} · {secondsTo(
              room.startsAt + (active.index + 1) * questionDuration,
            )} s
          </h4>
          <p>{active.text}</p>
          {#each active.options as option, index (index)}
            <button
              disabled={busy || active.answered}
              onclick={() => sync('answer', { index: active.index, option: index })}
              >{option}</button
            >
          {/each}
          {#if active.answered}<p>Réponse enregistrée.</p>{/if}
        {:else}
          <p role="status">
            {room.winner ? `${room.winner} remporte le quiz.` : 'Personne ne remporte le quiz.'}
          </p>
        {/if}
        <ol aria-label="Classement du salon">
          {#each room.ranking as player (player)}
            <li>
              {player.name}{player.self ? ' (toi)' : ''} · {player.score === undefined
                ? `${player.cards}/99 cartes`
                : `${player.score}/100 points`}
            </li>
          {/each}
        </ol>
      {/if}
    {:else}
      <div class="competition-join">
        <label
          >Nom du joueur <input bind:value={name} maxlength="24" autocomplete="nickname" /></label
        >
        <button disabled={busy || !name.trim()} onclick={() => sync('create', { name })}
          >Créer un salon</button
        >
        <label>Code du salon <input bind:value={code} maxlength="8" autocomplete="off" /></label>
        <button
          disabled={busy || !name.trim() || !code.trim()}
          onclick={() => sync('join', { name, code: code.trim().toUpperCase() })}
          >Rejoindre le salon</button
        >
      </div>
      {#if practice && question}
        <h4>Question {practice.last + 2}/{quizSize} · Contre les rivaux simulés</h4>
        <p>{question.text}</p>
        {#each question.options as option, index (index)}
          <button data-quiz-option={index} onclick={() => answerSolo(index)}>{option}</button>
        {/each}
      {:else if practice}
        <h4>Résultats du quiz solo</h4>
        <p>
          Toi · {practice.score}/100. {practiceWon
            ? 'Tu remportes le quiz.'
            : 'Un rival remporte le quiz.'}
        </p>
        <ol>
          {#each simulated as rival (rival.name)}<li>{rival.name} · {rival.score}/100</li>{/each}
        </ol>
        {#if !practiceWon}<button onclick={startSolo}>Rejouer le quiz solo</button>{/if}
      {:else if count >= 99 && !invitation && !canClaim}
        <button onclick={startSolo}>Disputer le quiz contre les rivaux simulés</button>
      {:else if !invitation && !canClaim}
        <p>Le quiz solo se débloque après avoir rangé les 99 cartes authentiques.</p>
      {/if}
    {/if}
  {/if}
</section>

<style>
  .competition {
    padding: 1rem;
  }
  .competition-join {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 0.5rem;
  }
  label {
    display: grid;
    gap: 0.25rem;
  }
  input {
    max-width: 13rem;
  }
  h4 {
    margin: 0.75rem 0 0.25rem;
  }
</style>
