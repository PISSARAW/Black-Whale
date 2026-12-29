<script lang="ts">
  import Mark from './Mark.svelte'
  import type { PageData } from './$types'
  import { number } from './plates'
  export let lessons: PageData['lessons']
  export let fr: boolean
  export let done: number[]
  export let missions: number[]
  export let index: number
  export let passed: boolean
  export let select: (i: number) => void
  let panel: HTMLDialogElement
  function go(i: number) {
    panel.close()
    select(i)
  }
  $: title = fr ? 'Programme' : 'Syllabus'
</script>

<button class="open-list" aria-haspopup="dialog" on:click={() => panel.showModal()}>
  <Mark name="chapters" size={18} />
  <span>{title}</span>
  <b>{done.length}/{lessons.length}</b>
</button>
<dialog class="programme" bind:this={panel} aria-label={title}>
  <div class="dialog-title">
    <h2>{title}</h2>
    <button aria-label={fr ? 'Fermer' : 'Close'} on:click={() => panel.close()}
      ><Mark name="close" /></button
    >
  </div>
  <slot />
  {#each lessons as lesson, i (lesson.title)}
    <button class="chapter" aria-current={index === i ? 'step' : undefined} on:click={() => go(i)}>
      <b>{number(i)}</b>
      {#if lesson.groups[0][0].thumb}<img
          src={lesson.groups[0][0].thumb}
          width="52"
          height="36"
          alt=""
          loading="lazy"
        />{:else}<Mark name="affinity" />{/if}
      <span
        >{lesson.title}
        {#if missions.includes(i)}<em
            >{i === 2
              ? fr
                ? 'Détection réussie'
                : 'Detection complete'
              : fr
                ? 'Mission réussie'
                : 'Mission complete'}</em
          >{/if}
      </span>
      {#if done.includes(i)}
        <span class="sr-only">{fr ? 'Validée' : 'Complete'}</span><Mark name="check" size={16} />
      {/if}
    </button>
  {/each}
  <button
    class="chapter final"
    disabled={done.length !== lessons.length}
    on:click={() => go(lessons.length)}
  >
    <Mark name={done.length === lessons.length ? 'medal' : 'lock'} size={18} />
    {passed ? (fr ? 'Diplôme' : 'Diploma') : fr ? 'Examen final' : 'Final exam'}
    <b>{done.length}/{lessons.length}</b>
  </button>
</dialog>

<style>
  em {
    display: block;
    color: var(--gold);
    font: 500 0.77rem/1.5 var(--font-sans);
  }
  .open-list,
  .chapter {
    display: flex;
    min-height: 44px;
    align-items: center;
    gap: 10px;
    font-weight: 600;
    font-size: 0.875rem;
  }
  b {
    font: 500 0.8rem var(--font-mono);
    color: var(--gold);
  }
  .open-list {
    justify-self: end;
  }
  .open-list:hover {
    color: var(--gold);
  }
  .chapter {
    display: grid;
    grid-template-columns: 24px 52px 1fr auto;
    width: 100%;
    min-height: 53px;
    padding: 6px 12px;
    text-align: left;
    border-bottom: 1px solid var(--line-subtle);
  }
  .chapter[aria-current],
  .chapter:hover:not(:disabled) {
    background: #dac38914;
    color: var(--gold);
  }
  .chapter img {
    height: 36px;
    object-fit: cover;
    background: linear-gradient(120deg, #151d24, #334049);
    object-position: 50% 29%;
  }
  .final {
    grid-template-columns: 24px 1fr auto;
    border: none;
  }
  .chapter:disabled {
    color: var(--text-secondary);
  }
  .programme .dialog-title {
    position: sticky;
    top: -1px;
    background: var(--surface-deep);
    padding-left: 12px;
  }
  @media (max-width: 500px) {
    .open-list {
      gap: 6px;
      font-size: 0.81rem;
    }
    .chapter {
      padding-inline: 6px;
      gap: 7px;
      font-size: 0.84rem;
    }
  }
</style>
