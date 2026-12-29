<script lang="ts">
  import { tools } from '$lib/guide/tools'
  import Seo from '$lib/components/Seo.svelte'
  import FightNenGuide from '$lib/components/fighting/FightNenGuide.svelte'
  import { chapterTime } from '$lib/cinema/youtube'
  import { guideCopy } from '$lib/guide/copy'
  import { link, locale, t } from '$lib/i18n'
  import { GUIDE_PATH, guideLabel } from '$lib/seo/discovery'
  import { breadcrumbSchema, collectionSchema } from '$lib/seo/schema'
  import { catalogue, sections } from '$lib/games/catalog'
  import type { PageData } from './$types'

  let { data }: { data: PageData } = $props()
  let copy = $derived(guideCopy[$locale])
  let contents = $derived([
    ['tools', $locale === 'fr' ? 'Outils' : 'Tools'],
    ['ship', copy.map],
    ['tour', copy.tour],
    ['tour-modes', copy.modes],
    ['clash', copy.clash],
    ['hatsu', copy.powers],
    ['nendex', copy.dex],
    ['timeline', copy.timeline],
    ['cinema', copy.films],
  ])
  let tourControls = $derived([
    [$t.tour.controls.move, $t.tour.controls.moveKeys],
    [$t.tour.controls.look, $t.tour.controls.lookKeys],
    [$t.tour.controls.sprint, $t.tour.controls.sprintKeys],
    [$t.tour.controls.use, $t.tour.controls.useKeys],
    [$t.tour.controls.plan, $t.tour.controls.planKeys],
    [$t.tour.controls.find, $t.tour.controls.findKeys],
    [$t.tour.controls.reveal, $t.tour.controls.revealKeys],
    [$t.tour.controls.nen, $t.tour.controls.nenKeys],
    [$t.tour.controls.touch, $t.tour.controls.touchKeys],
  ])
</script>

<Seo
  title={guideLabel[$locale]}
  description={copy.summary}
  jsonLd={[
    collectionSchema({
      name: guideLabel[$locale],
      path: $link(GUIDE_PATH),
      description: copy.summary,
      items: tools.map((tool) => ({ name: tool[$locale][0], path: $link(tool.path) })),
    }),
    breadcrumbSchema([
      { name: $t.common.home, path: $link('/') },
      { name: guideLabel[$locale], path: $link(GUIDE_PATH) },
    ]),
  ]}
/>

<article class="guide">
  <header>
    <h1>{guideLabel[$locale]}</h1>
    <p>{copy.summary}</p>
    <a href={$link('/cite#answers')}
      >{$locale === 'fr'
        ? 'Questions fréquentes et sources à citer'
        : 'Frequently asked questions and sources to cite'} →</a
    >
  </header>

  <nav aria-label={copy.contents}>
    <ul class="contents">
      {#each contents as [id, label] (id)}
        <li><a href={'#' + id}>{label}</a></li>
      {/each}
    </ul>
  </nav>

  {#if !data.catalogues}<p class="limit">{copy.readerLimit}</p>{/if}

  <section id="tools">
    <h2>{$locale === 'fr' ? 'Quel outil utiliser ?' : 'Which tool should I use?'}</h2>
    {#each tools as tool (tool.path)}
      <p><a href={$link(tool.path)}>{tool[$locale][0]}</a> · {tool[$locale][1]}</p>
    {/each}
  </section>

  <section id="ship">
    <h2><a href={$link('/ship')}>{copy.map}</a></h2>
    <p>{copy.mapText}</p>
    <a href={$link('/tour/sources')}>{copy.sources}</a>
  </section>

  <section id="tour">
    <h2><a href={$link('/tour')}>{copy.tour}</a></h2>
    <p>{copy.tourText}</p>
    <details>
      <summary>{copy.controls}</summary>
      <dl>
        {#each tourControls as [command, key] (command)}
          <div>
            <dt>{command}</dt>
            <dd>{key}</dd>
          </div>
        {/each}
      </dl>
    </details>
  </section>

  <section id="tour-modes">
    <h2><a href={$link('/tour/modes')}>{copy.modes}</a></h2>
    <p>
      <a href={$link('/tour/modes?view=library')}>{sections.library[$locale]}</a> ·
      <a href={$link('/tour/modes?view=online')}>{sections.online[$locale]}</a> ·
      <a href={$link('/tour/modes?view=achievements')}>{sections.achievements[$locale]}</a>
    </p>
    <ul class="entries">
      {#each catalogue($t.tour.modes, $locale, data.spoilerFilter.limit) as game (game.id)}
        <li>
          <a href={$link(game.href)}>{game.title}</a>
          <p>{game.description}</p>
        </li>
      {/each}
    </ul>
  </section>

  <section id="clash">
    <h2><a href={$link('/fighting')}>{copy.clash}</a></h2>
    <p>{copy.clashText}</p>
    <h3>{copy.aura}</h3>
    <p>{copy.auraText}</p>
    <FightNenGuide language={$locale} />
    <details>
      <summary>{copy.controls}</summary>
      <dl>
        {#each data.fightControls as control (control.command)}
          <div>
            <dt>{control.label}</dt>
            <dd><kbd>{control.key}</kbd></dd>
          </div>
        {/each}
      </dl>
    </details>
    {#if data.catalogues}
      <h3>{copy.roster} ({data.catalogues.fighters.length})</h3>
      {#each data.catalogues.fighters as fighter (fighter.id)}
        <details id={'clash-' + fighter.id}>
          <summary>{fighter.name} · {fighter.special}</summary>
          {#if fighter.mechanic}<p>{fighter.mechanic}</p>{/if}
          {#if fighter.moves.length}
            <ul>
              {#each fighter.moves as move (move.id)}
                <li>{move.name} · <kbd>{move.input}</kbd> · {move.aura} Nen</li>
              {/each}
            </ul>
          {/if}
          {#if fighter.finisher}<p><strong>{copy.conditions}</strong> — {fighter.finisher}</p>{/if}
        </details>
      {/each}
    {/if}
  </section>

  <section id="hatsu">
    <h2><a href={$link('/abilities')}>{copy.powers}</a></h2>
    <p>{copy.powersText}</p>
    <p>{copy.examples}</p>
    {#if data.catalogues}
      {#each data.catalogues.powers as power (power.id)}
        <details id={'hatsu-' + power.id}>
          <summary>{power.name} · {power.owner}</summary>
          <p><a href={$link('/abilities/' + encodeURIComponent(power.id))}>{power.name}</a></p>
          <p><strong>{copy.siteAction}</strong> — {power.instruction}</p>
          <p><strong>{copy.rule}</strong> — {power.rule}</p>
          <p><strong>{copy.cost}</strong> — {power.cost}</p>
          {#if power.shipCharacterOnly}
            <p>
              Ship — {$locale === 'fr'
                ? 'Marqueur de personnage requis.'
                : 'Requires a character marker.'}
            </p>
          {/if}
          {#if power.tourKeys.length}
            <ul aria-label="Tour">
              {#each power.tourKeys as control (control.key)}
                <li>
                  Tour · <kbd>{control.key}</kbd> — {$t.tour.hatsu.keys.actions[control.action]}
                </li>
              {/each}
            </ul>
          {/if}
          {#if power.tourActions?.length}
            <p><strong>{copy.tourActions}</strong></p>
            <ul>
              {#each power.tourActions as action (action.id)}
                <li>{action.label}{action.hint ? ' — ' + action.hint : ''}</li>
              {/each}
            </ul>
          {/if}
        </details>
      {/each}
    {/if}
  </section>

  <section id="nendex">
    <h2><a href={$link('/nen-archive')}>{copy.dex}</a></h2>
    <p>{copy.dexText}</p>
    {#if data.catalogues}
      {#each data.catalogues.specimens as specimen (specimen.id)}
        <details id={'nendex-' + specimen.id}>
          <summary>{specimen.name}</summary>
          <p>{specimen.description}</p>
          <p><strong>{specimen.technique}</strong> — {specimen.effect}</p>
        </details>
      {/each}
    {/if}
  </section>

  <section id="timeline">
    <h2><a href={$link('/timeline')}>{copy.timeline}</a></h2>
    <p>{copy.timelineText}</p>
  </section>

  <section id="cinema">
    <h2><a href={$link('/cinema')}>{copy.films}</a></h2>
    <p>{copy.filmsText}</p>
    {#if data.catalogues}
      {#each data.catalogues.films as film (film.path)}
        <div class="film">
          <h3><a href={$link(film.path)}>{film.title}</a></h3>
          <p>{film.genre} · {film.synopsis}</p>
          {#if film.chapters}
            <p>
              {copy.manga} · {film.chapters[0] === film.chapters[1]
                ? film.chapters[0]
                : film.chapters.join('–')}
            </p>
          {/if}
          <ul>
            {#each [{ label: copy.video, video: film.video }, { label: copy.trailer, video: film.trailer }] as { label, video } (label)}
              {#if video}
                <li>
                  {label} · <a href={video.url}>{copy.watch}</a> · {chapterTime(video.seconds)}
                  {#if video.chapters.length}
                    <ol>
                      {#each video.chapters as chapter (chapter.start)}
                        <li>
                          <a href={chapter.url}>{chapterTime(chapter.start)} · {chapter.name}</a>
                        </li>
                      {/each}
                    </ol>
                  {/if}
                </li>
              {/if}
            {/each}
            {#if film.localTrailer && !film.trailer}
              <li><a href={film.localTrailer}>{copy.localTrailer}</a></li>
            {/if}
            {#if film.transcript}
              <li><a href={$link(film.path + '#transcript')}>{copy.transcript}</a></li>
            {/if}
          </ul>
        </div>
      {/each}
    {/if}
  </section>
</article>

<style>
  .guide {
    max-width: 62rem;
    margin-inline: auto;
    padding: clamp(2rem, 5vw, 4rem) var(--page-gutter) 5rem;
    line-height: 1.65;
  }

  h1 {
    font-size: clamp(2.5rem, 6vw, 4rem);
    line-height: 1.1;
    margin: 0;
  }

  h2 {
    font-size: clamp(1.35rem, 3vw, 1.8rem);
    margin-block: 0 0.6rem;
  }

  p,
  dd,
  li {
    color: var(--text-secondary);
  }

  a {
    color: var(--accent-gold-bright);
    text-underline-offset: 0.2em;
  }

  section,
  details {
    scroll-margin-top: calc(var(--header-height) + 1rem);
  }

  section {
    border-top: 1px solid var(--line-subtle);
    margin-top: 2rem;
    padding-top: 1.5rem;
  }

  .contents {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
    padding: 0;
    list-style: none;
  }

  .entries {
    list-style: none;
    padding: 0;
  }

  .entries p {
    margin-top: 0.2rem;
  }

  details {
    border-bottom: 1px solid var(--line-subtle);
    padding-block: 0.45rem;
  }

  summary {
    cursor: pointer;
  }

  dd {
    margin: 0;
  }

  dl div {
    padding-block: 0.25rem;
  }

  .film + .film {
    border-top: 1px solid var(--line-subtle);
    margin-top: 1.25rem;
  }
</style>
