<script lang="ts">
  import { link } from '$lib/i18n'
  import Icon from './Icon.svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'

  export let showAcademy = true
  export let mastery: boolean
  export let fr: boolean
</script>

<details>
  <summary
    >{fr ? 'Autres services' : 'Other services'} <VoyageIcon name="chevron" size={15} /></summary
  >
  {#if showAcademy}
    <a href={$link('/nen-academy')}>Nen Academy <Icon name="external" size={16} /></a>
  {/if}
  <a href={$link('/clash')}>Black Whale Clash <Icon name="external" size={16} /></a>
  {#if mastery}
    <a href={$link('/fighting/profile')}>
      {fr ? 'Maîtrise et saisons' : 'Clash mastery'}
      <Icon name="external" size={16} />
    </a>
  {/if}
</details>

<style>
  details {
    font-size: 0.875rem;
    color: var(--secondary);
  }
  a,
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.45rem;
    min-height: 44px;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  details[open] summary :global(svg) {
    transform: rotate(180deg);
  }
  a:hover,
  summary:hover {
    color: white;
  }
</style>
