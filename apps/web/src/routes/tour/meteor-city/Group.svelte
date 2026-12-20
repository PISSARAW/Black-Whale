<script lang="ts">
  import { children } from './players'
  import type { ChildId } from './roaming'
  let {
    fr,
    members,
    release,
  }: { fr: boolean; members: ChildId[]; release: (id: ChildId) => void } = $props()
</script>

<details>
  <summary>{fr ? 'Groupe' : 'Party'} · {members.length}</summary>
  <div>
    {#each members as id (id)}
      {@const child = children.find((c) => c[0] === id)!}
      <button onclick={() => release(id)}
        >{fr ? 'Laisser repartir' : 'Say goodbye to'} {fr ? child[1] : child[2]}</button
      >
    {/each}
  </div>
</details>

<style>
  details {
    margin-left: auto;
    position: relative;
    font-size: 0.86rem;
    color: #ffe188;
  }
  summary,
  button {
    cursor: pointer;
    padding: 0.55rem 0.7rem;
  }
  summary {
    border: 1px solid #edcd6785;
    border-radius: 0.5rem;
  }
  div {
    position: absolute;
    z-index: 5;
    right: 0;
    top: calc(100% + 0.35rem);
    background: #101418fa;
    padding: 0.35rem;
    border-radius: 0.6rem;
    max-height: 40svh;
    overflow: auto;
    box-shadow: 0 0.4rem 1rem #0008;
  }
  button {
    display: block;
    color: white;
    text-align: left;
    background: none;
    border: none;
    white-space: nowrap;
    width: 100%;
    font: inherit;
  }
  button:hover,
  button:focus-visible {
    background: #ffffff20;
    color: #ffe188;
  }
</style>
