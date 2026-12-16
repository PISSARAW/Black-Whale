<script lang="ts">
  import { locale } from '$lib/i18n'
  let {
    rushAvailable,
    rushTime,
    rush,
    spatialEvade,
  }: { rushAvailable: boolean; rushTime: number; rush: () => void; spatialEvade: () => void } =
    $props()
</script>

<div class="arena-footwork">
  <button
    type="button"
    data-arena-action="rush"
    disabled={!rushAvailable || rushTime > 0}
    onclick={rush}
  >
    <kbd>F</kbd><span>{$locale === 'fr' ? 'Ruée' : 'Rush'}</span>
  </button>
  <button type="button" data-arena-action="evade" onclick={spatialEvade}>
    <kbd>R</kbd><span>{$locale === 'fr' ? 'Esquive' : 'Evade'}</span>
  </button>
</div>
