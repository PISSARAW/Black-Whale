<script lang="ts">
  import { onMount } from 'svelte'
  import { completedLessons, syllabus } from '$lib/fighting/lessonRecord'
  import { signatureCombosFor } from '$lib/fighting/signatureCombos'
  import { admitsSignature } from '$lib/fighting/academyReading'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import FightLessons from './FightLessons.svelte'
  import FightCombatSchool from './FightCombatSchool.svelte'
  import FightPracticeHub from './FightPracticeHub.svelte'
  import { page } from '$app/stores'
  import { readableRoster } from '$lib/fighting/readableRoster'
  import { selectionVoice } from '$lib/fighting/audio/selectionVoice'
  import type { FightLessonsController } from '$lib/fighting/fightLessonController'
  import type { LessonId } from '$lib/fighting/fightLessons'
  import type { CombatSchool } from '$lib/fighting/combatSchool'
  import type { ClashPractice } from '$lib/fighting/clashPractice'
  import type { FighterId, FightState } from '@black-whale/clash/types'
  export let language: 'fr' | 'en'
  export let player: FighterId
  export let lessons: FightLessonsController
  export let school: CombatSchool
  export let practice: ClashPractice
  export let onPlayer: (id: FighterId) => void
  export let onLesson: (id: LessonId) => void
  export let onLaunch: (state: FightState | null) => void
  export let onExit: () => void
  let ready = false
  let tab = 'lessons'
  let done: LessonId[] = []
  onMount(() => {
    done = completedLessons()
    ready = true
  })
  $: limit = {
    chapter: $page.data.spoilerFilter?.limit ?? null,
    fighters: $page.data.playable?.fighters ?? null,
  }
  $: progress = syllabus(limit, done)
  $: special = signatureCombosFor(player).find((combo) => admitsSignature(combo, limit))
  function drill(id: string) {
    practice.exit()
    onLaunch(school.start(id, false))
  }
  $: fr = language === 'fr'
  $: tabs = [
    { id: 'lessons', name: fr ? 'Les bases & le Nen' : 'Fundamentals & Nen', note: '01' },
    { id: 'combos', name: fr ? 'Combos & défense' : 'Combos & defense', note: '02' },
    { id: 'challenges', name: fr ? 'Défis & Arcade' : 'Challenges & Arcade', note: '03' },
  ]
</script>

<section class="clash-page academy-page" aria-labelledby="academy-title">
  <h1 class="clash-title" id="academy-title">{fr ? 'Académie du Nen' : 'Nen Academy'}</h1>
  <div class="study-plan">
    {#if progress.total}
      <div>
        <small
          >{progress.completed} / {progress.total}
          {fr ? 'exercices réussis' : 'lessons completed'}</small
        >
        <progress
          value={progress.completed}
          max={progress.total}
          aria-label={fr ? 'Progression' : 'Progress'}
        ></progress>
      </div>
      {#if progress.next}
        {@const next = progress.next}
        <button type="button" class="clash-secondary" onclick={() => onLesson(next.id)}
          >{fr ? 'Suite' : 'Next'} · {next.title[fr ? 0 : 1]}</button
        >
      {/if}
    {/if}
    {#if special}
      {@const combo = special}
      <button type="button" class="clash-secondary" onclick={() => drill(combo.id)}
        >{fighterDefinition(player).name} · {combo.title[fr ? 0 : 1]}</button
      >
    {/if}
  </div>
  <div
    class="academy-tabs clash-filter-row"
    aria-label={fr ? 'Catégories d’entraînement' : 'Training categories'}
  >
    {#each tabs as entry (entry.id)}<button
        type="button"
        disabled={!ready}
        aria-pressed={tab === entry.id}
        onclick={() => (tab = entry.id)}>{entry.name}</button
      >{/each}
  </div>
  <div class="academy-content">
    {#if tab === 'lessons'}<FightLessons {lessons} {language} onStart={onLesson} expanded />
    {:else if tab === 'combos'}<FightCombatSchool
        {school}
        {language}
        {onLaunch}
        beforeLaunch={practice.exit}
        {onExit}
        expanded
      />
    {:else}<label class="arcade-fighter"
        >{fr ? 'Ton personnage pour le parcours Arcade' : 'Your Arcade route fighter'}<select
          aria-label={fr ? 'Personnage Arcade' : 'Arcade fighter'}
          value={player}
          use:selectionVoice={language}
          onchange={(event) => onPlayer(event.currentTarget.value as FighterId)}
          >{#each readableRoster($page.data.playable?.fighters) as fighter (fighter.id)}<option
              value={fighter.id}>{fighter.name}</option
            >{/each}</select
        ></label
      ><FightPracticeHub
        {practice}
        state={null}
        fighter={player}
        {language}
        {onLaunch}
        expanded
      />{/if}
  </div>
</section>

<style>
  .academy-page {
    padding-bottom: 3rem;
  }
  .study-plan {
    display: flex;
    align-items: center;
    margin: 24px 0;
    gap: 18px;
    flex-wrap: wrap;
  }
  .study-plan small {
    color: #c3d6e0;
  }
  progress {
    display: block;
    max-width: 100%;
    margin-top: 5px;
    height: 7px;
    accent-color: var(--gold);
  }
  .academy-tabs button {
    font-size: 0.92rem;
  }
  .academy-content :global(details[open]) {
    background: #0e202d;
    border-color: #374e5a;
    color: var(--paper);
    font: 500 0.9rem/1.5 var(--font-sans);
  }
  .academy-content :global(.lesson-list button) {
    background: transparent;
    color: var(--paper);
    border-width: 0 0 1px;
    border-color: #2d4857;
    font: 550 0.9rem/1.45 var(--font-sans);
    text-align: left;
    padding: 0.8rem;
  }
  .academy-content :global(.lesson-list button:hover) {
    color: var(--gold);
    background: #162e3e;
  }
  .arcade-fighter {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
    align-items: center;
    margin-bottom: 1.2rem;
  }
  .arcade-fighter select {
    color: inherit;
    background: #173043;
    padding: 0.5rem;
  }
</style>
