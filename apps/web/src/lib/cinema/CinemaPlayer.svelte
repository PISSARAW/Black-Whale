<script lang="ts">
  import { filmTrailer, type Film } from './catalog'
  import type { WatchVideo } from './watch'
  import { youtubeEmbed } from './youtube'

  let {
    film,
    video,
    title,
    start = 0,
    poster,
  }: {
    film: Film
    video: WatchVideo
    title: string
    start?: number
    poster: string
  } = $props()
</script>

{#if video.kind === 'youtube'}
  <iframe
    class="cinema-player"
    src={youtubeEmbed(video.video.id, start)}
    {title}
    allow="encrypted-media; picture-in-picture; web-share"
    allowfullscreen
    referrerpolicy="strict-origin-when-cross-origin"
  ></iframe>
{:else if film.trailer}
  <video
    class="cinema-player cinema-native"
    aria-label={title}
    controls
    playsinline
    preload="none"
    {poster}
    width={film.trailer.width}
    height={film.trailer.height}
  >
    <source src={filmTrailer(film)} type="video/mp4" />
  </video>
{/if}
