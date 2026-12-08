<script lang="ts">
  import { link, locale } from '$lib/i18n'
  import { filmPath, filmPoster, type Film } from './catalog'
  import { chaptersLabel, cinemaCopy } from './copy'

  let {
    film,
    status = null,
  }: { film: Film; status?: 'film' | 'clip' | 'trailer' | 'project' | null } = $props()
</script>

<a class="cinema-card" href={$link(filmPath(film))}>
  <img src={filmPoster(film)} alt="" width="1200" height="675" loading="lazy" decoding="async" />
  <div class="cinema-card-copy">
    {#if status}<p class="cinema-kicker">{cinemaCopy[$locale][status]}</p>{/if}
    <h3>{film.copy[$locale].title}</h3>
    <p>
      {film.copy[$locale].genre}{#if chaptersLabel(film, $locale)}
        · {chaptersLabel(film, $locale)}{/if}
    </p>
  </div>
  <span class="cinema-card-arrow" aria-hidden="true">↗</span>
</a>
