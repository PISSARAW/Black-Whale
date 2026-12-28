<script lang="ts">
  import { page } from '$app/stores'
  import { routePath, theoryEdition } from '$lib/i18n'
  const ru = $derived($theoryEdition === 'ru')
  const pt = $derived($theoryEdition === 'pt-br')
  const prefix = $derived('/' + $theoryEdition)
  const chapter = $derived($page.url.searchParams.get('chapter'))
  const suffix = $derived(chapter ? '?chapter=' + encodeURIComponent(chapter) : '')
</script>

<header class="theory-nav">
  <a href={prefix + '/black-whale'}>Black Whale</a>
  <a href={prefix + '/theories' + suffix}>{ru ? 'Теории' : pt ? 'Teorias' : 'Teorías'}</a>
  <a href={prefix + '/theories/arena' + suffix}>{ru ? 'Арена' : 'Arena'}</a>
  <nav aria-label={ru ? 'Язык' : 'Idioma'}>
    {#if !ru}<a href={'/ru' + $routePath + $page.url.search} hreflang="ru">Русский</a> ·
    {/if}
    {#if pt || ru}<a href={'/es' + $routePath + $page.url.search} hreflang="es">Español</a> ·
    {/if}{#if !pt}<a href={'/pt-br' + $routePath + $page.url.search} hreflang="pt-BR"
        >Português (Brasil)</a
      >{/if} ·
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
