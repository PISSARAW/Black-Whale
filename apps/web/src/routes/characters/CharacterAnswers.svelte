<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { page } from '$app/stores'
  import Icon from './Icon.svelte'
  import type { PageData } from './$types'
  let {
    answers,
    profile = false,
    embedded = false,
    prefix: customPrefix,
    limit,
  }: {
    answers: PageData['answers']
    profile?: boolean
    embedded?: boolean
    prefix?: string
    limit?: number | null
  } = $props()
  const prefix = $derived(customPrefix ?? (embedded ? 'preview-' : ''))
  const fr = $derived($locale === 'fr')
  const suffix = $derived(limit == null ? '' : '?chapter=' + limit)
</script>

{#if answers.length}
  <section id={prefix + 'character-answers'} aria-labelledby={prefix + 'questions-heading'}>
    <h2 id={prefix + 'questions-heading'}>
      {fr ? 'Questions sur les personnages' : 'Character questions'}
    </h2>
    <div>
      {#each answers as item, index (item.id)}
        {@const anchor = prefix + 'answer-' + item.id}
        <details
          class="bw-more"
          id={anchor}
          open={$page.url.hash === '#' + anchor ||
            (!profile && index === 0 && !$page.url.hash.startsWith('#answer-'))}
        >
          <summary><Icon name="question" /><span>{item.question}</span><Icon name="down" /></summary
          >
          <div class="bw-inside">
            <p>{item.answer}</p>
            <footer>
              {#each item.chapters as chapter (chapter)}
                <a href={$link('/chapters/' + chapter + suffix)}
                  >{fr ? 'Chapitre' : 'Chapter'} {chapter}</a
                >
              {/each}
              {#if item.ability}<a href={$link('/abilities/' + item.ability + suffix)}
                  >{fr ? 'Pouvoir de Nen' : 'Nen ability'} →</a
                >{/if}
              {#if !profile}<a href={$link('/characters/' + item.person + suffix)}
                  >{fr ? 'Fiche du personnage' : 'Character profile'} →</a
                >{/if}
            </footer>
          </div>
        </details>
      {/each}
    </div>
  </section>
{/if}

<style>
  section {
    margin: 2rem 0;
    scroll-margin-top: 6rem;
  }
  details {
    scroll-margin-top: 6rem;
  }
  details:target {
    border-color: var(--accent-gold);
  }
  h2 {
    font-family: var(--font-display);
    line-height: 1.25;
    font-size: 1.65rem;
    margin-bottom: 1rem;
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
