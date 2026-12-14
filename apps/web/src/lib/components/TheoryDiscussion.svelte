<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { discussionFor } from '$lib/server/theories/xDiscussion'

  let { posts }: { posts: ReturnType<typeof discussionFor> } = $props()
  const fr = $derived($locale === 'fr')
  const date = $derived(new Intl.DateTimeFormat($locale, { dateStyle: 'long', timeZone: 'UTC' }))
</script>

{#if posts.length}
  <section id="discussion-x" aria-labelledby="discussion-heading">
    <h2 id="discussion-heading">{fr ? 'Discussion sur X' : 'Discussion on X'}</h2>
    <p>
      {fr
        ? 'Résumés des avis de lecteurs. Les liens externes peuvent contenir des spoilers.'
        : 'Summaries of reader opinions. External links may contain spoilers.'}
    </p>
    <ol>
      {#each posts as post, index (post.url)}
        <li>
          <div>
            <a href={post.url} rel="noreferrer external">
              <bdi>{post.handle}</bdi> · {index === 0
                ? fr
                  ? 'Publication'
                  : 'Original post'
                : fr
                  ? 'Réponse'
                  : 'Reply'} ↗
            </a>
            <time datetime={post.published}>{date.format(new Date(post.published))}</time>
          </div>
          <p>{post.summary[$locale]}</p>
        </li>
      {/each}
    </ol>
  </section>
{/if}

<style>
  section {
    margin-block: 2rem;
    scroll-margin-top: calc(var(--header-height) + 1rem);
  }
  ol {
    padding: 0;
    list-style: none;
  }
  li {
    border-left: 2px solid var(--line-default);
    padding: 0.6rem 1rem;
  }
  li:first-child {
    border-left-color: var(--accent-gold);
  }
  div {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.25rem 1rem;
  }
  a {
    color: var(--accent-gold-bright);
    text-underline-offset: 0.25em;
  }
  time,
  section > p {
    color: var(--text-secondary);
    font-size: 0.875rem;
  }
  li p {
    margin: 0.3rem 0;
  }
</style>
