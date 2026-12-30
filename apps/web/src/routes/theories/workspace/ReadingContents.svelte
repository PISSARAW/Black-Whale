<script lang="ts">
  import { theoryLabel } from './labels'
  import { locale } from '$lib/i18n'
  import type { PageData } from '../../mysteries/[slug]/$types'
  import type { FullTheory } from './notebook'
  import Icon from './Icon.svelte'

  let {
    reading,
    jumpToSection,
    fullTheory,
  }: {
    fullTheory?: FullTheory
    reading: NonNullable<PageData['reading']>
    jumpToSection: (id: string) => void
  } = $props()
  const fr = $derived($locale === 'fr')
  const row = $derived(reading.entry.current)
  const title = $derived(fr ? 'Sommaire' : $theoryLabel('Contents'))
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
    {#if fullTheory}
      <option value="assessment">{fr ? 'Évaluation' : 'Assessment'}</option>
    {/if}
    {#if row.sourceArguments?.length || row.redditReview}
      <option value="reader-arguments">{fr ? 'Le raisonnement' : 'The reasoning'}</option>
      {#if row.redditReview}<option value="reddit-passages"
          >{fr ? 'Lecture du billet Reddit' : 'Reddit post review'}</option
        >{/if}
      {#if row.sourceArguments?.some((p) => p.passage.kind === 'text') && !row.redditReview}
        <option value="written-passages"
          >{fr ? 'Arguments de la publication' : 'Arguments in the publication'}</option
        >
      {/if}
      {#if row.sourceArguments?.some((p) => 'startSeconds' in p.passage) || row.redditReview?.supplement?.length}
        <option value="video-passages"
          >{fr ? 'Raisonnement de la vidéo' : 'Reasoning in the video'}</option
        >
      {/if}
    {/if}
    {#if reading.editorialReview}
      <option value="editorial-review">{fr ? 'Analyse éditoriale' : 'Editorial review'}</option>
    {/if}
    {#if reading.atomicHypotheses.length}
      <option value="independent-checks">{fr ? 'Hypothèses' : $theoryLabel('Hypotheses')}</option>
      <optgroup label={fr ? 'Hypothèses' : $theoryLabel('Hypotheses')}>
        {#each reading.atomicHypotheses as point, index (point.id)}
          <option value={point.id}>{index + 1}. {point.claim[$locale]}</option>
        {/each}
      </optgroup>
    {/if}
    <option value={fullTheory ? 'evidence' : 'reader-evidence'}
      >{fr ? 'Les indices du manga' : 'Manga evidence'}</option
    >
    {#if fullTheory}
      <option value="whatif">{fr ? 'Et si…' : 'What if…'}</option>
      <option value="investigate">{fr ? 'Enquêter' : 'Investigate'}</option>
    {/if}
    <option value={fullTheory ? 'sources' : 'reader-sources'}
      >{fr ? 'Sources et références' : 'Sources and references'}</option
    >
    {#if fullTheory}
      <option value="history">{fr ? 'Historique et versions' : 'History and versions'}</option>
      <option value="questions">FAQ</option>
      <option value="share">{fr ? 'Partager' : 'Share'}</option>
      {#if fullTheory.discussion}<option value="discussion-x"
          >{fr ? 'Discussion sur X' : 'Discussion on X'}</option
        >{/if}
    {/if}
  </select>
</label>
