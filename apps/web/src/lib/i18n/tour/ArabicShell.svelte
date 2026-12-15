<script lang="ts">
  import LanguageSwitcher from '../LanguageSwitcher.svelte'
</script>

<div class="arabic-walk" lang="ar" dir="rtl" data-sveltekit-reload>
  <header>
    <a href="/ar/black-whale/tour">دليل الجولة</a>
    <a href="/ar/black-whale/map">خريطة السفينة</a>
    <LanguageSwitcher />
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
