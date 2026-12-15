<script lang="ts">
  import LanguageSwitcher from '../LanguageSwitcher.svelte'
  export let portuguese = false
  export let spanish = false
</script>

<div
  class:arabic-walk={!spanish && !portuguese}
  lang={portuguese ? 'pt-BR' : spanish ? 'es' : 'ar'}
  dir={portuguese || spanish ? 'ltr' : 'rtl'}
  data-sveltekit-reload
>
  <header>
    {#if portuguese}<a href="/pt-br/black-whale/tour">Guia da visita</a><a
        href="/pt-br/black-whale/map">Mapa do navio</a
      >{:else if spanish}<a href="/es/black-whale/tour">Guía de la visita</a><a
        href="/es/black-whale/map">Mapa del barco</a
      >{:else}
      <a href="/ar/black-whale/tour">دليل الجولة</a>
      <a href="/ar/black-whale/map">خريطة السفينة</a>
    {/if}<LanguageSwitcher />
  </header>
  <main id="main-content"><slot /></main>
</div>

<style>
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem var(--page-gutter);
    border-bottom: 1px solid var(--line-default);
    color: var(--accent-gold-bright);
  }
  header :global(nav) {
    margin-inline-start: auto;
  }
  .arabic-walk :global(:is(h1, h2, h3, p, a, button, summary, select, input, label, span)) {
    letter-spacing: normal;
    font-family: system-ui, sans-serif;
  }
  .arabic-walk :global(kbd) {
    direction: ltr;
    unicode-bidi: isolate;
  }
  .arabic-walk :global(.options-sheet) {
    left: 0;
    right: auto;
  }
  .arabic-walk :global(.options-sheet button) {
    text-align: start;
  }
</style>
