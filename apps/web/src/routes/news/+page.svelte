<script lang="ts">
  import MangaIcon from '$lib/components/icons/MangaIcon.svelte'
  import { locale, link } from '$lib/i18n'
  $: fr = $locale === 'fr'
  $: status = fr ? 'Bientôt disponible' : 'Coming soon'
</script>

<svelte:head>
  <title>Hunter News · {status} — Explore Black Whale</title>
  <meta name="robots" content="noindex,follow" />
</svelte:head>
<main class="news">
  <div class="status"><MangaIcon name="scroll" size="1.5rem" />{status}</div>
  <h1>Hunter News</h1>
  <p>
    {fr
      ? 'Tu retrouveras ici les nouvelles du manga Hunter × Hunter, des avancées du manuscrit partagées par Yoshihiro Togashi aux annonces de publication.'
      : 'Follow Hunter × Hunter manga news here, from Yoshihiro Togashi’s manuscript updates to publication announcements.'}
  </p>
  <p>
    {fr
      ? 'Chaque brève sera vérifiée avant publication et accompagnée d’un lien vers sa source.'
      : 'Each update will be checked before publication and linked to its original source.'}
  </p>
  <a href={$link('/discover/feed')}
    >{fr ? 'En attendant, explorer Discover' : 'Explore Discover in the meantime'} →</a
  >
</main>

<style>
  .news {
    max-width: 42rem;
    margin: 0 auto;
    padding: clamp(3rem, 12vh, 9rem) 1.35rem;
    line-height: 1.65;
    color: var(--text-primary);
  }
  .status {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: #efc785;
    font-size: 0.86rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  h1 {
    font:
      500 clamp(2.6rem, 9vw, 5rem)/1.1 Georgia,
      serif;
    color: #ffebbe;
    margin: 0.35em 0;
  }
  p {
    margin: 1rem 0;
  }
  a {
    display: inline-block;
    margin-top: 1rem;
    padding: 0.75rem 1rem;
    border-radius: 0.5rem;
    color: #102729;
    background: #a6ebdf;
    font-weight: 600;
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    text-decoration: underline;
  }
</style>
