<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { foldSearch } from '@black-whale/archive/search/text'
  import type { Creator, Write } from './types'
  import Icon from './Icon.svelte'
  let {
    creators,
    query,
    write,
    suffix,
    offline,
    short = false,
  }: {
    creators: Creator[]
    query: string
    write: Write
    suffix: string
    offline: boolean
    short?: boolean
  } = $props()
  const fr = $derived($locale === 'fr')
  let rank = $state(false)
  const matches = $derived(
    creators.filter((c) =>
      foldSearch([c.author, c.platform, ...c.topics].join(' ')).includes(foldSearch(query)),
    ),
  )
  const leaders = $derived(matches.filter((c) => c.accuracy !== null))
  const sorted = $derived([...matches].sort((a, b) => b.count - a.count))
  const rows = $derived(short ? sorted.slice(0, 4) : rank ? leaders : sorted)
</script>

{#if !short}
  <div class="ranking">
    <button aria-pressed={!rank} onclick={() => (rank = false)}
      >{fr ? 'Annuaire' : 'Directory'} · {matches.length}</button
    >
    <button aria-pressed={rank} onclick={() => (rank = true)}
      >{fr ? 'Classement' : 'Ranking'}</button
    >
  </div>
  {#if rank}<p>
      {fr
        ? 'Part des prédictions confirmées sur au moins trois théories tranchées. Les votes ne comptent pas.'
        : 'Accuracy across at least three resolved theories. Votes are excluded.'}
    </p>{/if}
{/if}
{#each rows as c (c.id)}
  <section>
    <a href={$link('/theories/creators/' + c.id + suffix)}>
      <b class="avatar">{c.author.slice(0, 2).toUpperCase()}</b>
      <div>
        <strong>{c.author}</strong><small
          >{c.platform} · {c.count}
          {fr ? (c.count > 1 ? 'théories' : 'théorie') : c.count > 1 ? 'theories' : 'theory'}</small
        >
      </div>
    </a>
    {#if rank}<b>{Math.round((c.accuracy ?? 0) * 100)} %</b>{:else}
      <button
        aria-pressed={c.following}
        aria-label={(c.following
          ? fr
            ? 'Ne plus suivre '
            : 'Unfollow '
          : fr
            ? 'Suivre '
            : 'Follow ') + c.author}
        disabled={offline}
        onclick={() => write('creator', { target: c.id, undo: c.following ? '1' : '0' })}
        ><Icon name={c.following ? 'check' : 'plus'} size={14} />{c.following
          ? fr
            ? 'Suivi'
            : 'Following'
          : fr
            ? 'Suivre'
            : 'Follow'}</button
      >
    {/if}
  </section>
{:else}
  <p>
    {rank
      ? fr
        ? 'Aucun profil n’a encore trois résultats.'
        : 'No profiles with three outcomes yet.'
      : fr
        ? 'Aucun créateur trouvé.'
        : 'No creators found.'}
  </p>
{/each}

<style>
  section,
  a,
  .ranking,
  button {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  section {
    justify-content: space-between;
    border-bottom: 1px solid var(--hair);
    padding: 14px 0;
  }
  a,
  div {
    min-width: 0;
  }
  strong,
  small {
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  strong {
    font-size: 14px;
    font-weight: 640;
  }
  small,
  p {
    font-size: 12px;
    color: var(--muted);
    line-height: 1.6;
  }
  button {
    border: 1px solid #28665860;
    border-radius: 20px;
    padding: 6px 11px;
    font-size: 12px;
    font-weight: 600;
    color: var(--teal);
    gap: 4px;
    flex: none;
  }
  button[aria-pressed='true'],
  button:hover {
    background: var(--teal);
    color: white;
  }
  .ranking {
    margin-top: 8px;
    margin-bottom: 10px;
  }
  p {
    padding: 9px 0;
  }
</style>
