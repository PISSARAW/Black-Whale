<script lang="ts">
  import AntokibaCalendar from './AntokibaCalendar.svelte'
  import type { AntokibaSave } from './antokibaSave'
  import type { PlayableContest } from './course'

  let {
    rewards,
    swordOwned,
    onFollow,
    onMasadora,
    onPlay,
  }: Pick<AntokibaSave, 'rewards' | 'swordOwned'> & {
    onFollow: () => void
    onMasadora: () => void
    onPlay: (contest: PlayableContest) => void
  } = $props()
</script>

<span class="island-marker">Antokiba</span>
<h2>Panneau des concours</h2>

<dl class="contest">
  <div>
    <dt>Date du concours</dt>
    <dd><time datetime="09-15">15 septembre</time></dd>
  </div>
  <div>
    <dt>Épreuve du mois</dt>
    <dd>Tournoi de pierre-feuille-ciseaux</dd>
  </div>
  <div>
    <dt>Prix du tournoi</dt>
    <dd>Épée de Vérité</dd>
  </div>
</dl>

<ul class="sources" aria-label="Sources du panneau d’Antokiba">
  <li>
    <a href="https://www.viz.com/shonenjump/hunter-x-hunter-chapter-129/chapter/10310">
      Manga · chapitre 129
    </a>
    <span
      >Le concours a lieu le 15 de chaque mois. En septembre, le tournoi et son prix sont annoncés.</span
    >
  </li>
  <li>
    <a href="https://www.crunchyroll.com/watch/G63VKXMNY/invitation-x-and-x-friend">
      Anime de 2011 · épisode 61
    </a>
    <span
      >Le calendrier mural montre l’épreuve et le prix de septembre. Il inspire la présentation du
      panneau.</span
    >
  </li>
</ul>

<button class="island-primary" onclick={onFollow}>Suivre les indications</button>
{#if swordOwned}
  <button class="island-quiet" onclick={onMasadora}>Partir pour Masadora</button>
{/if}
<AntokibaCalendar {rewards} {swordOwned} {onPlay} />

<style>
  .contest {
    display: grid;
    gap: 0.5rem;
    margin: 0.75rem 0;
    padding: 0.7rem 0.8rem;
    border: 1px solid #aa947c;
    border-radius: 0.45rem;
    background: #30272a;
  }

  .contest > div {
    display: grid;
    grid-template-columns: minmax(7rem, 0.9fr) 1.65fr;
    align-items: baseline;
    gap: 0.5rem;
  }

  dt {
    color: var(--island-muted);
    font-size: 0.82rem;
  }

  dd {
    margin: 0;
    color: var(--island-accent);
    font-weight: 650;
    line-height: 1.25;
  }

  .sources {
    display: grid;
    gap: 0.45rem;
    margin: 0 0 0.65rem;
    padding: 0;
    list-style: none;
    color: var(--island-muted);
    font-size: 0.82rem;
    line-height: 1.35;
  }

  .sources a {
    display: block;
    width: fit-content;
    color: var(--island-accent);
    text-decoration: underline;
    text-underline-offset: 0.14em;
  }
</style>
