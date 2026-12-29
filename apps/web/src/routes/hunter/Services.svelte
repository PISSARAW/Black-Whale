<script lang="ts">
  import { link } from '$lib/i18n'
  import Icon from './Icon.svelte'

  export let showAcademy = true
  export let mastery: boolean
  export let fr: boolean
</script>

<a class="solo" href={$link('/cinema?tab=library#catalogue')}>
  {fr ? 'Ma bibliothèque cinéma' : 'My cinema library'}
  <Icon name="external" size={16} />
</a>
<a class="solo" href={$link('/tour/modes?view=community')}
  >{fr ? 'Club de jeux' : 'Games Club'} <Icon name="external" size={16} /></a
>
{#if !showAcademy && !mastery}
  <a class="solo" href={$link('/clash')}>Black Whale Clash <Icon name="external" size={16} /></a>
{:else}
  <details>
    <summary>{fr ? 'Autres services' : 'Other services'} <Icon name="down" size={16} /></summary>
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
{/if}

<style>
  .solo {
    font-size: 0.9375rem;
    color: var(--secondary);
  }
  @media (max-width: 700px) {
    .solo {
      padding-inline: 0.625rem;
      font-size: 0.875rem;
    }
  }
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
