<script lang="ts">
  import type { Witness } from './types'
  import Icon from '../desk/Icon.svelte'
  let { person }: { person: Witness } = $props()
</script>

<span class="kw-face" aria-hidden="true">
  {#if person.id === 'phantom-troupe'}<svg viewBox="0 0 48 48" width="72%" fill="currentColor">
      <ellipse cx="24" cy="30" rx="8" ry="11" /><circle cx="24" cy="15" r="5" />
      {#each [1, -1] as scale (scale)}
        <path
          d="M22 18 12 11 15 1M21 21 7 15 4 5M21 23 5 22 1 17M21 26 6 29 1 34M21 29 10 34 8 44M21 32 16 40 17 47"
          fill="none"
          stroke="currentColor"
          stroke-width="2.25"
          transform={'translate(' + (scale === 1 ? 0 : 48) + ' 0) scale(' + scale + ' 1)'}
        />
      {/each}
    </svg>{:else if person.collective}
    <Icon name={person.id === 'reader' ? 'book' : 'people'} size={23} />
  {:else}
    <img src={'/photos/portraits/' + person.id + '.webp'} alt="" draggable="false" />
  {/if}
</span>
