<script lang="ts">
  import { link } from '$lib/i18n'

  let { source, parameter }: { source?: string | null; parameter: 'scene' | 'eventId' } = $props()
</script>

{#if source}
  <a data-hatsu-pass href={$link('/earth?' + parameter + '=' + encodeURIComponent(source))}>
    Hunter Earth ↗
  </a>
{/if}

<style>
  a {
    position: relative;
    display: inline-block;
    padding: 0.75rem 0;
    color: var(--accent-gold);
  }
</style>
