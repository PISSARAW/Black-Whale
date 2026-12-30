<script lang="ts">
  let { locale, retry }: { locale: string; retry: () => void } = $props()
</script>

<div class="flex items-center justify-between gap-3 px-3 py-2 text-xs" role="status">
  {locale === 'fr' ? 'Service momentanément occupé.' : 'The service is temporarily busy.'}
  <button type="button" class="rounded border px-3 py-2" onclick={retry}>
    {locale === 'fr' ? 'Réessayer' : 'Try again'}
  </button>
</div>
