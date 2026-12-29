<script lang="ts">
  import { tick, onDestroy } from 'svelte'
  import { activeHatsu, practiceOpen, switchingVoyageHatsu } from './hatsuState'
  import type VoyageDialog from '$lib/components/home/VoyageDialog.svelte'

  let component = $state<typeof VoyageDialog>()
  let dialog = $state<ReturnType<typeof VoyageDialog>>()
  let loading = false

  onDestroy(() => {
    practiceOpen.set(false)
    switchingVoyageHatsu.set(false)
  })

  export async function train() {
    if (loading) return
    loading = true
    try {
      component = (await import('$lib/components/home/VoyageDialog.svelte')).default
      await tick()
      if ($activeHatsu) dialog?.show('hatsu')
    } finally {
      loading = false
    }
  }
</script>

{#if component}
  {@const Dialog = component}
  <Dialog bind:this={dialog} bind:open={$practiceOpen} bind:choosing={$switchingVoyageHatsu} />
{/if}
