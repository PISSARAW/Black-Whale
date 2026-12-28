<script lang="ts">
  import type { Atlas } from '../types'
  import { tick } from 'svelte'
  import { bank, round, today } from './round'
  import { answer, start, score, mistakes, next } from './session'
  import { award } from './progress'
  import type { Question } from './questions'
  import Progress from './Progress.svelte'
  import Map from './Map.svelte'
  export let atlas: Atlas
  export let locate: (id: string) => void
  const tr = (en: string, fr: string) => (atlas.fr ? fr : en)
  let open = false,
    session = start([]),
    failed = false
  let heading: HTMLHeadingElement
  $: pool = open ? bank(atlas) : []
  $: question = session.deck[session.cursor]
  $: selected = session.answers[session.cursor]
  $: missed = mistakes(session)
  async function focus() {
    await tick()
    heading?.focus()
  }
  function launch(deck: Question[]) {
    session = start(deck)
    focus()
  }
  function respond(id: string) {
    const updated = answer(session, id)
    if (updated === session) return
    if (id === question?.answer && !award(question.place)) failed = true
    session = updated
  }
</script>

<details bind:open>
  <summary>{tr('Hunter challenges', 'Défis Hunter')}</summary>
  {#if open}
    <Progress ids={[...atlas.pins, ...(atlas.directory ?? [])].map((p) => p.id)} fr={atlas.fr} />
    {#if failed}<p role="status">
        {tr('Progress could not be saved.', 'Progression non enregistrée.')}
      </p>{/if}
    {#if question}
      <h3 tabindex="-1" bind:this={heading}>
        {session.cursor + 1}/{session.deck.length} · {question.title}
      </h3>
      {#if question.mode === 'map'}<Map {atlas} choices={question.choices} />{/if}
      {#each question.choices as c, i (c.id)}
        <button
          class:correct={!!selected && c.id === question.answer}
          aria-pressed={selected === c.id}
          aria-disabled={!!selected}
          on:click={() => respond(c.id)}>{i + 1} · {c.label}</button
        >
      {/each}
      <p role="status">
        {#if selected}{selected === question.answer
            ? tr('Correct', 'Bonne réponse')
            : tr('Try again later', 'À revoir')} · {question.explanation}{/if}
      </p>
      {#if selected}<button
          on:click={() => {
            session = next(session)
            focus()
          }}>{tr('Continue', 'Continuer')}</button
        >
        {#if atlas.pins.some((p) => p.id === question?.place)}<button
            on:click={() => locate(question!.place)}>{tr('Locate', 'Situer')}</button
          >{/if}{/if}
      <button on:click={() => launch([])}>{tr('End round', 'Quitter la série')}</button>
    {:else}
      <h3 tabindex="-1" bind:this={heading}>
        {session.deck.length
          ? tr('Score', 'Résultat') + ' · ' + score(session) + '/' + session.deck.length
          : tr('Atlas quiz', 'Quiz de l’atlas')}
      </h3>
      {#if missed.length}<button on:click={() => launch(round(missed, Date.now()))}
          >{tr('Review mistakes', 'Revoir les erreurs')} · {missed.length}</button
        >{/if}
      {#if pool.length}
        <button on:click={() => launch(round(pool, today()))}
          >{tr('Daily challenge', 'Défi du jour')} · UTC</button
        >
        <button on:click={() => launch(round(pool, Date.now()))}
          >{tr('Practice', 'Entraînement')}</button
        >
      {:else}<p>
          {tr('Not enough places in this edition.', 'Trop peu de lieux dans cette édition.')}
        </p>{/if}
      <a href={(atlas.fr ? '/fr' : '') + '/hunter#earth-book'}>Hunter ID ↗</a>
    {/if}
  {/if}
</details>

<style>
  summary {
    cursor: pointer;
    color: #a6e6db;
  }
  details {
    margin: 0.65rem 0;
  }
  button {
    display: block;
    min-height: 44px;
    margin: 0.35rem 0;
    width: 100%;
    text-align: left;
  }
  button.correct {
    border: 2px solid #6de1bd;
  }
  button[aria-pressed='true'] {
    text-decoration: underline;
  }
  a {
    color: #ffd182;
  }
</style>
