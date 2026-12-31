<script lang="ts">
  import type { FighterId } from '@black-whale/clash/types'
  import { fighterDefinition } from '@black-whale/clash/roster'
  import { lynchPlan } from '$lib/fighting/victory/lynchPlan'
  import { lynchScene, LYNCH_TIMING as T } from '$lib/fighting/victory/lynchTiming'

  export let elapsed: number
  export let language: 'fr' | 'en'
  export let target: FighterId

  const questionFrames = [110, 130, 195]
  $: age = Math.round(elapsed * 60)
  $: scene = lynchScene(age)
  $: question = T.questions.findIndex((start, i) => age >= start && age < start + questionFrames[i])
  $: answer =
    scene.kind === 'reconstruction' ? scene.step : age >= T.answer && age < T.reversal ? 4 : -1
  $: caption =
    question >= 0 ? T.lines[language][question] : lynchPlan(target).clues[language][answer]
  $: technique =
    language === 'fr' ? fighterDefinition(target).specialFr : fighterDefinition(target).specialEn
</script>

{#if scene.kind !== 'present'}
  <div
    class:reality={!scene.imagined}
    class="reading"
    data-lynch-take={scene.imagined ? 'imagined' : 'real'}
  >
    <span>
      {scene.imagined
        ? language === 'fr'
          ? 'Plan imaginé'
          : 'Imagined plan'
        : language === 'fr'
          ? 'Réalité'
          : 'Reality'}
    </span>
    {#if scene.kind === 'reconstruction' && scene.step > 0}
      <small>{technique}</small>
    {/if}
  </div>
{/if}

{#if caption}
  <div class:answer={answer >= 0} class="interrogation" data-lynch-dialogue>
    <span>{answer >= 0 ? 'BODY AND SOUL' : 'LYNCH'}</span>
    <b>« {caption} »</b>
  </div>
{/if}

<style>
  .reading {
    position: absolute;
    top: 14%;
    left: 5%;
    display: grid;
    gap: 0.3rem;
    color: #e4e6ed;
    font:
      800 clamp(9px, 1.05vw, 15px)/1.3 Arial,
      sans-serif;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    text-shadow: 0 2px 6px #000;
  }
  .reading span {
    border-left: 2px solid currentColor;
    padding-left: 0.55rem;
  }
  .reading.reality {
    color: #ff9aab;
  }
  small {
    font-size: 0.78em;
    letter-spacing: 0.08em;
  }
  .interrogation {
    position: absolute;
    left: 7%;
    right: 7%;
    bottom: 14%;
    text-align: center;
    display: grid;
    gap: 0.3rem;
    color: #fff0df;
    text-shadow:
      0 2px 6px #000,
      0 0 16px #000;
  }
  .interrogation span {
    font-size: clamp(8px, 0.8vw, 13px);
    letter-spacing: 0.22em;
    color: #e9adac;
  }
  b {
    font:
      600 clamp(13px, 1.8vw, 31px)/1.25 Georgia,
      serif;
  }
  .answer b {
    font-style: italic;
  }
</style>
