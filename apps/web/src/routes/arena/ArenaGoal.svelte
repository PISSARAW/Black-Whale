<script lang="ts">
  import { locale, t } from '$lib/i18n'
  import { ARENA_LESSON_COUNT } from '$lib/arena/training'
  import type { ControlCommand } from '$lib/fighting/fightInputBindings'
  let {
    lesson,
    training,
    hits,
    started,
    clashKey,
  }: {
    lesson: number
    training: boolean
    hits: number
    started: boolean
    clashKey: (key: ControlCommand) => string
  } = $props()
  const fr = $derived($locale === 'fr')
</script>

{#if training && lesson < ARENA_LESSON_COUNT}
  <aside class="arena-lesson goal" aria-live="polite">
    <small>{$t.arena.training} · {lesson + 1}/{ARENA_LESSON_COUNT}</small>
    {#if lesson === 0}
      <b
        >{fr ? 'IA en attente · Ryu' : 'AI waiting · Ryu'}
        <span>{clashKey('playerNen')} + {clashKey('playerKameo')}</span><em
          >{fr ? ' → zone' : ' → zone'}</em
        ></b
      >
    {:else}
      <b>{$t.arena.lesson[lesson].title}</b>
    {/if}
  </aside>
{:else if !training && hits === 0}
  <aside class="arena-lesson goal" aria-live="polite">
    <small
      >{started
        ? fr
          ? 'Objectif'
          : 'Goal'
        : fr
          ? 'Prêt · premier coup'
          : 'Ready · First hit'}</small
    >
    <b
      >{fr ? 'Place une touche' : 'Land a hit'} · <span>F → {clashKey('playerLight')}</span><em
        >{fr ? 'Ruée → Frappe' : 'Rush → Strike'}</em
      ></b
    >
  </aside>
{/if}

<style>
  .arena-lesson.goal {
    width: max-content;
    max-width: 90%;
    background: #071318ef;
    bottom: auto;
    top: 8rem;
    text-align: center;
    padding: 0.5rem 0.85rem;
  }
  .goal b {
    display: block;
    color: white;
    font-size: 0.82rem;
  }
  .goal em {
    display: none;
  }
  @media (pointer: coarse), (max-width: 800px) {
    .goal span {
      display: none;
    }
    .goal em {
      display: inline;
      font-style: normal;
    }
    .arena-lesson.goal {
      top: 9.65rem;
    }
  }
</style>
