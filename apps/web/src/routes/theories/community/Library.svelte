<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { favorites } from '../favorites'
  import Favorite from '../Favorite.svelte'
  import { profilePath } from '../gallery/catalog'
  import Emblem from '../gallery/Emblem.svelte'
  import type { PageData } from './$types'
  let { data, saved }: { data: PageData; saved: boolean } = $props()
  const fr = $derived($locale === 'fr')
  const followed = $derived(data.creators.filter((c) => c.following))
  const items = $derived(
    saved
      ? data.shelf.filter((s) => $favorites.includes(s.id)).sort((a, b) => b.changed - a.changed)
      : data.feed.map((i) => ({ ...i, author: i.source.author, published: i.source.published })),
  )
</script>

<section id={saved ? 'favorites' : 'feed'}>
  <h2>
    {saved ? (fr ? 'Mes favoris' : 'Saved theories') : fr ? 'Mon fil' : 'My feed'} · {items.length}
  </h2>
  <p>
    {saved
      ? fr
        ? 'Théories enregistrées sur ce navigateur, par dernière évolution.'
        : 'Theories saved in this browser, ordered by latest change.'
      : fr
        ? 'Les évolutions des créateurs et théories que tu suis sur ce navigateur.'
        : 'Updates from creators and theories you follow in this browser.'}
  </p>
  {#if !saved && data.offline}<p role="alert">
      {fr ? 'Abonnements momentanément indisponibles.' : 'Following is temporarily unavailable.'}
    </p>{/if}
  {#if !saved && followed.length}
    <div class="subscriptions">
      {#each followed as c (c.slug)}<a href={$link(profilePath(c.slug, data.suffix))}
          ><Emblem slug={c.slug} author={c.author} /><small>{c.author}</small></a
        >{/each}
    </div>
  {/if}
  {#each items as item (item.id)}
    <article class="collection">
      <small
        >{item.published} · Ch. {item.changed}{#if 'delta' in item && typeof item.delta === 'number' && item.delta}
          · {item.delta > 0 ? '+' : ''}{item.delta} points{/if}</small
      >
      <h3><a href={$link(item.path + data.suffix)}>{item.title[$locale]}</a></h3>
      <div class="links">
        <a href={$link(profilePath(item.slug, data.suffix) + '#' + item.id)}
          ><bdi>{item.author}</bdi> →</a
        >
        <Favorite id={item.id} title={item.title[$locale]} />
      </div>
    </article>
  {:else}
    <a class="command" href="#directory">{fr ? 'Découvrir les créateurs' : 'Discover creators'} →</a
    >
  {/each}
</section>

<style>
  .subscriptions {
    display: flex;
    gap: 10px;
    overflow: auto;
    padding: 12px 0;
  }
  .subscriptions a {
    display: grid;
    justify-items: center;
    flex: 0 0 78px;
    text-decoration: none;
    gap: 5px;
  }
  .subscriptions small {
    max-width: 78px;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
  }
  .links {
    justify-content: space-between;
  }
</style>
