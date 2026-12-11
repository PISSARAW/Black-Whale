<script lang="ts">
  import {
    choiceLabels,
    digits,
    lessonLength,
    lessonProgress,
    playBiscuitTrial,
    type BiscuitLesson,
    type TrialInput,
  } from './biscuitTraining'
  import type { Book } from './cards/book'
  import { monsters } from './cards/effects/encounters'
  import NenEncounter from './NenEncounter.svelte'
  import type { EncounterReaction } from './three/nenEncounter'
  import type { TourCharacterId } from './tourCharacters'

  let {
    book,
    character,
    lesson,
    report,
  }: {
    book: Book
    character: TourCharacterId
    lesson: BiscuitLesson
    report: (lesson: BiscuitLesson, message: string) => void
  } = $props()

  const segments = [
    { id: 'a', label: 'Haut' },
    { id: 'b', label: 'Droite haute' },
    { id: 'c', label: 'Droite basse' },
    { id: 'd', label: 'Bas' },
    { id: 'e', label: 'Gauche basse' },
    { id: 'f', label: 'Gauche haute' },
    { id: 'g', label: 'Milieu' },
  ]
  const choices = {
    binolt: ['feinte', 'attaque'],
    ko: ['poing', 'garde'],
    jajanken: ['pierre', 'papier', 'ciseaux'],
  } as const

  let animated = $derived(lesson.kind !== 'visit')
  let step = $derived(lessonProgress(book, lesson))
  let total = $derived(lessonLength(lesson))
  let beat = $derived(lesson.kind === 'timing' ? lesson.beats[step] : undefined)
  let started = $state<number>()
  let elapsed = $state(0)
  let reading = $state(false)
  let readReady = $state(false)
  let feedback = $state('')
  let reaction = $state<EncounterReaction>()
  let selected = $state<TrialInput['choice']>()
  let share = $state(50)
  let drawn = $state('')
  let phase = $derived(beat ? Math.min(100, (elapsed / beat.duration) * 100) : 0)

  $effect(() => {
    if (started === undefined) return
    const origin = started
    const limit = beat?.duration ?? 1200
    let frame: number
    function tick(now: number) {
      elapsed = now - origin
      if (elapsed < limit) {
        frame = requestAnimationFrame(tick)
      } else {
        started = undefined
        if (reading) {
          reading = false
          readReady = true
        } else feedback = 'Le moment est passé. Reprends ta préparation.'
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  })

  function start(read = false) {
    reaction = undefined
    feedback = ''
    elapsed = 0
    reading = read
    readReady = false
    started = performance.now()
  }

  function submit(input: TrialInput) {
    started = undefined
    readReady = false
    const activeLesson = lesson
    const previous = lessonProgress(book, activeLesson)
    const result = playBiscuitTrial(book, character, {
      site: activeLesson.site,
      id: activeLesson.id,
      ...input,
    })
    feedback = result
    const success = lessonProgress(book, activeLesson) > previous
    if (result) reaction = { at: performance.now(), success }
    if (success) {
      drawn = ''
      if (previous + 1 === lessonLength(activeLesson)) report(activeLesson, result)
    }
  }

  function strike() {
    if (started === undefined) return
    submit({ elapsed: performance.now() - started, choice: selected, share })
  }

  function toggleSegment(id: string) {
    drawn = drawn.includes(id) ? drawn.replace(id, '') : [...drawn, id].sort().join('')
  }
</script>

<section class="biscuit-lesson" class:with-nen-scene={animated} aria-label={lesson.title}>
  <h3>{lesson.title}</h3>
  {#if animated}
    <NenEncounter
      field={book.field}
      encounter={{ kind: 'training', character, lesson }}
      frame={{
        started,
        share,
        choice: selected,
        reaction,
        number: lesson.kind === 'read' && reading ? lesson.digits[step] : undefined,
        segments: drawn,
      }}
      label={`Vue 3D · ${lesson.title}`}
    />
  {/if}
  <div>
    <p>{lesson.instruction}</p>
    {#if lesson.kind !== 'visit'}
      <progress max={total} value={step} aria-label="Essais réussis"></progress>
      <p class="lesson-count">{step} / {total} réussis</p>
    {/if}
    {#if lesson.kind === 'visit'}
      <button onclick={() => submit({})}>Continuer avec Biscuit</button>
    {:else if lesson.kind === 'capture'}
      {@const next = monsters.find(({ id }) => id === lesson.creatures[step])}
      {#if next}<p>Prochaine créature · {next.name}. Ouvre les rencontres ci-dessous.</p>{/if}
      <button onclick={() => start(true)} disabled={reading}>Observer le Gyô de Biscuit</button>
    {:else if lesson.kind === 'timing' && beat}
      {@const moves = choices[lesson.id as keyof typeof choices]}
      <p>{beat.cue}</p>
      {#if moves}
        <div class="lesson-actions" aria-label="Mouvement">
          {#each moves as move (move)}
            <button aria-pressed={selected === move} onclick={() => (selected = move)}
              >{choiceLabels[move]}</button
            >
          {/each}
        </div>
      {/if}
      {#if beat.share !== undefined}
        <label class="aura-share">
          Aura au poing · {share} % · corps · {100 - share} %
          <input type="range" min="0" max="100" step="5" bind:value={share} />
        </label>
      {/if}
      <div class="timing-track" aria-hidden="true">
        <span
          class="timing-window"
          style:left={beat.window[0] + '%'}
          style:width={beat.window[1] - beat.window[0] + '%'}
        ></span>
        <span class="timing-cursor" style:left={phase + '%'}></span>
      </div>
      <div class="lesson-actions">
        <button onclick={() => start()} disabled={started !== undefined}>{lesson.control}</button>
        <button onclick={strike} disabled={started === undefined}>{lesson.action}</button>
      </div>
    {:else if lesson.kind === 'read'}
      <button onclick={() => start(true)} disabled={reading}>Activer le Gyô</button>
      <p class="aura-number" aria-live="polite">
        {reading
          ? lesson.digits[step]
          : readReady
            ? 'Quel chiffre as-tu vu ?'
            : 'Observe la main de Biscuit.'}
      </p>
      <div class="lesson-actions">
        {#each digits as _, digit (digit)}
          <button disabled={!readReady} onclick={() => submit({ digit })}>{digit}</button>
        {/each}
      </div>
    {:else if lesson.kind === 'shape'}
      <p>Chiffre à former · <strong>{lesson.digits[step]}</strong></p>
      <div class="shape-workshop">
        <div class="aura-digit" aria-hidden="true">
          {#each segments as segment (segment.id)}
            <span class={segment.id} class:lit={drawn.includes(segment.id)}></span>
          {/each}
        </div>
        <div class="lesson-actions">
          {#each segments as segment (segment.id)}
            <button
              aria-pressed={drawn.includes(segment.id)}
              onclick={() => toggleSegment(segment.id)}>{segment.label}</button
            >
          {/each}
        </div>
      </div>
      <button onclick={() => submit({ segments: drawn })}>Valider la forme</button>
    {/if}
    {#if feedback}<p role="status">{feedback}</p>{/if}
  </div>
</section>

<style>
  .biscuit-lesson {
    border-block: 1px solid #878370;
    margin-block: 0.7rem;
    padding: 0.65rem 0;
  }
  .biscuit-lesson h3 {
    margin-top: 0;
  }
  progress {
    width: 100%;
    accent-color: #38695a;
  }
  .lesson-count {
    margin-top: 0;
    font-variant-numeric: tabular-nums;
  }
  .lesson-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }
  .biscuit-lesson button[aria-pressed='true'] {
    background: #d3ddc1;
    color: #17241d;
    outline: 2px solid #38695a;
  }
  .aura-share {
    display: grid;
    gap: 0.25rem;
    margin-block: 0.5rem;
  }
  .timing-track {
    position: relative;
    margin: 0.55rem 4px;
    height: 1rem;
    border-radius: 0.2rem;
    background: #273a31;
  }
  .timing-window,
  .timing-cursor {
    position: absolute;
    inset-block: 0;
  }
  .timing-window {
    background: #bcdf9c;
  }
  .timing-cursor {
    width: 3px;
    background: #fff;
    outline: 1px solid #334339;
    transform: translateX(-50%);
  }
  .aura-number {
    min-height: 1.5em;
    font-weight: 700;
  }
  .shape-workshop {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    margin-block: 0.4rem;
  }
  .aura-digit {
    width: 3rem;
    height: 5rem;
    position: relative;
    flex: none;
  }
  .aura-digit span {
    position: absolute;
    border-radius: 2px;
    background: #b7b7a3;
  }
  .aura-digit span.lit {
    background: #2e775c;
  }
  .a,
  .g,
  .d {
    left: 16%;
    width: 68%;
    height: 6%;
  }
  .a {
    top: 0;
  }
  .g {
    top: 47%;
  }
  .d {
    bottom: 0;
  }
  .f,
  .b,
  .e,
  .c {
    width: 11%;
    height: 37%;
  }
  .f,
  .b {
    top: 8%;
  }
  .e,
  .c {
    bottom: 8%;
  }
  .f,
  .e {
    left: 3%;
  }
  .b,
  .c {
    right: 3%;
  }
</style>
