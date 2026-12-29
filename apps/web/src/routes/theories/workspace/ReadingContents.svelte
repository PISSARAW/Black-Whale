<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { PageData } from '../../mysteries/[slug]/$types'
  import Icon from './Icon.svelte'

  let {
    reading,
    jumpToSection,
  }: { reading: NonNullable<PageData['reading']>; jumpToSection: (id: string) => void } = $props()
  const fr = $derived($locale === 'fr')
  const row = $derived(reading.entry.current)
  const title = $derived(fr ? 'Sommaire' : 'Contents')
  function jump(menu: HTMLSelectElement) {
    jumpToSection(menu.value)
    menu.value = ''
  }
</script>

<label class="reader-contents">
  <Icon name="list" size={16} />{title}<Icon name="down" size={14} />
  <select aria-label={title} onchange={(e) => jump(e.currentTarget)}>
    <option value="" disabled selected>{title}</option>
    <option value="reader-start">{fr ? 'Début de la théorie' : 'Start of theory'}</option>
    {#if row.sourceArguments?.length || row.redditReview}
      <option value="reader-arguments">{fr ? 'Le raisonnement' : 'The reasoning'}</option>
    {/if}
    {#if reading.editorialReview}
      <option value="editorial-review">{fr ? 'Analyse éditoriale' : 'Editorial review'}</option>
    {/if}
    {#if reading.atomicHypotheses.length}
      <optgroup label={fr ? 'Hypothèses' : 'Hypotheses'}>
        {#each reading.atomicHypotheses as point, index (point.id)}
          <option value={point.id}>{index + 1}. {point.claim[$locale]}</option>
        {/each}
      </optgroup>
    {/if}
    <option value="reader-evidence">{fr ? 'Les indices du manga' : 'Manga evidence'}</option>
    <option value="reader-sources">{fr ? 'Sources et références' : 'Sources and references'}</option
    >
  </select>
</label>
