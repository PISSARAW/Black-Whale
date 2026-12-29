<script lang="ts">
  import { link } from '$lib/i18n'
  import Mark from './Mark.svelte'
  export let views: string[]
  export let fr: boolean
  export let review: () => void
  export let step: number
  const solution = ['En', 'Gyo', 'Ken']
  let missed = false
  $: instructions = fr
    ? [
        'Quelqu’un approche de ta cabine. Comment sentir ses mouvements derrière la porte ?',
        'Tu perçois un déplacement. Quelque chose semble dissimulé par In. Quelle technique appliquer à tes yeux ?',
        'Le coup peut venir de partout. Comment protéger tout ton corps pendant l’assaut ?',
        'Tu as détecté l’intrus avec En, déjoué In avec Gyo et encaissé le choc avec Ken.',
      ]
    : [
        'Someone is approaching your cabin. How do you sense movement beyond the door?',
        'You sense movement. Something seems concealed by In. Which technique do you apply to your eyes?',
        'A blow could come from any direction. How do you defend your whole body throughout the attack?',
        'You sensed the intruder with En, saw through In with Gyo and braced for impact with Ken.',
      ]
  $: tips = fr
    ? [
        'Étends ton périmètre de perception.',
        'Concentre ton aura dans une zone précise.',
        'Maintiens une enveloppe d’aura dense.',
      ]
    : [
        'Extend your field of perception.',
        'Focus your aura on one spot.',
        'Maintain a dense layer of aura.',
      ]
  $: stages = fr ? ['Détecter', 'Vérifier', 'Résister'] : ['Detect', 'Inspect', 'Defend']
  function choose(skill: string) {
    missed = solution[step] !== skill
    if (!missed) step++
  }
</script>

<div class="field">
  <div class="corridor" class:perimeter={step === 1}>
    {#if views[step]}<img src={views[step]} alt="Kurapika" />{/if}
  </div>
  <section class="task">
    <small>Black Whale · 01</small>
    <h2>{fr ? 'Surveillance de cabine' : 'Cabin watch'}</h2>
    <ol>
      {#each stages as stage, i (stage)}
        <li class:active={step === i} class:done={i < step}>
          {#if i < step}<Mark name="check" size={16} />{:else}{i + 1}{/if}
          {stage}
        </li>
      {/each}
    </ol>
    <p aria-live="polite">{instructions[step]}</p>
    {#if step < solution.length}
      <div class="actions">
        {#each ['Gyo', 'Ken', 'En', 'Zetsu'] as skill (skill)}
          <button on:click={() => choose(skill)}>{skill}</button>
        {/each}
      </div>
      {#if missed}<p role="status">
          {tips[step]}
          <button class="review" on:click={review}
            >{fr ? 'Revoir la leçon 3' : 'Review lesson 3'}</button
          >
        </p>{/if}
    {:else}
      <button on:click={() => (step = 0)}>{fr ? 'Recommencer' : 'Try again'}</button>
    {/if}
    <a href={$link('/tour')}>{fr ? 'Explorer le navire' : 'Explore the ship'} →</a>
  </section>
</div>

<style>
  .field {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: center;
    gap: clamp(28px, 5vw, 80px);
  }
  ol,
  .actions {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .actions button {
    flex: 1;
  }
  ol {
    justify-content: space-between;
    margin: 1.75rem 0 1rem;
  }
  li {
    display: flex;
    align-items: center;
    gap: 5px;
    border-bottom: 1px solid var(--line-default);
    padding-bottom: 10px;
    font: 600 0.92rem var(--font-sans);
    color: var(--text-secondary);
  }
  .active,
  .done {
    color: var(--gold);
    border-color: currentColor;
  }
  .corridor {
    position: relative;
    overflow: hidden;
    isolation: isolate;
    background:
      linear-gradient(#05080861, #0508089e),
      url(/photos/timeline/vvip-corridor.webp) center / cover;
    width: 100%;
    height: clamp(360px, 55vh, 620px);

    mask-image: linear-gradient(to bottom, black 83%, transparent);
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    filter: drop-shadow(0 10px 24px #05070888);
  }
  .perimeter::before {
    content: '';
    position: absolute;
    inset: 4% 5%;
    border: 2px solid #90defd;
    border-radius: 50%;
    box-shadow:
      0 0 18px #76ddff,
      inset 0 0 30px #57b2ff;
    background: #4eaaff40;
    z-index: -1;
  }
  .field a {
    display: block;
    width: fit-content;
    margin-top: 22px;
  }
  .field .review {
    border: none;
    background: none;
    padding: 0 6px;
    color: var(--gold);
    text-decoration: underline;
  }
  @media (max-width: 850px) {
    .field {
      grid-template-columns: 1fr;
      gap: 0;
    }
    .corridor {
      height: clamp(160px, 28svh, 310px);
      margin-top: -24px;
    }
    li {
      font-size: 0.84rem;
    }
    .actions {
      gap: 3px;
    }
    .actions button {
      padding-inline: 6px;
    }
  }
</style>
