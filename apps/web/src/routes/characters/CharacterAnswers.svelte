<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { PageData } from './$types'
  let {
    answers,
    profile = false,
    limit,
  }: { answers: PageData['answers']; profile?: boolean; limit?: number | null } = $props()
  const fr = $derived($locale === 'fr')
  const suffix = $derived(limit == null ? '' : '?chapter=' + limit)
</script>

{#if answers.length}
  <section id="character-answers" aria-labelledby="questions-heading">
    <h2 id="questions-heading">{fr ? 'Questions sur les personnages' : 'Character questions'}</h2>
    <div>
      {#each answers as item (item.id)}
        <article id={'answer-' + item.id}>
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
          <footer>
            {#each item.chapters as chapter (chapter)}
              <a href={$link('/chapters/' + chapter)}>{fr ? 'Chapitre' : 'Chapter'} {chapter}</a>
            {/each}
            {#if item.ability}<a href={$link('/abilities/' + item.ability + suffix)}
                >{fr ? 'Pouvoir de Nen' : 'Nen ability'} →</a
              >{/if}
            {#if !profile}<a href={$link('/characters/' + item.person + suffix)}
                >{fr ? 'Fiche du personnage' : 'Character profile'} →</a
              >{/if}
          </footer>
        </article>
      {/each}
    </div>
  </section>
{/if}

<style>
  section {
    margin: 2rem 0;
    scroll-margin-top: 6rem;
  }
  div {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 25rem), 1fr));
    gap: 1rem;
  }
  article {
    border: 1px solid var(--line-subtle);
    border-radius: 0.6rem;
    padding: 1.2rem;
    background: var(--surface-panel);
    scroll-margin-top: 6rem;
  }
  article:target {
    border-color: var(--accent-gold);
  }
  h2,
  h3 {
    font-family: var(--font-display);
    line-height: 1.25;
  }
  h2 {
    font-size: 1.65rem;
    margin-bottom: 1rem;
  }
  h3 {
    font-size: 1.25rem;
  }
  p {
    line-height: 1.65;
    color: var(--text-secondary);
    margin: 0.7rem 0;
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem 1rem;
  }
  a {
    color: var(--accent-gold-bright);
    font-size: 0.9rem;
  }
  a:hover {
    text-decoration: underline;
  }
</style>
