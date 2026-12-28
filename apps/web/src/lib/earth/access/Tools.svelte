<script lang="ts">
  import type { ComponentProps } from 'svelte'
  import type MapOptions from '../MapOptions.svelte'
  type Props = ComponentProps<MapOptions>
  export let active: boolean
  export let props: Omit<Props, 'layer'>
  export let layer: Props['layer']
  let options: Promise<typeof import('../MapOptions.svelte')> | undefined
  const load = () => import('../MapOptions.svelte')
  $: if (active && !options) options = load()
</script>

{#if options}
  {#await options}<p role="status">
      {props.atlas.fr ? 'Chargement des outils…' : 'Loading tools…'}
    </p>
  {:then mod}<svelte:component this={mod.default} {...props} bind:layer />
  {:catch}<button on:click={() => (options = load())}
      >{props.atlas.fr ? 'Réessayer' : 'Retry'}</button
    >{/await}
{/if}
