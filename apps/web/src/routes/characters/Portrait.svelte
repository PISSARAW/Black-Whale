<script lang="ts">
  import { passengerPhoto } from '$lib/photos'
  import { locale } from '$lib/i18n'
  let { id, name, primary = false }: { id: string; name: string; primary?: boolean } = $props()
  const photo = $derived(passengerPhoto(id))
</script>

{#if photo}
  <img
    class="bw-avatar"
    src={photo}
    alt={primary ? ($locale === 'fr' ? 'Portrait de ' : 'Portrait of ') + name : ''}
    width="90"
    height="90"
    loading={primary ? 'eager' : 'lazy'}
    decoding="async"
  />
{:else}
  <span class="bw-avatar initial" aria-hidden="true"
    >{name
      .split(' ')
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')}</span
  >
{/if}
