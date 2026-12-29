<script lang="ts">
  import Mark from './Mark.svelte'
  import { number } from './plates'
  import type { PageData } from './$types'
  export let fr: boolean
  export let lessons: PageData['lessons']
  export let done: number[]
  export let index: number
  export let select: (index: number) => void
  $: labels = fr
    ? [
        'Aura',
        'Principes',
        'Répartition',
        'Affinités',
        'Maîtrise',
        'Serments',
        'Combat',
        'Complexité',
        'Enquête',
        'Hatsu',
      ]
    : [
        'Aura',
        'Principles',
        'Focus',
        'Affinities',
        'Proficiency',
        'Vows',
        'Combat',
        'Complexity',
        'Investigation',
        'Hatsu',
      ]
</script>

<div class="rail" role="group" aria-label={fr ? 'Leçons' : 'Lessons'}>
  {#each lessons as lesson, i (lesson.title)}
    <button
      aria-current={index === i ? 'step' : undefined}
      title={lesson.title}
      aria-label={number(i) +
        ' · ' +
        lesson.title +
        (done.includes(i) ? (fr ? ' · Validée' : ' · Complete') : '')}
      on:click={() => select(i)}
    >
      {#if lesson.groups[0][0].thumb}<img
          src={lesson.groups[0][0].thumb}
          loading="lazy"
          alt=""
        />{:else}<Mark name="affinity" />{/if}
      <span
        >{#if done.includes(i)}<Mark name="check" size={16} />{:else}<b>{number(i)}</b>{/if}{labels[
          i
        ]}</span
      >
    </button>
  {/each}
  <button
    class="exam"
    disabled={done.length !== lessons.length}
    on:click={() => select(lessons.length)}
  >
    <Mark name={done.length === lessons.length ? 'medal' : 'lock'} size={22} />
    {fr ? 'Examen' : 'Exam'}
  </button>
</div>

<style>
  .rail {
    display: grid;
    grid-template-columns: repeat(10, minmax(0, 1fr)) 0.85fr;
    gap: clamp(6px, 0.75vw, 16px);
    padding: 16px clamp(18px, 2.1vw, 38px) 15px;
    border-top: 1px solid var(--line-default);
    background: #0b0f11;
  }
  button {
    min-width: 0;
    display: grid;
    gap: 7px;
    text-align: left;
    color: var(--text-secondary);
    font: 600 clamp(0.73rem, 0.93vw, 0.9rem)/1.4 var(--font-sans);
  }
  img {
    width: 100%;
    height: clamp(48px, 7.3vh, 81px);
    object-fit: cover;
    background: linear-gradient(120deg, #151d24, #334049);
    object-position: 50% 29%;
    opacity: 0.8;
    transition: opacity 0.15s;
    border-radius: 2px;
  }
  span {
    display: flex;
    align-items: center;
    gap: 0.45em;
    white-space: nowrap;
    min-height: 19px;
  }
  b {
    font: 500 0.76rem var(--font-mono);
    color: #b4baba;
  }
  button[aria-current] img {
    outline: 2px solid var(--gold);
    outline-offset: 2px;
    opacity: 1;
  }
  button:hover img {
    opacity: 1;
  }
  button[aria-current],
  button[aria-current] b,
  button:not(:disabled):hover {
    color: var(--gold);
  }
  .exam {
    border-left: 1px solid var(--line-default);
    justify-items: center;
    align-content: center;
    color: var(--gold);
  }
  .exam:disabled {
    color: var(--text-muted);
  }
  @media (min-width: 851px) and (max-width: 1130px) {
    b {
      display: none;
    }
    span {
      font-size: 0.7rem;
      white-space: normal;
    }
  }
  @media (max-width: 850px) {
    .rail {
      display: none;
    }
  }
</style>
