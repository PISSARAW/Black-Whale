<script lang="ts">
  import { page } from '$app/stores'
  import { routePath, theoryEdition } from '$lib/i18n'
  import { theoryEditions } from '$lib/i18n/theoryPath'
  const zh = $derived($theoryEdition === 'zh')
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
  <a href={prefix + '/black-whale'}
    >{zh ? '黑鯨號' : ko ? '블랙웨일호' : ar ? 'الحوت الأسود' : 'Black Whale'}</a
  >
  <a href={prefix + '/theories' + suffix}
    >{zh
      ? '推論總覽'
      : ko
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
    >{zh
      ? '推論擂台'
      : ko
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
    aria-label={zh
      ? '語言'
      : ko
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
    {#each theoryEditions as { code, tag, name } (code)}
      {#if code !== $theoryEdition}<a
          href={'/' + code + $routePath + $page.url.search}
          hreflang={tag}>{name}</a
        > ·
      {/if}
    {/each}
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
