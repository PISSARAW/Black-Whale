<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { page } from '$app/stores'
  import { club } from '$lib/games/client.svelte'
  import { read } from '$lib/games/api'
  import { achievementsVisible, badges, badgeFor, type BadgeBook } from '$lib/games/badges'
  import type { Game } from '$lib/games/catalog'
  import type { Dashboard } from '$lib/games/platform'
  import GameIcon from '../GameIcon.svelte'
  let { games, data }: { games: Game[]; data: Dashboard } = $props()
  const fr = $derived($locale === 'fr')
  const model = club()
  let code = $state('')
  let chosen = $state('')
  let own = $state<BadgeBook>()
  let failed = $state(false)
  let count = $state(15)
  const contacts = $derived(data.friends.filter((c) => c.state === 'friend' && c.sharing))
  const peer = $derived(contacts.find((c) => c.code === code))
  const accessible = $derived(
    games.filter((g) => achievementsVisible(g.id, $page.data.spoilerFilter?.limit ?? null)),
  )
  const titles = $derived(new Map(accessible.map((game) => [game.id, game])))
  const feed = $derived(
    data.circle.filter((row) => titles.has(row.game) && (!chosen || row.game === chosen)),
  )
  const mine = $derived(new Set(own?.awards.map((row) => row.badge)))
  const theirs = $derived(
    new Set(feed.filter((row) => row.code === peer?.code).map((row) => row.badge)),
  )
  const list = $derived(
    badges.filter((item) => titles.has(item.game) && (!chosen || chosen === item.game)),
  )
  $effect(() => {
    const id = model.user?.id
    if (!id) return
    let stale = false
    void read<BadgeBook>('book', { id })
      .then((book) => {
        if (!stale) own = book
      })
      .catch(() => {
        if (!stale) failed = true
      })
    return () => {
      stale = true
    }
  })
</script>

<div class="line">
  <h2>{fr ? 'Activité des amis' : 'Friend activity'}</h2>
  <select aria-label={fr ? 'Comparer avec' : 'Compare with'} bind:value={code}>
    <option value="">{fr ? 'Tous mes amis' : 'All friends'}</option>
    {#each contacts as friend (friend.code)}<option value={friend.code}>{friend.alias}</option
      >{/each}
  </select>
  <select aria-label={fr ? 'Jeu' : 'Game'} bind:value={chosen}>
    <option value="">{fr ? 'Tous les jeux' : 'All games'}</option>
    {#each accessible as game (game.id)}<option value={game.id}>{game.title}</option>{/each}
  </select>
</div>
{#if peer}
  {#if failed}<p role="status">{fr ? 'Comparaison indisponible.' : 'Comparison unavailable.'}</p>
  {:else if own}
    <div class="comparison">
      <b>{fr ? 'Succès du compte' : 'Account achievements'}</b>
      <b>{fr ? 'Moi' : 'Me'} · {list.filter((b) => mine.has(b.key)).length}</b><b
        >{peer.alias} · {theirs.size}</b
      >
      {#each list as item (item.key)}
        <span><small>{titles.get(item.game)?.title}</small><br />{item[$locale]}</span>
        {#each [mine, theirs] as set (set)}<strong class:earned={set.has(item.key)}
            >{set.has(item.key) ? '✓' : '—'}</strong
          >{/each}
      {/each}
    </div>
  {/if}
{:else}
  <p class="note">
    {fr
      ? 'Choisis un ami pour comparer vos succès. Chacun peut activer le partage dans son profil.'
      : 'Select a friend to compare achievements. Sharing is optional in your profile.'}
  </p>
  {#each feed.slice(0, count) as item (item.code + item.badge)}
    {@const friend = contacts.find((f) => f.code === item.code)}
    {@const game = titles.get(item.game)}
    {#if friend && game}
      <div class="record wrap">
        <GameIcon id={friend.avatar ?? 'free'} size={42} />
        <div class="grow">
          <button class="text-action" onclick={() => (code = item.code)}>{friend.alias}</button> · {game.title}
          <p><a href={$link(game.href)}>{badgeFor(item.badge)?.[$locale]}</a></p>
        </div>
        <small
          >{new Date(item.earned).toLocaleString($locale, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}</small
        >
      </div>
    {/if}
  {:else}<p class="empty">
      {fr ? 'Aucun succès partagé pour le moment.' : 'No shared achievements yet.'}
    </p>{/each}
  {#if feed.length > count}<button class="text-action" onclick={() => (count += 15)}
      >{fr ? 'Voir plus' : 'Show more'}</button
    >{/if}
{/if}

<style>
  select {
    max-width: 100%;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--stroke);
    background: #15232f;
    border-radius: 4px;
    color: #eff3f9;
  }
  .comparison {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    margin-top: 1rem;
  }
  .comparison > * {
    padding: 0.75rem 0.4rem;
    border-bottom: 1px solid var(--stroke);
    overflow-wrap: anywhere;
    align-content: center;
  }
  b:not(:first-child),
  strong {
    text-align: center;
  }
  strong {
    color: var(--muted);
  }
  .earned {
    color: var(--accent);
  }
</style>
