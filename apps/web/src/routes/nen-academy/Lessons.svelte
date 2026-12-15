<script lang="ts">
  import { link } from '$lib/i18n'
  import type { PageData } from './$types'
  export let lessons: PageData['lessons']
  export let questions: PageData['exam']
  export let fr: boolean
  export let ready: boolean
  export let done: number[]
  export let passed: boolean
  let index = 0,
    answer = '',
    exam = false,
    answers: string[] = [],
    message = '',
    query = '',
    role = 0,
    busy = false,
    source = '',
    started = false
  $: lesson = lessons[index]
  $: if (ready && !started) {
    started = true
    index = Math.max(
      0,
      lessons.findIndex((_, i) => !done.includes(i)),
    )
  }
  $: roles = fr
    ? ['Professeur', 'Examinateur', 'Analyste', 'Coach', 'Créateur']
    : ['Teacher', 'Examiner', 'Analyst', 'Coach', 'Designer']
  $: score = questions.filter((l, i) => answers[i] === l.right).length
  function select(i: number) {
    index = i
    answer = ''
    exam = false
    source = ''
  }
  function check(choice: string) {
    answer = choice
    if (choice === lesson.right && !done.includes(index)) done = [...done, index]
  }
  async function ask() {
    busy = true
    try {
      const res = await fetch('/nen-academy/tutor', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fr, role, query }),
      })
      if (!res.ok) throw Error()
      const result = await res.json()
      select(result.index)
      source = result.source
    } catch {
      source = fr ? 'Indisponible' : 'Unavailable'
    } finally {
      busy = false
    }
  }
  async function certify() {
    passed = true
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
  <section class="syllabus">
    <small>{fr ? 'Programme' : 'Syllabus'}</small>
    {#each lessons as l, i (l.title)}
      <button
        class:completed={done.includes(i)}
        aria-pressed={!exam && index === i}
        on:click={() => select(i)}
        ><span>{done.includes(i) ? '✓' : String(i + 1).padStart(2, '0')}</span>{l.title}</button
      >
    {/each}
    <button disabled={done.length !== 10} aria-pressed={exam} on:click={() => (exam = true)}
      >{fr ? 'Examen final' : 'Final exam'} · {done.length}/10</button
    >
  </section>
  <div>
    {#if exam}
      <section>
        <small>Nen Academy</small>
        <h2>{fr ? 'Examen final' : 'Final exam'} · {score}/10</h2>
        {#each questions as l, i (l.question)}
          <label
            >{l.question}<select bind:value={answers[i]}
              ><option value={undefined}>—</option
              >{#each i % 3 ? [l.wrong, l.right] : [l.right, l.wrong] as option (option)}<option
                  >{option}</option
                >{/each}</select
            ></label
          >
          {#if answers[i] && answers[i] !== l.right}<p>
              {fr ? 'À revoir' : 'Review'} · {lessons[i].title}
            </p>{/if}
        {/each}
        <button disabled={score !== 10} on:click={certify}
          >{fr ? 'Valider mon diplôme' : 'Claim diploma'}</button
        >
      </section>
    {:else}
      <section class="focus">
        <small>{String(index + 1).padStart(2, '0')} &nbsp; / &nbsp; {lesson.source}</small>
        <h2>{lesson.title}</h2>
        <p>{lesson.body}</p>
        <article>
          <h3>{lesson.question}</h3>
          {#each index % 2 ? [lesson.right, lesson.wrong] : [lesson.wrong, lesson.right] as option (option)}
            <button class="choice" aria-pressed={option === answer} on:click={() => check(option)}
              >{option}</button
            >
          {/each}
          {#if answer === lesson.right}<p role="status">
              {fr ? 'Leçon validée' : 'Lesson complete'}
            </p>
            <button
              on:click={() =>
                done.length === 10
                  ? (exam = true)
                  : select(lessons.findIndex((_, i) => !done.includes(i)))}
              >{done.length === 10
                ? fr
                  ? 'Examen final'
                  : 'Final exam'
                : fr
                  ? 'Continuer'
                  : 'Continue'} →</button
            >
          {:else if answer}<p role="status">
              {fr ? 'Réessaie en t’appuyant sur cette règle' : 'Try again using this rule'} · {lesson.body}
            </p>{/if}
        </article>
      </section>
    {/if}
    {#if passed}<section>
        <small>Hunter ID</small>
        <h2>{fr ? 'Diplôme de Nen Academy' : 'Nen Academy diploma'}</h2>
        <p>10 / 10 · {message}</p>
        <a href={$link('/hunter')}>Hunter ID →</a>
      </section>{/if}
    <section>
      <small>{fr ? 'Tuteur · orientation dans les cours' : 'Tutor · lesson finder'}</small>
      <label
        >{fr ? 'Rôle' : 'Role'}<select bind:value={role}
          >{#each roles as r, i (r)}<option value={i}>{r}</option>{/each}</select
        ></label
      >
      <label
        >{fr
          ? 'Question envoyée au tuteur configuré, sans données personnelles'
          : 'Question sent to the configured tutor, omit personal data'}<input
          maxlength="240"
          bind:value={query}
          placeholder={fr ? 'Comment contrer In ?' : 'How do I counter In?'}
        /></label
      >
      <button disabled={busy} on:click={ask}
        >{busy ? '…' : fr ? 'Trouver un cours' : 'Find lesson'}</button
      >
      {#if source}<p aria-live="polite">{source} · {lesson.title}</p>
        <p>
          {[
            lesson.body,
            lesson.question,
            lesson.source,
            lesson.right,
            lesson.body + ' ' + lesson.question,
          ][role]}
        </p>{/if}
    </section>
  </div>
</div>
