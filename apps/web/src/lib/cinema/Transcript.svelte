<script lang="ts">
  import { LOCALES } from '$lib/i18n/config'
  import { locale, link } from '$lib/i18n'
  import { filmTrailerCaptions, type Film } from './catalog'
  import { chapterTime } from './youtube'
  import { cinemaCopy } from './copy'

  let {
    film,
    local,
    path,
    cues,
  }: { film: Film; local: boolean; path: string; cues: { start: number; text: string }[] } =
    $props()
  let copy = $derived(cinemaCopy[$locale])
  function seekLocal(event: MouseEvent, start: number) {
    if (!local || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const player = document.querySelector<HTMLVideoElement>('#watch video')
    if (!player) return
    event.preventDefault()
    player.currentTime = start
    player.focus()
  }
</script>

<details id="transcript" class="cinema-extra">
  <summary>{copy.transcript}</summary>
  <p class="cinema-notice">{local ? copy.localCaptions : copy.externalCaptions}</p>
  <div class="downloads">
    {#each LOCALES as lang (lang)}
      <a
        class="cinema-text-link"
        href={local
          ? filmTrailerCaptions(film, lang)
          : $link('/cinema/subtitles/niveau-zero.' + lang + '.vtt')}
        hreflang={lang}
        download>{lang === 'fr' ? 'Français' : 'English'} · WebVTT</a
      >
    {/each}
  </div>
  <ol class="cinema-transcript" lang={$locale}>
    {#each cues as cue, index (index)}
      <li>
        <a
          href={$link(path + '?t=' + Math.floor(cue.start) + '#watch')}
          onclick={(event) => seekLocal(event, cue.start)}>{chapterTime(Math.floor(cue.start))}</a
        > <span>{cue.text}</span>
      </li>
    {/each}
  </ol>
</details>

<style>
  .downloads {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
  }
  ol.cinema-transcript {
    max-height: 28rem;
    overflow: auto;
    resize: vertical;
    white-space: normal;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: 4rem 1fr;
    gap: 0.5rem;
    padding-block: 0.4rem;
  }
  li a {
    color: var(--cinema-gold);
    font-variant-numeric: tabular-nums;
  }
  li span {
    color: var(--cinema-paper);
  }
</style>
