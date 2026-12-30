<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { byWork, profilePath } from '../gallery/catalog'
  import Emblem from '../gallery/Emblem.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const leaders = $derived(data.creators.filter((c) => c.rankScore !== null))
  const podium = $derived((leaders.length ? leaders : [...data.creators].sort(byWork)).slice(0, 3))
  const works = $derived(data.shelf.filter((s) => s.verdict === 'confirmed'))
</script>

<div id="ranking">
  <h2>
    {leaders.length
      ? fr
        ? 'Meilleures prédictions'
        : 'Prediction leaders'
      : fr
        ? 'Les plus publiés'
        : 'Most published'}
  </h2>
  <div class="podium">
    {#each podium as c, i (c.slug)}
      <a href={$link(profilePath(c.slug, data.suffix))}>
        <Emblem author={c.author} slug={c.slug} /><bdi>{c.author}</bdi>
        <small
          >{c.rankScore !== null
            ? Math.round(c.rankScore * 100) + ' %'
            : c.publications + ' publication' + (c.publications === 1 ? '' : 's')}</small
        >
        <span>{i + 1}</span></a
      >
    {/each}
  </div>
  <h2>{fr ? 'Classement des prédictions' : 'Prediction leaderboard'}</h2>
  <p>
    {fr
      ? 'Part des prédictions confirmées sur au moins trois résultats par créateur. Les votes sont exclus.'
      : 'Share of confirmed predictions across at least three outcomes per creator. Votes are excluded.'}
  </p>
  {#each leaders as c (c.slug)}
    <div class="row collection">
      <div>
        <a href={$link(profilePath(c.slug, data.suffix))}>{c.author}</a>
        <small>{c.confirmed} / {c.confirmed + c.refuted}</small>
      </div>
      <strong>{Math.round(c.rankScore! * 100)} %</strong>
    </div>
  {:else}<p class="notice">
      {fr
        ? 'Aucun profil ne remplit encore ce critère à ce chapitre.'
        : 'No profiles qualify at this chapter yet.'}
    </p>{/each}
  <h2>{fr ? 'Prédictions confirmées' : 'Confirmed predictions'} · {works.length}</h2>
  {#each works as item (item.id)}
    <div class="collection">
      <small>{item.author} · Ch. {item.changed}</small>
      <h3><a href={$link(item.path + data.suffix)}>{item.title[$locale]}</a></h3>
    </div>
  {:else}<small
      >{fr ? 'Aucune confirmation à ce chapitre.' : 'No confirmations yet at this chapter.'}</small
    >{/each}
</div>

<style>
  .podium {
    display: flex;
    align-items: end;
    justify-content: center;
    gap: 6px;
    border-bottom: 1px solid var(--edge);
    margin: 22px 0;
  }
  .podium a {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 4px;
    flex: 1;
    min-width: 0;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
  }
  .podium bdi {
    max-width: 100%;
  }
  .podium small {
    font-size: 10px;
  }
  .podium span {
    display: block;
    width: 100%;
    border-radius: 8px 8px 0 0;
    padding-top: 5px;
    font: 23px var(--font-display);
    background: #e8c9b5;
    color: #674027;
    height: 36px;
  }
  .podium a:first-child {
    order: 1;
  }
  .podium a:nth-child(3) {
    order: 2;
  }
  .podium a:first-child span {
    height: 74px;
    background: #edd39c;
  }
  .podium a:nth-child(2) span {
    height: 55px;
    background: #dadde2;
    color: var(--ink);
  }
</style>
