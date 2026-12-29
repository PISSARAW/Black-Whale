<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import type { Game } from '$lib/games/catalog'
  import type { GameId } from '$lib/games/library'
  import Masthead from './Masthead.svelte'
  import GameList from './GameList.svelte'
  import Offline from './Offline.svelte'
  import Cloud from './community/Cloud.svelte'
  import Icon from './Icon.svelte'
  let {
    games,
    favorites,
    recent,
    picks,
    saves,
    toggle,
    clear,
  }: {
    games: Game[]
    favorites: Game[]
    recent: Game[]
    picks: Game[]
    saves: Game[]
    toggle: (id: GameId) => void
    clear: () => void
  } = $props()
  const fr = $derived($locale === 'fr')
  let editing = $state(false)
  const ids = $derived(favorites.map((game) => game.id))
  const next = $derived(
    recent.map((game) => saves.find((save) => save.id === game.id)).find(Boolean) ?? saves[0],
  )
  const starters = $derived(
    games.filter(
      (game) =>
        !recent.some((last) => last.id === game.id) && !saves.some((save) => save.id === game.id),
    ),
  )
  const options = $derived({ favorites: ids, toggle })
</script>

<Masthead art="library" title={fr ? 'Ma bibliothèque' : 'My library'}>
  {#if next}
    <p>{fr ? 'Partie en cours' : 'Continue playing'} · {next.title}</p>
    <a
      class="action primary"
      href={$link(next.href)}
      aria-label={(fr ? 'Reprendre' : 'Resume') + ' · ' + next.title}
      ><Icon name="play" filled size={16} />{fr ? 'Reprendre' : 'Resume'}</a
    >
  {:else}
    <p>
      {favorites.length || recent.length
        ? fr
          ? 'Tes favoris et tes dernières parties sur cet appareil.'
          : 'Your favorites and recent games on this device.'
        : fr
          ? 'Clique sur le cœur d’une jaquette pour ajouter le jeu à tes favoris.'
          : 'Use the heart on a game to keep it close at hand.'}
    </p>
    <a class="action primary" href={$link('/tour/modes')}
      ><Icon name="gamepad" size={20} />{fr ? 'Découvrir les jeux' : 'Browse games'}</a
    >
  {/if}
</Masthead>
<div class="deck">
  {#if saves.length > 1}
    <section>
      <div class="section-head">
        <h2>
          {fr ? 'Autres parties en cours' : 'Other saved games'}<span class="count"
            >{saves.length - 1}</span
          >
        </h2>
        <a class="text-action" href={$link('/tour/modes')}
          >{fr ? 'Tous les jeux' : 'All games'} <Icon name="arrow" size={15} /></a
        >
      </div>
      <GameList games={saves.filter((game) => game.id !== next?.id)} {...options} resume />
    </section>
  {/if}
  {#if favorites.length || editing}
    <section>
      <div class="section-head">
        <h2>{fr ? 'Mes favoris' : 'Favorites'}<span class="count">{favorites.length}</span></h2>
        <button
          type="button"
          class="text-action"
          aria-pressed={editing}
          onclick={() => (editing = !editing)}
        >
          {editing ? (fr ? 'Terminé' : 'Done') : fr ? 'Modifier' : 'Edit'}
        </button>
      </div>
      <GameList games={editing ? games : favorites} {...options} />
    </section>
  {/if}
  {#if recent.length}
    <section aria-labelledby="recent-heading">
      <div class="section-head">
        <h2 id="recent-heading">{fr ? 'Jeux récents' : 'Recently opened'}</h2>
        <button class="text-action" type="button" onclick={clear}
          >{fr ? 'Effacer l’historique' : 'Clear history'}</button
        >
      </div>
      <GameList games={recent} {...options} />
    </section>
  {/if}
  {#if !editing && !favorites.length && starters.length}
    <section>
      <div class="section-head"><h2>{fr ? 'Ajouter à mes favoris' : 'Add to favorites'}</h2></div>
      <GameList games={starters} {...options} />
    </section>
  {:else if !editing && picks.length}
    <section>
      <div class="section-head">
        <h2>{fr ? 'Selon tes jeux préférés' : 'Based on your games'}</h2>
      </div>
      <GameList games={picks} {...options} />
    </section>
  {/if}
  <Cloud />
  <Offline />
  <p class="note">
    {fr
      ? 'Les favoris, les parties et l’historique sont conservés dans ce navigateur.'
      : 'Favorites, saves and recent games are stored in this browser.'}
  </p>
</div>

<style>
  @media (min-width: 761px) {
    section:has(:global(.scroll-buttons)) .section-head {
      padding-right: 6rem;
    }
  }
  .deck > section + section {
    margin-top: 2rem;
  }
  .deck > p {
    font-size: 0.84rem;
    margin-top: 0.75rem;
  }
</style>
