<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { Lesson } from './lessons'
  import Icon from './Icon.svelte'
  let { lesson, related }: { lesson: Lesson; related: string } = $props()
  const fr = $derived($locale === 'fr')
  let current = $state(0)
  const step = $derived(lesson.steps[current])
</script>

<a class="gd-return" href="#tools"><Icon name="back" />{fr ? 'Premiers pas' : 'Getting started'}</a>
<div class="gd-lesson">
  <h2>{lesson.title}</h2>
  <span class="gd-art" class:gd-boat={lesson.id === 'visit'}><img alt="" src={lesson.photo} /></span
  >
</div>
<div class="gd-steps">
  {#each lesson.steps as s, i (s.path)}
    <button type="button" aria-pressed={i === current} onclick={() => (current = i)}
      >{fr ? 'Étape' : 'Step'} {i + 1}</button
    >
  {/each}
</div>
<div aria-live="polite">
  <h3>{step.title}</h3>
  <p>{step.body}</p>
</div>
<div class="gd-finish">
  <a class="gd-minor" href={$link(step.path)}>{step.label}<Icon name="open" /></a>
  {#if current === lesson.steps.length - 1}
    <a class="gd-primary" href="#tools">{fr ? 'Terminer' : 'Finish'}<Icon name="check" /></a>
  {:else}
    <button type="button" class="gd-primary" onclick={() => current++}
      >{fr ? 'Étape suivante' : 'Next step'}<Icon name="arrow" /></button
    >
  {/if}
</div>
<a class="gd-more" href={'#' + lesson.related}
  >{fr ? 'Consulter le guide' : 'Read the guide'} · {related}<Icon name="arrow" /></a
>
