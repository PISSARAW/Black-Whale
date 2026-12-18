<script lang="ts">
  import { clearRecent } from '$lib/search/recent'
  import { choicePrompt } from '$lib/search/choice'
  import { t, locale } from '$lib/i18n'
  import { resultMeta } from '$lib/search/resultMeta'
  import type { SearchResponse, SearchResult } from '$lib/search/types'
  import { searchResultId, searchResultsId } from '$lib/search/resultFocus'

  let {
    response,
    pending,
    error,
    cursor,
    onSearch,
    onPick,
  }: {
    response: SearchResponse | null
    pending: boolean
    error: boolean
    cursor: number
    onSearch: () => void
    onPick: (item: SearchResult) => void
  } = $props()
</script>

<section class="site-search" aria-label={$t.palette.site.title} aria-busy={pending}>
  <button class="submit" type="button" onclick={onSearch} disabled={pending}>
    {pending ? $t.palette.site.pending : $t.palette.site.submit}
  </button>
  <p class="policy">{$t.palette.site.policy}</p>
  <div aria-live="polite" role="status">
    {#if error}<p>{$t.palette.site.error}</p>{/if}
    {#if response}
      <p>{response.total ? $t.palette.site.count(response.total) : $t.palette.site.empty}</p>
      {#if response.mode === 'ai'}<p>{$t.palette.site.interpreted}</p>{/if}
      {#if response.mode === 'fallback'}<p>{$t.palette.site.fallback}</p>{/if}
    {/if}
  </div>
  {#if response?.results.length}
    {#if response.historyUsed}
      <p class="policy">
        {$locale === 'fr' ? 'Historique récent utilisé.' : 'Recent history used.'}
        <button type="button" class="forget" onclick={clearRecent}
          >{$locale === 'fr' ? 'Effacer l’historique' : 'Clear history'}</button
        >
      </p>
    {/if}
    {#if response.ambiguousCount}<p>
        {choicePrompt(response.results.slice(0, response.ambiguousCount), $locale)}
      </p>{/if}
    <ol id={searchResultsId} role="listbox" aria-label={$t.palette.site.title}>
      {#each response.results as result, index (result.id)}
        <li role="presentation">
          <button
            type="button"
            role="option"
            id={searchResultId(index)}
            aria-selected={index === cursor}
            tabindex="-1"
            class:choice={index < (response.ambiguousCount ?? 0)}
            class:current={index === cursor}
            onclick={() => onPick(result)}
          >
            <span class="label">{result.title}</span>
            <span class="meta">{resultMeta(result, $locale)}</span>
            {#if result.excerpt && index >= (response.ambiguousCount ?? 0)}<span class="excerpt"
                >{result.excerpt}</span
              >{/if}
          </button>
        </li>
      {/each}
    </ol>
  {/if}
</section>

<style>
  .site-search button.forget {
    display: inline;
    width: auto;
    padding: 0;
    color: var(--accent-gold-bright);
    font: inherit;
    text-decoration: underline;
  }
  .site-search {
    padding: 0.7rem;
    border-bottom: 1px solid var(--line-default);
  }
  .submit {
    width: 100%;
    padding: 0.65rem;
    border: 1px solid var(--line-strong);
    border-radius: 0.4rem;
    color: var(--accent-gold);
    background: transparent;
    cursor: pointer;
  }
  .submit:disabled {
    opacity: 0.55;
    cursor: wait;
  }
  p {
    margin: 0.4rem 0;
    color: var(--text-secondary);
    font-size: 0.8rem;
  }
  .policy {
    color: var(--text-faint);
    font-size: 0.7rem;
  }
  ol {
    list-style: none;
    padding: 0;
    margin: 0.5rem 0 0;
  }
  li > button {
    display: grid;
    width: 100%;
    gap: 0.3rem;
    padding: 0.75rem;
    text-align: left;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 0.4rem;
    color: var(--text-primary);
    cursor: pointer;
  }
  li > button.choice {
    border-left: 2px solid var(--accent-gold);
    background: rgba(200, 169, 86, 0.06);
    margin-bottom: 2px;
  }
  li > button:hover,
  li > button.current {
    border-color: var(--line-strong);
    background: rgba(200, 169, 86, 0.08);
  }
  .label {
    font-weight: 600;
  }
  .meta {
    color: var(--accent-gold);
    font-size: 0.7rem;
  }
  .excerpt {
    color: var(--text-secondary);
    font-size: 0.8rem;
    line-height: 1.4;
  }
</style>
