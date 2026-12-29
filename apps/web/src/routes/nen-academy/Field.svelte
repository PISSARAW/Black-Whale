<script lang="ts">
  import { link } from '$lib/i18n'
  import Mark from './Mark.svelte'
  export let views: string[]
  export let fr: boolean
  export let review: () => void
  let step = 0
  const solution = ['En', 'Gyo', 'Ken']
  export let award: (i: number, clean: boolean) => void
  let missed = false,
    clean = true,
    aiming = false
  let radius = 4,
    focus = -1,
    reason = ''
  let target = Math.floor(Math.random() * 3)
  const distances = [3, 5, 7]
  const traces = [
    'M5 26 21 5a3 3 0 1 1 5 4ZM22 9l2-2',
    'M3 9v14m26-14v14M3 13q13 6 26 0M3 18q13-4 26 0',
    'M16 2 28 9v14l-12 7-12-7V9Zm0 6 6 8-6 8-6-8Z',
  ]
  $: clues = fr
    ? ['une aiguille dans le chambranle', 'un fil tendu devant la porte', 'un sceau sur la poignée']
    : ['a needle in the doorframe', 'a wire across the door', 'a seal on the handle']
  $: signals = fr
    ? ['un pas léger', 'deux coups secs', 'un frottement']
    : ['a light footstep', 'two sharp knocks', 'a scraping sound']
  function restart() {
    step = 0
    target = (target + 1 + Math.floor(Math.random() * 2)) % 3
    radius = 4
    clean = true
    focus = -1
    aiming = false
    missed = false
    reason = ''
  }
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
  function fail(text: string) {
    aiming = false
    clean = false
    missed = true
    reason = text
  }
  function aim(i: number) {
    missed = false
    focus = i
    if (aiming) choose('Gyo')
  }
  function choose(skill: string) {
    missed = false
    if (solution[step] !== skill) return fail(tips[step])
    if (step === 0 && radius < distances[target])
      return fail(
        fr
          ? 'Aucun mouvement dans ce rayon. Étends En plus loin.'
          : 'No movement in range. Expand En further.',
      )
    if (step === 1) {
      aiming = true
      if (focus === -1) return
      if (focus !== target)
        return fail(
          fr
            ? 'La porte visée est libre. Cherche le signal bleu.'
            : 'That doorway is clear. Look for the blue signal.',
        )
    }
    aiming = false
    step++
    if (step === 3) award(2, clean)
  }
</script>

<div class="field">
  <div class="corridor" class:perimeter={step < 2} style:--radius={radius * 11 + '%'}>
    <div class="doors">
      {#each distances as metres, i (metres)}
        <button
          disabled={step !== 1}
          class:signal={step > 0 && i === target}
          aria-pressed={i === focus}
          aria-label={(fr ? 'Porte ' : 'Door ') +
            (101 + i) +
            ' · ' +
            metres +
            ' m' +
            (step > 0 && i === target ? ' · signal' : '')}
          on:click={() => aim(i)}
        >
          {#if step >= 2 && i === target}
            <svg
              width="26"
              height="26"
              viewBox="0 0 32 32"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"><path d={traces[i]} /></svg
            >
          {:else}
            {'10' + (i + 1)}
          {/if}
          <span>{metres} m</span></button
        >
      {/each}
    </div>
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
    {#if step === 0}
      <label
        >{fr ? 'Rayon d’En' : 'En radius'} · {radius} m
        <input type="range" min="1" max="8" bind:value={radius} />
      </label>
    {:else}
      <strong>{'10' + (target + 1)} · {step === 1 ? signals[target] : clues[target]}</strong>
    {/if}
    <p aria-live="polite">
      {aiming
        ? fr
          ? 'Touche la porte à examiner avec Gyo.'
          : 'Tap a door to inspect with Gyo.'
        : instructions[step]}
    </p>
    {#if step < solution.length}
      <div class="actions">
        {#each ['Gyo', 'Ken', 'En', 'Zetsu'] as skill (skill)}
          <button on:click={() => choose(skill)}>{skill}</button>
        {/each}
      </div>
      {#if missed}<p role="status">
          {reason}
          <button class="review" on:click={review}
            >{fr ? 'Revoir la leçon 3' : 'Review lesson 3'}</button
          >
        </p>{/if}
    {:else}
      <p role="status">
        <strong
          >{fr ? 'Détection réussie' : 'Detection complete'}{clean
            ? fr
              ? ' · sans indice'
              : ' · unaided'
            : ''}</strong
        >
      </p>
      <button on:click={review}>{fr ? 'Retour au cours' : 'Back to lesson'}</button>
      <button on:click={restart}>{fr ? 'Recommencer' : 'Try again'}</button>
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
    width: var(--radius);
    height: var(--radius);
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    border: 2px solid #90defd;
    border-radius: 50%;
    box-shadow:
      0 0 18px #76ddff,
      inset 0 0 30px #57b2ff;
    background: #4eaaff40;
    z-index: -1;
  }
  .doors {
    display: flex;
    position: absolute;
    inset: auto 6% 14%;
    justify-content: space-between;
    z-index: 1;
  }
  .doors button {
    display: grid;
    min-width: 60px;
    font: 600 0.85rem var(--font-mono);
    padding: 6px 12px;
    color: white;
    background: #080e13db;
  }
  .doors span {
    font-size: 0.77rem;
  }
  .field .doors button:disabled {
    opacity: 1;
  }
  .doors svg {
    justify-self: center;
  }
  .field .doors button.signal {
    border-color: #9eeaff;
    color: #b9f1ff;
    box-shadow: 0 0 16px #59dcff97;
  }
  .field .doors button[aria-pressed='true'] {
    outline: 2px solid var(--gold);
    outline-offset: 3px;
  }
  .task label {
    margin: 0;
    gap: 0;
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
    ol {
      margin: 14px 0 10px;
    }
    .task p {
      margin: 8px 0 12px;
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
