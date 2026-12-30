<script lang="ts">
  import { locale } from '$lib/i18n'
  let { number, count }: { number: number; count: number } = $props()
</script>

<span class="cp-meta">
  {$locale === 'fr' ? 'Chapitre' : 'Chapter'}
  {number}
  <small>{count} {$locale === 'fr' ? 'scène' : 'scene'}{count === 1 ? '' : 's'}</small>
</span>
