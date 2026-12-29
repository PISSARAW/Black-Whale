<script lang="ts">
  import { tick } from 'svelte'
  import { link } from '$lib/i18n'
  import type { PageData } from './$types'
  import { number, hint } from './plates'
  import Finder from './Finder.svelte'
  import Plate from './Plate.svelte'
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
    passed = true
    void reveal()
    try {
      const res = await fetch('/nen-academy/dojo', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fr, action: 'diploma', answers }),
      })
      message = res.ok
        ? 'Hunter ID · OK'
        : fr
          ? 'Diplôme local. Connecte ton Hunter ID pour l’associer.'
          : 'Local diploma. Sign in to link Hunter ID.'
    } catch {
      message = fr ? 'Diplôme local' : 'Local diploma'
    }
  }
</script>

<div class="course">
  {#if !lesson}
    <section class="desk exam-sheet">
      {#if passed}
        <Mark name="medal" size={48} />
        <small>Hunter ID · 10 / 10</small>
        <h2 tabindex="-1" bind:this={heading}>
          {fr ? 'Diplôme de Nen Academy' : 'Nen Academy diploma'}
        </h2>
        <p role="status">{message}</p>
        <a href={$link('/hunter')}>Hunter ID →</a>
      {:else}
        <small>Nen Academy</small>
        <h2 tabindex="-1" bind:this={heading}>{fr ? 'Examen final' : 'Final exam'} · {score}/10</h2>
        {#each questions as l, i (l.question)}
          <label
            >{number(i)} · {l.question}
            <select bind:value={answers[i]}>
              <option value={undefined}>—</option>
              {#each i % 3 ? [l.wrong, l.right] : [l.right, l.wrong] as option (option)}
                <option>{option}</option>
              {/each}
            </select>
          </label>
          {#if answers[i] && answers[i] !== l.right}
            <button on:click={() => select(i)}
              >{fr ? 'À revoir' : 'Review'} · {lessons[i].title}</button
            >
          {/if}
        {/each}
        <button disabled={score !== questions.length} on:click={certify}>
          {fr ? 'Valider mon diplôme' : 'Claim diploma'}
        </button>
      {/if}
      <button on:click={() => select(0)}>{fr ? 'Revoir le parcours' : 'Review course'}</button>
    </section>
  {:else}
    <div class="study">
      {#key index}<Plate groups={lesson.groups} {index} {fr} />{/key}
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
          <small>{lesson.source}</small>
          <Finder {lessons} {fr} {select} />
        </div>
        <div class="lesson-copy">
          <small class="source">{lesson.source}</small>
          <h2 tabindex="-1" bind:this={heading}>{lesson.title}</h2>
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
              <span><Mark name="check" size={16} />{fr ? 'Leçon validée' : 'Lesson complete'}</span>
              <button on:click={() => select(next)}
                >{complete ? (fr ? 'Examen final' : 'Final exam') : fr ? 'Continuer' : 'Continue'} →</button
              >
            {:else if answer}
              <p>{hint(index, fr)}</p>
            {/if}
          </div>
        </div>
      </section>
    </div>
    <Rail {lessons} {fr} {index} {done} {select} />
  {/if}
</div>
