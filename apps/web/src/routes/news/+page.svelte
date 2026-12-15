<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  export let data: PageData
  $: fr = $locale === 'fr'
  $: date = new Intl.DateTimeFormat(fr ? 'fr-FR' : 'en-GB', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Europe/Paris',
  })
</script>

<svelte:head><title>Hunter News — Explore Black Whale</title></svelte:head>
<main class="news">
  <small>HUNTER × HUNTER &nbsp; / &nbsp; {fr ? 'VEILLE ÉDITORIALE' : 'EDITORIAL WATCH'}</small>
  <h1>Hunter News</h1>
  <p>
    {fr
      ? 'Les nouvelles du manga vérifiées par Explore Black Whale, site de fans indépendant. Une photo du manuscrit ne confirme aucune date de reprise.'
      : 'Manga updates reviewed by Explore Black Whale, an independent fan site. A manuscript photo does not confirm a return date.'}
  </p>
  <nav>
    <a class="action" href={$link('/alerts?scope=news')}
      >{fr ? 'Créer une alerte' : 'Create an alert'}</a
    >
    <a rel="noreferrer" href="https://x.com/Un4v5s8bgsVk9Xp"
      >{fr ? 'Voir Togashi sur X' : 'View Togashi on X'} ↗</a
    >
  </nav>
  <aside>
    {fr
      ? 'Les notifications sont facultatives et fonctionnent quand le site est ouvert dans un onglet visible.'
      : 'Notifications are optional and work while the site is open in a visible tab.'}
  </aside>
  {#each data.items as item (item.id)}
    <article id={'n-' + item.id}>
      <small>{fr ? 'VALIDÉ LE' : 'REVIEWED'} {date.format(new Date(item.date!))} · Paris</small>
      <h2>{item.title}</h2>
      <a href={item.source} rel="noreferrer">Yoshihiro Togashi · X ↗</a>
      <p>
        {fr
          ? 'La publication externe peut contenir des spoilers.'
          : 'The external post may contain spoilers.'}
      </p>
    </article>
  {:else}
    <article>
      <h2>
        {data.active
          ? fr
            ? 'Aucune brève récente'
            : 'No recent updates'
          : fr
            ? 'Veille inactive ou indisponible'
            : 'Monitoring inactive or unavailable'}
      </h2>
      <p>
        {fr
          ? 'Consulte le compte de l’auteur pour les dernières publications.'
          : 'Check the author’s account for the latest posts.'}
      </p>
    </article>
  {/each}
  <details>
    <summary>{fr ? 'Sources, confidentialité et retrait' : 'Sources, privacy and removal'}</summary>
    <p>
      {fr
        ? 'Quand la veille est active, l’équipe vérifie chaque heure les publications publiques du compte de Yoshihiro Togashi via l’API de X. Seules les brèves professionnelles validées manuellement apparaissent ici. Aucun dessin, texte du post ou commentaire n’est archivé.'
        : 'When enabled, we check Yoshihiro Togashi’s public posts hourly through the X API. Only manually reviewed professional updates appear here. No artwork, post text or comments are archived.'}
    </p>
    <p>
      {fr
        ? 'Les références en attente expirent après 24 h. Les brèves sont visibles sept jours au maximum à compter de la publication source. Les préférences d’alerte restent dans ton navigateur.'
        : 'Pending references expire after 24 hours. Updates are visible for at most seven days from the original post. Alert preferences stay in your browser.'}
    </p>
    {#if data.notice}<p>
        <a href={data.notice} rel="noreferrer"
          >{fr
            ? 'Responsable du traitement, base légale et droits'
            : 'Data controller, lawful basis and rights'}</a
        >
      </p>{/if}
    {#if data.contact}<a href={'mailto:' + data.contact}
        >{fr ? 'Rectification, opposition ou retrait' : 'Correction, objection or removal'} · {data.contact}</a
      >{/if}
  </details>
</main>

<style>
  .news {
    max-width: 780px;
    padding: clamp(28px, 6vw, 80px) 20px;
    margin: auto;
    line-height: 1.6;
    color: #edf6f1;
    overflow-wrap: anywhere;
  }
  h1,
  h2 {
    font-family: Georgia, serif;
    color: #ffebbe;
    line-height: 1.15;
  }
  h1 {
    font-size: clamp(3rem, 8vw, 5rem);
    margin: 0.35em 0;
  }
  h2 {
    font-size: 1.65rem;
    margin: 10px 0;
  }
  small {
    color: #ebc785;
    letter-spacing: 0.12em;
  }
  nav {
    display: flex;
    align-items: center;
    gap: 22px;
    flex-wrap: wrap;
    margin: 26px 0 12px;
  }
  a {
    color: #95e2d3;
  }
  .action {
    background: #a6ebdf;
    color: #102729;
    text-decoration: none;
    padding: 12px 18px;
    font-weight: bold;
    border-radius: 8px;
  }
  aside,
  details {
    font-size: 0.94rem;
    color: #c5d3d5;
  }
  article {
    border: 1px solid #335451;
    background: #0e2026;
    border-radius: 12px;
    padding: 24px;
    margin: 28px 0;
    scroll-margin-top: 100px;
  }
  article:target {
    border-color: #f6cb82;
  }
  summary {
    cursor: pointer;
  }
</style>
