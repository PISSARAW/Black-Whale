<script lang="ts">
  import { tick } from 'svelte'
  import { link } from '$lib/i18n'
  import type { PageData } from './$types'
  import { number, hint } from './plates'
  import Finder from './Finder.svelte'
  import Plate from './Plate.svelte'
  import Review from './Review.svelte'
  import Mission from './Mission.svelte'
  import Range from './Range.svelte'
  import Rail from './Rail.svelte'
  import Mark from './Mark.svelte'
  import './course.css'
  export let lessons: PageData['lessons']
  export let questions: PageData['exam']
  export let fr: boolean
  export let ready: boolean
  export let done: number[]
  export let passed: boolean
  export let index: number
  export let missions: number[]
  export let account: boolean
  export let distinction: boolean
  let certifying = false
  export let field: () => void
  export let award: (i: number, clean: boolean) => void
  let plate: Plate
  let exercise: Mission | undefined
  let training = false,
    reviewing = false
  let selected = 0
  let revision = -1
  $: labels = fr
    ? [
        'Ten et Ren',
        'Divination',
        'Gyo et In',
        'Affinités',
        'Maîtrise',
        'Chaînes',
        'Jajanken',
        'Sources d’aura',
        'Ligne de vue',
        'Double',
      ]
    : [
        'Ten and Ren',
        'Divination',
        'Gyo and In',
        'Affinities',
        'Proficiency',
        'Chains',
        'Jajanken',
        'Aura sources',
        'Line of sight',
        'Double',
      ]
  function examActor(i: number) {
    const group = lessons[i].groups[0]
    const wanted = [
      'gon',
      'hisoka',
      'biscuit',
      'hisoka',
      'phinks',
      'kurapika',
      'gon',
      'benjamin',
      'theta',
      'hisoka',
    ][i]
    return group.find((o) => o.id === wanted) ?? group[0]
  }
  async function returnToExam() {
    select(lessons.length)
    await tick()
    const control = document.getElementById('academy-exam-' + revision)
    control?.focus({ preventScroll: true })
    control?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }
  $: paired = index === 0 && !!lesson?.groups[0][0].src
  function practice() {
    if (index === 2) {
      field()
      return
    }
    training = !training
    void reveal()
  }
  function review(i: number) {
    select(i)
    revision = i
    reviewing = true
    practice()
  }
  export function resumeField() {
    if (index !== 2) select(2)
    else void reveal()
  }
  function choose(i: number) {
    selected = i
    if (training) exercise?.attempt(i)
  }
  let answer = '',
    answers: string[] = [],
    message = '',
    started = false
  let feedback: HTMLDivElement
  let heading: HTMLHeadingElement
  $: lesson = lessons[index]
  $: if (ready && !started) {
    started = true
    index = passed
      ? lessons.length
      : Math.max(
          0,
          lessons.findIndex((_, i) => !done.includes(i)),
        )
  }
  $: score = questions.filter((l, i) => answers[i] === l.right).length
  $: complete = done.length === lessons.length
  $: next = complete ? lessons.length : lessons.findIndex((_, i) => !done.includes(i))
  async function reveal() {
    await tick()
    heading?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  export function select(i: number) {
    training = false
    reviewing = false
    selected = 0
    index = i
    answer = ''
    void reveal()
  }
  async function check(choice: string) {
    answer = choice
    if (choice === lesson.right && !done.includes(index)) done = [...done, index]
    await tick()
    feedback?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }
  async function certify() {
    if (!account) {
      passed = true
      void reveal()
      return
    }
    certifying = true
    try {
      const res = await fetch('/nen-academy/dojo', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fr, action: 'diploma', answers }),
      })
      if (!res.ok) throw Error()
      passed = true
      message = ''
      void reveal()
    } catch {
      message = fr
        ? 'Hunter ID n’a pas pu valider le diplôme. Tes réponses sont conservées ici. Réessaie.'
        : 'Hunter ID could not confirm your diploma. Your answers are still here. Try again.'
    } finally {
      certifying = false
    }
  }
</script>

<div class="course">
  {#if !lesson}
    <section class="desk exam-sheet">
      {#if passed}
        <Mark name="medal" size={48} />
        <small>{account ? 'Hunter ID' : fr ? 'Sur cet appareil' : 'On this device'} · 10 / 10</small
        >
        <h2 tabindex="-1" bind:this={heading}>
          {fr ? 'Diplôme de Nen Academy' : 'Nen Academy diploma'}
        </h2>
        {#if distinction}<p>
            <strong>{fr ? 'Mention de terrain' : 'Field distinction'} ✓</strong>
          </p>{/if}
        <a href={$link('/hunter')}>Hunter ID →</a>
      {:else}
        <small>Nen Academy</small>
        <h2 tabindex="-1" bind:this={heading}>{fr ? 'Examen final' : 'Final exam'} · {score}/10</h2>
        {#each questions as l, i (l.question)}
          {@const actor = examActor(i)}
          <label
            ><span class="exam-context">
              {#if actor.thumb}<img
                  src={actor.thumb}
                  width="52"
                  height="52"
                  alt=""
                  loading="lazy"
                />{/if}
              <span
                ><small>{number(i)} · {actor.fighter ? actor.fighter + ' · ' : ''}{labels[i]}</small
                ><br />{l.question}</span
              ></span
            >
            <select id={'academy-exam-' + i} bind:value={answers[i]}>
              <option value={undefined}>—</option>
              {#each i % 3 ? [l.wrong, l.right] : [l.right, l.wrong] as option (option)}
                <option>{option}</option>
              {/each}
            </select>
          </label>
          {#if answers[i] && answers[i] !== l.right}
            <Review {fr} index={i} practise={() => review(i)} />
          {/if}
        {/each}
        {#if message}<p role="alert">{message}</p>{/if}
        <button disabled={certifying || score !== questions.length} on:click={certify}>
          {fr ? 'Valider mon diplôme' : 'Claim diploma'}
        </button>
      {/if}
      <button on:click={() => select(0)}>{fr ? 'Revoir le parcours' : 'Review course'}</button>
    </section>
  {:else}
    <div class="study">
      {#key index}<Plate
          bind:this={plate}
          groups={lesson.groups}
          {index}
          {fr}
          pick={choose}
        />{/key}
      <section class="focus">
        <div class="folio">
          <div class="paging">
            <button
              disabled={index === 0}
              aria-label={fr ? 'Leçon précédente' : 'Previous lesson'}
              on:click={() => select(index - 1)}
            >
              <Mark name="back" size={16} />
            </button>
            <b>{number(index)} <span>/ {lessons.length}</span></b>
            <button
              disabled={index === lessons.length - 1 && !complete}
              aria-label={fr ? 'Leçon suivante' : 'Next lesson'}
              on:click={() => select(index + 1)}
            >
              <Mark name="forward" size={16} />
            </button>
          </div>
          <button class="mission-link" on:click={practice} aria-pressed={training}>
            <Mark name={training ? 'book' : 'field'} size={16} />
            {training ? (fr ? 'Cours' : 'Lesson') : 'Mission'}{!training && missions.includes(index)
              ? ' ✓'
              : ''}
          </button>
          <Finder {lessons} {fr} {select} />
        </div>
        <div class="lesson-copy">
          <small class="source">{lesson.source}</small>
          <h2 tabindex="-1" bind:this={heading}>{lesson.title}</h2>
          {#if training}
            {#if index === 6}
              <p>
                {fr
                  ? 'Choisis un coup sur la scène. La cible recule pendant la charge.'
                  : 'Pick a move in the scene. The target retreats during your charge.'}
              </p>
              <Range {fr} {selected} range={10} cost={750} pool={2000} guard={35} {award} />
            {:else}
              <Mission
                bind:this={exercise}
                options={lesson.groups[0]}
                {fr}
                {index}
                {award}
                back={practice}
              />
            {/if}
          {:else}
            <p>{lesson.body}</p>
            <fieldset>
              <legend>{lesson.question}</legend>
              {#each index % 2 ? [lesson.right, lesson.wrong] : [lesson.wrong, lesson.right] as option, i (option)}
                <button
                  class="choice"
                  aria-pressed={option === answer}
                  class:right={answer === option && option === lesson.right}
                  class:wrong={answer === option && option !== lesson.right}
                  on:click={() => check(option)}
                >
                  <span aria-hidden="true"
                    >{#if answer === option}<Mark
                        name={option === lesson.right ? 'check' : 'close'}
                        size={16}
                      />{:else}{i ? 'B' : 'A'}{/if}</span
                  >
                  {option}
                </button>
              {/each}
            </fieldset>
            <div class="feedback" bind:this={feedback} role="status">
              {#if answer === lesson.right || (!answer && done.includes(index))}
                <span
                  ><Mark name="check" size={16} />{fr ? 'Leçon validée' : 'Lesson complete'}</span
                >
                <button on:click={() => select(next)}
                  >{complete ? (fr ? 'Examen final' : 'Final exam') : fr ? 'Continuer' : 'Continue'} →</button
                >
              {:else if answer}
                <p>{hint(index, fr)}</p>
                {#if paired}<button on:click={() => plate.compare()}>Ten / Ren</button>{/if}
              {/if}
            </div>
            {#if answer === lesson.right && (index === 2 || index === 6)}
              <button class="mission-link" on:click={practice}
                ><Mark name="field" size={18} />{index === 2
                  ? fr
                    ? 'Surveiller la cabine'
                    : 'Watch the cabin'
                  : fr
                    ? 'Essayer le Jajanken'
                    : 'Try Jajanken'}</button
              >
            {:else if paired}
              <button
                class="mission-link compare-inline"
                class:wrong-answer={!!answer && answer !== lesson.right}
                on:click={() => plate.compare()}
                ><Mark name="double" size={18} />{fr
                  ? 'Comparer Ten et Ren'
                  : 'Compare Ten and Ren'}</button
              >
            {/if}
          {/if}
          {#if reviewing}<button class="mission-link" on:click={returnToExam}
              >{fr ? 'Retour à l’examen' : 'Back to exam'}</button
            >{/if}
        </div>
      </section>
    </div>
    <Rail {lessons} {fr} {index} {done} {select} />
  {/if}
</div>
