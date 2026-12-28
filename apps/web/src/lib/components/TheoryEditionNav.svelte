<script lang="ts">
  import { page } from '$app/stores'
  import { routePath, theoryEdition } from '$lib/i18n'
  const ko = $derived($theoryEdition === 'ko')
  const de = $derived($theoryEdition === 'de')
  const it = $derived($theoryEdition === 'it')
  const id = $derived($theoryEdition === 'id')
  const ar = $derived($theoryEdition === 'ar')
  const ja = $derived($theoryEdition === 'ja')
  const ru = $derived($theoryEdition === 'ru')
  const pt = $derived($theoryEdition === 'pt-br')
  const prefix = $derived('/' + $theoryEdition)
  const chapter = $derived($page.url.searchParams.get('chapter'))
  const suffix = $derived(chapter ? '?chapter=' + encodeURIComponent(chapter) : '')
</script>

<header class="theory-nav">
  <a href={prefix + '/black-whale'}>{ko ? '블랙웨일호' : ar ? 'الحوت الأسود' : 'Black Whale'}</a>
  <a href={prefix + '/theories' + suffix}
    >{ko
      ? '가설 목록'
      : de
        ? 'Theorienkatalog'
        : it
          ? 'Catalogo delle teorie'
          : id
            ? 'Katalog teori'
            : ar
              ? 'فهرس النظريات'
              : ja
                ? '考察一覧'
                : ru
                  ? 'Теории'
                  : pt
                    ? 'Teorias'
                    : 'Teorías'}</a
  >
  <a href={prefix + '/theories/arena' + suffix}
    >{ko
      ? '가설 아레나'
      : de
        ? 'Theorien-Arena'
        : it
          ? 'Arena delle teorie'
          : id
            ? 'Arena Teori'
            : ar
              ? 'ساحة النظريات'
              : ja
                ? '考察アリーナ'
                : ru
                  ? 'Арена'
                  : 'Arena'}</a
  >
  <nav
    data-sveltekit-reload
    aria-label={ko
      ? '언어'
      : de
        ? 'Sprache'
        : it
          ? 'Lingua'
          : id
            ? 'Bahasa'
            : ar
              ? 'اللغة'
              : ja
                ? '言語'
                : ru
                  ? 'Язык'
                  : 'Idioma'}
  >
    {#if !ko}<a href={'/ko' + $routePath + $page.url.search} hreflang="ko">한국어</a> ·
    {/if}
    {#if !de}<a href={'/de' + $routePath + $page.url.search} hreflang="de">Deutsch</a> ·
    {/if}
    {#if !it}<a href={'/it' + $routePath + $page.url.search} hreflang="it">Italiano</a> ·
    {/if}
    {#if !id}<a href={'/id' + $routePath + $page.url.search} hreflang="id">Bahasa Indonesia</a> ·
    {/if}
    {#if !ar}<a href={'/ar' + $routePath + $page.url.search} hreflang="ar">العربية</a> ·
    {/if}
    {#if !ja}<a href={'/ja' + $routePath + $page.url.search} hreflang="ja">日本語</a> ·
    {/if}
    {#if !ru}<a href={'/ru' + $routePath + $page.url.search} hreflang="ru">Русский</a> ·
    {/if}
    {#if $theoryEdition !== 'es'}<a href={'/es' + $routePath + $page.url.search} hreflang="es"
        >Español</a
      > ·
    {/if}{#if !pt}<a href={'/pt-br' + $routePath + $page.url.search} hreflang="pt-BR"
        >Português (Brasil)</a
      >{/if} ·
    <a href={$routePath + $page.url.search} hreflang="en">English</a> ·
    <a href={'/fr' + $routePath + $page.url.search} hreflang="fr">Français</a>
  </nav>
</header>

<style>
  .theory-nav:lang(ko),
  .theory-nav:lang(ko) + :global(main) {
    word-break: keep-all;
    overflow-wrap: anywhere;
  }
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
