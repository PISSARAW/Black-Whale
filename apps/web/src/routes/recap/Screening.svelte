<script lang="ts">
  import { onMount } from 'svelte'
  import { base } from '$app/paths'
  import { link } from '$lib/i18n'
  import { readingCopy } from '$lib/reading/copy'
  import HomeWordmark from '$lib/components/home/HomeWordmark.svelte'
  import Icon from '$lib/components/ship/ShipIcon.svelte'
  import Room from '../timeline/parallel/Room.svelte'
  import { swipe } from './playback'
  import { seconds, sentence, timestamp, type Format } from './reading'
  import type { Reel } from './reel.svelte'
  import Glyph from './Glyph.svelte'
  let { book }: { book: Reel } = $props()
  const data = $derived(book.data),
    fr = $derived(book.fr)
  const shot = $derived(book.screen)
  const copy = $derived(readingCopy[fr ? 'fr' : 'en'])
  let reduced = $state(true),
    chapter = $state<number>()
  const selected = $derived(chapter ?? data.chapter)
  const sea = $derived(!shot || shot.code === '359.2')
  const title = $derived(shot?.label ?? '')
  const ended = $derived(book.elapsed >= book.interval)
  const narration = $derived(fr ? 'Écouter le résumé' : 'Listen to the recap')
  const text = $derived(shot && (book.mode === 'quick' ? shot.line : sentence(shot)))
  const passage = $derived.by(() => {
    if (!data.scenes.length) return copy.empty(340)
    if (data.chapter < 349)
      return fr
        ? 'Le roi du Kakin vient d’annoncer une expédition vers le Continent Noir. Beyond Netero doit la mener.'
        : 'The king of Kakin has announced an expedition to the Dark Continent, led by Beyond Netero.'
    if (data.chapter < 359)
      return fr
        ? 'Les quatorze princes de Kakin se préparent à embarquer. Un seul d’entre eux pourra succéder au roi.'
        : 'Kakin’s fourteen princes prepare to board. Only one can succeed the king.'
    if (data.chapter < 384)
      return fr
        ? 'Le navire a quitté le port de Kakin. Au premier pont, Kurapika veille sur le plus jeune des quatorze héritiers.'
        : 'The ship has left Kakin. On Tier 1, Kurapika guards the youngest of the fourteen heirs.'
    return fr
      ? 'Au premier pont, les princes se disputent le trône de Kakin. Plus bas, la Brigade fantôme s’invite dans la guerre des mafias.'
      : 'On Tier 1, the princes fight for the throne of Kakin. Below them, the Phantom Troupe has entered the mafia war.'
  })
  function start(mode: Format) {
    book.format(mode)
    book.toggle()
  }
  onMount(() => {
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  })
</script>

<section
  class="feature"
  use:swipe={book}
  class:sea
  class:inspect={book.inspect}
  class:intro={book.intro}
  aria-label={fr ? 'Reprendre la lecture' : 'Resume reading'}
>
  <div class="backdrop">
    {#key shot?.id}
      <img
        class="still"
        src={base + (shot?.image ?? '/voyage/la-traversee-affiche.webp')}
        alt=""
        fetchpriority="high"
      />
    {/key}
    {#if sea && !reduced}<video
        src={base + '/voyage/la-traversee-boucle.mp4'}
        aria-hidden="true"
        autoplay
        muted
        playsinline
        loop
      ></video>{/if}
    {#if shot && !sea}<Room desk={book} entry={shot} />{/if}
  </div>
  <div class="dim"></div>
  <div class="limitbar">
    <form method="get" action={$link('/recap')}>
      {#if book.story}<input type="hidden" name="story" value={book.story} />{/if}
      {#if data.options.length}
        <label
          ><Icon name="save" /><span>{fr ? 'Lu jusqu’au chapitre' : 'Read through chapter'}</span><b
            >Ch.</b
          >
          {selected}<Glyph name="down" size={14} />
          <select
            name="chapter"
            aria-label={copy.chapter}
            value={selected}
            disabled={!book.ready}
            onchange={(e) => {
              chapter = Number(e.currentTarget.value)
              book.playing = false
            }}
          >
            {#if data.chapter < 340}<option value={data.chapter}>{copy.before(340)}</option>{/if}
            {#each data.options as n (n)}<option value={n}>{copy.chapterName} {n}</option>{/each}
          </select></label
        >
        {#if selected !== data.chapter}<button type="submit" class="confirm" aria-label={copy.show}
            >{fr ? 'Afficher' : 'Show'} <Icon name="arrow" /></button
          >{/if}
      {:else}<span>{copy.cap} {data.max}.</span>{/if}
    </form>
  </div>
  <div class="script">
    {#if !shot}
      <h1 class="mast">
        <span>{fr ? 'Précédemment sur le' : 'Previously on the'}</span><span class="sr"
          >Black Whale</span
        ><HomeWordmark />
      </h1>
      <p>{passage}</p>
      {#if book.items.length}
        <div class="actions">
          <button class="watch" onclick={() => start('quick')}
            ><Glyph name="play" size={17} />{fr ? 'L’essentiel' : 'Highlights'}
            <small>{seconds('quick', Math.min(5, book.items.length))} s</small></button
          >
          <button class="long" onclick={() => start('long')}
            ><Glyph name="movie" />{fr ? 'Version longue' : 'Full recap'}
            <small>{timestamp(seconds('long', Math.min(26, book.items.length)))}</small></button
          >
          <button
            class="listen"
            aria-label={narration}
            title={narration}
            onclick={() => book.narration()}><Glyph name="audio" size={21} /></button
          >
        </div>
      {/if}
    {:else}
      <div class="locator">
        <button
          onclick={() => book.choose('')}
          aria-label={fr ? 'Retour au récapitulatif' : 'Back to recap'}
          ><Glyph name="left" size={14} />{fr ? 'Récapitulatif' : 'Recap'}</button
        >
        <span>Ch. {shot.issue}</span>
        {#if shot.time.day}<span>{fr ? 'Jour' : 'Day'} {shot.time.day}</span>{/if}
      </div>
      <h1 class:smaller={title.length > 42}>
        <button onclick={() => book.open('detail')}>{title}</button>
      </h1>
      <p>{text}</p>
      <div class="actions">
        <button class="watch" onclick={() => book.toggle()}
          ><Glyph
            name={book.playing ? 'pause' : ended ? 'replay' : 'play'}
            size={17}
          />{book.playing
            ? 'Pause'
            : ended
              ? fr
                ? 'Revoir'
                : 'Replay'
              : fr
                ? 'Lecture'
                : 'Play'}</button
        >
        <button class="long" onclick={() => book.open('detail')}
          ><Icon name="guide" />{fr ? 'Lire la scène' : 'Read scene'}</button
        >
        <button
          class="listen"
          aria-label={narration}
          title={narration}
          aria-pressed={book.sound && book.playing}
          onclick={() => book.narration()}><Glyph name="audio" size={21} /></button
        >
      </div>
    {/if}
    {#if book.audioError}<small role="status"
        >{fr
          ? 'La voix est indisponible sur cet appareil. La lecture continue à l’écran.'
          : 'Voice unavailable on this device. On-screen playback continues.'}</small
      >{/if}
  </div>
  {#if shot}
    <div class="scrub">
      <button
        aria-label={fr ? 'Scène précédente' : 'Previous scene'}
        disabled={book.position <= 0}
        onclick={() => book.step(-1)}><Glyph name="left" /></button
      >
      <span>{book.position + 1} / {book.list.length}</span>
      <button
        aria-label={fr ? 'Scène suivante' : 'Next scene'}
        disabled={book.position >= book.list.length - 1}
        onclick={() => book.step(1)}><Glyph name="right" /></button
      >
      <div class="progress">
        {#each book.list as frame, i (frame.id)}
          <button
            title={frame.label}
            aria-label={'Ch. ' + frame.issue + ' · ' + frame.label}
            class:past={i < book.position}
            onclick={() => book.jump(frame)}
            ><i
              style:width={i === book.position
                ? (100 * book.elapsed) / book.interval + '%'
                : undefined}
            ></i></button
          >
        {/each}
        <input
          type="range"
          min="0"
          max={book.list.length - 1}
          value={book.position}
          aria-label={fr ? 'Parcourir les scènes' : 'Browse scenes'}
          oninput={(e) => book.jump(book.list[Number(e.currentTarget.value)]!)}
        />
      </div>
      <span class="time"
        >{timestamp(book.position * book.interval + book.elapsed)} / {timestamp(
          book.duration,
        )}</span
      >
      <label
        >{book.speed}×<select
          aria-label={fr ? 'Vitesse de lecture' : 'Playback speed'}
          bind:value={book.speed}
        >
          {#each [0.75, 1, 1.25, 1.5, 2] as rate (rate)}<option value={rate}>{rate}×</option>{/each}
        </select></label
      >
    </div>
  {/if}
</section>
