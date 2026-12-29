<script lang="ts">
  import { movements, sequence } from './chronology'
  import type { Editor } from './editor.svelte'
  let { editor }: { editor: Editor } = $props()
  const paths = $derived(
    movements(sequence(editor).events, editor.time!).filter((m) => m.to.deck === editor.deck),
  )
</script>

{#key editor.time}
  <svg class="travel" viewBox="0 0 1000 600" aria-hidden="true">
    {#each paths as { from, to } (to.character)}
      {@const d = 'M' + from.x + ' ' + from.y + ' L' + to.x + ' ' + to.y}
      <path {d} stroke="#11212b" stroke-width="5" stroke-dasharray="6 4" />
      <path {d} stroke="#ffda82" stroke-width="2.6" stroke-dasharray="6 4" />
      <circle r="7" stroke="#14232d" stroke-width="2" fill="#ffda82">
        <animateMotion path={d} dur="1.25s" fill="freeze" />
      </circle>
    {/each}
  </svg>
{/key}

<style>
  .travel {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: reduce) {
    circle {
      display: none;
    }
  }
</style>
