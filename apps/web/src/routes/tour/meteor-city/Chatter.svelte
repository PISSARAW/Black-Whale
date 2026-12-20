<script lang="ts">
  import { children } from './players'
  import type { Caption } from './chatter'
  let { line, fr, answer }: { line: Caption; fr: boolean; answer: () => void } = $props()
  const child = $derived(children.find((c) => c[0] === line.speaker))
  const name = $derived(child ? child[fr ? 1 : 2] : fr ? 'Toi' : 'You')
  const lines = $derived(fr ? line.lines.fr : line.lines.en)
</script>

<div class="chatter">
  <div aria-live="polite" aria-atomic="true"><strong>{name}</strong> {lines[line.index]}</div>
  {#if line.index === 0}
    <button onclick={answer}><kbd>R</kbd> {lines[2]}</button>
  {/if}
</div>

<style>
  .chatter {
    position: absolute;
    top: calc(100% + 0.55rem);
    left: 0;
    width: max-content;
    max-width: min(29rem, calc(100vw - 4.5rem));
    color: #fffef1;
    font-size: 0.95rem;
    line-height: 1.35;
    pointer-events: none;
  }
  .chatter div,
  button {
    background: #0a1015ef;
    border-radius: 0.55rem;
    padding: 0.52rem 0.75rem;
    box-shadow: 0 2px 6px #0003;
  }
  strong {
    color: #ffdc81;
    margin-right: 0.45rem;
  }
  button {
    display: block;
    color: #ffedc5;
    pointer-events: auto;
    font: inherit;
    font-size: 0.87rem;
    cursor: pointer;
    margin-top: 0.25rem;
    border: 1px solid #edcd6799;
    text-align: left;
  }
  button:hover,
  button:focus-visible {
    border-color: #ffdc81;
    background: #29251f;
  }
  kbd {
    font: inherit;
    border: 1px solid #edcd6785;
    border-radius: 0.2rem;
    padding: 0 0.24rem;
    margin-right: 0.3rem;
  }
  @media (pointer: coarse) {
    kbd {
      display: none;
    }
  }
  @media (max-width: 600px) {
    .chatter {
      font-size: 0.84rem;
    }
  }
</style>
