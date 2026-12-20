<script lang="ts">
  import type { Encounter } from './encounters'
  import { lines } from './conversationLines'
  import { children } from './players'
  let {
    fr,
    encounter,
    interact,
    reply,
    invite,
  }: {
    fr: boolean
    encounter: NonNullable<Encounter>
    reply: (index: number) => void
    interact: () => void
    invite: () => void
  } = $props()
  let answer = $state(0)
  const child = $derived(children.find((c) => c[0] === encounter.id)!)
  const name = $derived(fr ? child[1] : child[2])
  function respond(index: number) {
    answer = index
    reply(index)
  }
  function dismiss(event: KeyboardEvent) {
    if (event.key === 'Escape' || event.key.toLowerCase() === 'f') interact()
  }
</script>

{#if encounter.talking}
  <div class="conversation" role="group" aria-label={name}>
    <strong>{name}</strong>
    <p aria-live="polite">{lines[encounter.id][answer + (fr ? 0 : 3)]}</p>
    <div>
      <button onkeydown={dismiss} onclick={() => respond(1)}
        >{fr ? 'Tu fais quoi ?' : 'What are you doing?'}</button
      >
      <button onkeydown={dismiss} onclick={() => respond(2)}
        >{fr ? 'Un coin à voir ?' : 'Where should I go?'}</button
      >
      <button onkeydown={dismiss} onclick={invite}>{fr ? 'Suis-moi !' : 'Follow me!'}</button>
      <button onkeydown={dismiss} onclick={interact}>{fr ? 'À plus !' : 'See you!'}</button>
    </div>
  </div>
{:else}
  <button class="talk" onclick={interact}><kbd>F</kbd> {fr ? 'Parler à' : 'Talk to'} {name}</button>
{/if}

<style>
  .talk,
  .conversation {
    position: absolute;
    z-index: 2;
    left: 50%;
    transform: translateX(-50%);
    border-radius: 0.7rem;
    background: #0a1015f5;
    color: #fffff0;
    border: 1px solid #edcd6785;
  }
  .talk {
    bottom: 9.6rem;
    white-space: nowrap;
    font-weight: 600;
  }
  kbd,
  strong {
    color: var(--gold, #ffd700);
  }
  kbd {
    padding: 0.1rem 0.35rem;
    border: 1px solid;
    border-radius: 0.25rem;
    margin-right: 0.25rem;
  }
  .conversation {
    bottom: 4.7rem;
    width: min(30rem, 96%);
    padding: 0.8rem 1rem;
  }
  .conversation div {
    display: flex;
    flex-wrap: wrap;
    gap: 0.32rem;
  }
  p {
    margin: 0.25rem 0 0.65rem;
    font-size: 0.95rem;
    line-height: 1.35;
  }
  button {
    font-size: 0.86rem;
    color: inherit;
    cursor: pointer;
    background: #ffffff0b;
    border: 1px solid #ffffff47;
    padding: 0.48rem 0.68rem;
    border-radius: 0.42rem;
    min-height: 38px;
  }
  button:hover,
  button:focus-visible {
    border-color: var(--gold, #ffd700);
  }
  @media (pointer: coarse) {
    kbd {
      display: none;
    }
  }
  @media (max-width: 500px) {
    .conversation {
      padding: 0.6rem;
    }
    button {
      padding: 0.32rem;
      font-size: 0.78rem;
    }
  }
</style>
