<script lang="ts">
  import { page } from '$app/stores'
  import { routePath } from '$lib/i18n'
  const chapter = $derived($page.url.searchParams.get('chapter'))
  const suffix = $derived(chapter ? '?chapter=' + encodeURIComponent(chapter) : '')
</script>

<header class="theory-nav">
  <a href="/es/black-whale">Black Whale</a>
  <a href={'/es/theories' + suffix}>Teorías</a>
  <a href={'/es/theories/arena' + suffix}>Arena</a>
  <nav aria-label="Idioma">
    <a href={$routePath + $page.url.search} hreflang="en">English</a> ·
    <a href={'/fr' + $routePath + $page.url.search} hreflang="fr">Français</a>
  </nav>
</header>

<style>
  .theory-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 1.2rem;
    padding: 1rem var(--page-gutter);
    border-bottom: 1px solid var(--line-default);
    color: var(--accent-gold-bright);
  }
  .theory-nav nav {
    margin-inline-start: auto;
  }
</style>
