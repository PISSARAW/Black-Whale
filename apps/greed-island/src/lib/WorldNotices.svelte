<script lang="ts">
  import FieldNotice from './cards/effects/FieldNotice.svelte'

  let {
    message,
    warning,
    site = $bindable(),
    onClear,
  }: {
    message: string
    warning: string
    site?: string
    onClear: () => void
  } = $props()

  let visible = $state(false)

  $effect(() => {
    visible = Boolean(message || warning)
    const timeout = window.setTimeout(() => (visible = false), 6500)
    return () => window.clearTimeout(timeout)
  })
</script>

{#if visible || site}
  <div class="world-notices">
    <FieldNotice message={visible ? message : ''} bind:site {onClear} />
    {#if visible && warning}<p class="notice" role="status">{warning}</p>{/if}
    {#if visible}<button aria-label="Fermer la notification" onclick={() => (visible = false)}
        >×</button
      >{/if}
  </div>
{/if}
