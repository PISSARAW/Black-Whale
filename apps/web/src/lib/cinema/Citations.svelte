<script lang="ts">
  import CitableAnswers from '$lib/components/CitableAnswers.svelte'
  import { locale } from '$lib/i18n'
  import type { citationSheet } from './citations'
  let { sheet }: { sheet: ReturnType<typeof citationSheet> } = $props()
</script>

<section class="cinema-extra">
  <a class="cinema-text-link" href={sheet.page + '/source.md'}
    >{$locale === 'fr' ? 'Fiche Markdown à citer' : 'Citable Markdown sheet'} ↗</a
  >
  <CitableAnswers answers={sheet.answers.slice(1)} />
</section>
