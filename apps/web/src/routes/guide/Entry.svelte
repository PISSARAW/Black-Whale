<script lang="ts">
  import { guideCopy } from '$lib/guide/copy'
  import { link, locale, t } from '$lib/i18n'
  import { chapterTime } from '$lib/cinema/youtube'
  import FightNenGuide from '$lib/components/fighting/FightNenGuide.svelte'
  import { passengerPhoto } from '$lib/photos'
  import AppMark from './AppMark.svelte'
  import Icon from './Icon.svelte'
  import type { Entry } from './guide'
  import { specimenPosition } from './specimens'
  let {
    item,
    search = false,
    anchor = '',
    follow,
  }: { item: Entry; search?: boolean; anchor?: string; follow?: (id: string) => void } = $props()
  const copy = $derived(guideCopy[$locale])
</script>

{#if item.kind === 'link' || item.kind === 'game'}
  <a class="gd-row" href={$link(item.path)}>
    <AppMark path={item.path} game={item.kind === 'game' ? item.game : undefined} />
    <span class="gd-copy"><strong>{item.title}</strong><small>{item.text}</small></span><Icon
      name="open"
    />
  </a>
{:else if item.kind === 'lesson' || item.kind === 'topic'}
  <a class="gd-row" href={'#' + item.id} onclick={() => follow?.(item.id)}>
    <AppMark path={item.kind === 'topic' ? item.topic.path : '/guide'} />
    <span class="gd-copy"
      ><strong>{item.title}</strong><small
        >{item.kind === 'lesson'
          ? $locale === 'fr'
            ? 'Premiers pas'
            : 'Getting started'
          : $locale === 'fr'
            ? 'Ouvrir la rubrique'
            : 'Open section'}</small
      ></span
    ><Icon name="arrow" />
  </a>
{:else if item.kind === 'nen'}
  <div id={item.id}><FightNenGuide language={$locale} /></div>
{:else}
  <details id={item.id} open={anchor === item.id}>
    <summary>
      {#if item.kind === 'fighter'}
        {@const photo = passengerPhoto(item.fighter.modelId)}
        {#if photo}<img
            class="gd-portrait"
            src={photo}
            alt=""
            width="40"
            height="40"
            loading="lazy"
            decoding="async"
          />{/if}
      {:else if item.kind === 'specimen'}
        {@const pos = specimenPosition(item.specimen.id)}
        {#if pos}<span class="gd-specimen" aria-hidden="true" style:background-position={pos}
          ></span>{/if}
      {:else if item.kind === 'film'}<Icon name="film" />{/if}
      <span class="gd-copy">
        {#if item.kind === 'fighter'}
          <strong>{item.fighter.name}</strong><small>{item.fighter.special}</small>
        {:else if item.kind === 'power'}
          <strong>{item.power.name}</strong><small>{item.power.owner}</small>
        {:else}{item.title}{/if}
      </span>
      {#if search}<small class="gd-tag">{item.group}</small>{/if}
      <Icon name="chevron" />
    </summary>
    {#if item.kind === 'commands'}
      <dl>
        {#each item.rows as [label, key] (label)}
          <div>
            <dt>{label}</dt>
            <dd>
              {#if item.id === 'clash-controls'}<kbd>{key}</kbd>{:else}{key}{/if}
            </dd>
          </div>
        {/each}
      </dl>
    {:else if item.kind === 'fighter'}
      {@const fighter = item.fighter}
      {#if fighter.mechanic}<p>{fighter.mechanic}</p>{/if}
      {#if fighter.moves.length}
        <ul>
          {#each fighter.moves as move (move.id)}
            <li>{move.name} · <kbd>{move.input}</kbd> · {move.aura} Nen</li>
          {/each}
        </ul>
      {/if}
      {#if fighter.finisher}<p><strong>{copy.conditions}</strong> — {fighter.finisher}</p>{/if}
    {:else if item.kind === 'power'}
      {@const power = item.power}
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
    {:else if item.kind === 'specimen'}
      {@const specimen = item.specimen}
      <p>{specimen.description}</p>
      <p><strong>{specimen.technique}</strong> — {specimen.effect}</p>
    {:else if item.kind === 'film'}
      {@const film = item.film}
      <a class="gd-minor" href={$link(film.path)}
        >{$locale === 'fr' ? 'Ouvrir la fiche du film' : 'Open film entry'} <Icon name="open" /></a
      >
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
    {/if}
  </details>
{/if}
