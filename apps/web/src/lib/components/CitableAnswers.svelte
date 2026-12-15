<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { CitableAnswer } from '$lib/seo/theoryAnswers'
  let { answers }: { answers: CitableAnswer[] } = $props()
</script>

<div class="answers">
  {#each answers as row (row.id)}
    <section id={row.id}>
      <h2>{row.question}</h2>
      <p>{row.answer}</p>
      <a href={row.url}>{$locale === 'fr' ? 'Lien vers cette réponse' : 'Link to this answer'}</a>
      {#if row.id !== 'qa-archive'}
        {#each row.citations as citation, i (citation)}
          · <a href={citation} rel="noreferrer"
            >Source{row.citations.length > 1 ? ' ' + (i + 1) : ''} ↗</a
          >
        {/each}
      {/if}
    </section>
  {/each}
</div>

<style>
  .answers {
    margin: 1.25rem 0;
    border-inline-start: 2px solid var(--accent-gold-bright);
    padding-inline-start: 1rem;
  }
  section {
    scroll-margin-top: 6rem;
    overflow-wrap: anywhere;
  }
  section + section {
    margin-top: 1.2rem;
  }
  section:target {
    outline: 1px solid var(--accent-gold-bright);
    outline-offset: 0.45rem;
  }
  .answers h2 {
    color: var(--text-primary);
    font-size: 1.1rem;
    line-height: 1.35;
    margin: 0;
  }
  .answers p {
    margin: 0.35rem 0;
    color: var(--text-secondary);
  }
  a {
    font-size: 0.875rem;
    color: var(--accent-gold-bright);
    text-underline-offset: 0.2em;
  }
</style>
