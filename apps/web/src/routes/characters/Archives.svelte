<script lang="ts">
  import { link, t } from '$lib/i18n'
  import ProphecyPoem from '$lib/components/ProphecyPoem.svelte'
  import RelatedTheories from '$lib/components/RelatedTheories.svelte'
  import SocialPicks from '$lib/components/SocialPicks.svelte'
  import { filmPath, readableFilms } from '$lib/cinema/catalog'
  import { cinemaCopy } from '$lib/cinema/copy'
  import CharacterAnswers from './CharacterAnswers.svelte'
  import { chapterOf, type Profile } from './directory'
  import { useDirectory } from './directoryState.svelte'
  import Icon from './Icon.svelte'
  let {
    profile,
    journeyAt,
    direct,
  }: { profile: Profile; journeyAt: (n: number) => void; direct: boolean } = $props()
  const s = useDirectory()
  const p = $derived(profile.character)
  const social = $derived(profile.social)
  const films = $derived(
    readableFilms(social.limit).filter((f) => f.cast.some((c) => c.id === p.id)),
  )
</script>

<div id="archives">
  <h3 class="group-title">{s.fr ? 'Sources et documents' : 'Sources and documents'}</h3>
  <details class="bw-more" id="sources" open={p.sources.length > 0 && p.sources.length < 5}>
    <summary
      ><Icon name="book" /><span id="summary-sources-title"
        >{s.fr ? 'Sources du manga' : 'Manga sources'}</span
      ><small>{p.sources.length}</small><Icon name="down" /></summary
    >
    <div class="bw-inside">
      {#each p.sources as source (source.chapterId)}
        {@const n = chapterOf(source.chapterId)}
        <div class="bw-external">
          <div>
            {#if n >= 340}<a href={$link('/timeline' + s.suffix + '#chapter-' + n)}
                >{$t.discovery.chapter(n)}<Icon name="upRight" /></a
              >
            {:else}{n ? $t.discovery.chapter(n) : $t.common.unknown}{/if}
            {#if source.note}<p class="hint">{source.note}</p>{/if}
          </div>
          {#if n && profile.chapterTrajectory.some((row) => row.chapter === n)}
            <button
              type="button"
              class="bw-textbtn"
              aria-label={(s.fr ? 'Voir le parcours au chapitre ' : 'Journey at chapter ') + n}
              onclick={() => journeyAt(n)}
              >{s.fr ? 'Parcours' : 'Journey'}<Icon name="right" /></button
            >
          {/if}
        </div>
      {:else}
        <p class="hint">
          {s.fr
            ? 'Aucune source disponible à cette limite de lecture.'
            : 'No sources available at this reading limit.'}
        </p>
      {/each}
    </div>
  </details>
  {#if profile.answers.length}
    <details class="bw-more" open>
      <summary
        ><Icon name="question" /><span
          >{s.fr ? 'Questions sur le personnage' : 'Character questions'}</span
        ><small>{profile.answers.length}</small><Icon name="down" /></summary
      >
      <CharacterAnswers answers={profile.answers} profile limit={social.limit} embedded={!direct} />
    </details>
  {/if}
  {#if profile.prophecy}
    <details class="bw-more" id="prophecy">
      <summary
        ><Icon name="pen" /><span
          >{s.fr ? 'Prophétie du Ghostwriter' : 'Ghostwriter’s prophecy'}</span
        ><Icon name="down" /></summary
      >
      <ProphecyPoem prophecy={profile.prophecy} />
    </details>
  {/if}
  {#if profile.relatedTheories.length}
    <details class="bw-more">
      <summary
        ><Icon name="link" /><span>{s.fr ? 'Théories de fans' : 'Fan theories'}</span><small
          >{profile.relatedTheories.length}</small
        ><Icon name="down" /></summary
      >
      <RelatedTheories items={profile.relatedTheories} />
    </details>
  {/if}
  {#if films.length}
    <details class="bw-more">
      <summary
        ><Icon name="film" /><span>{s.fr ? 'Cinéma' : 'Cinema'}</span><small>{films.length}</small
        ><Icon name="down" /></summary
      >
      <div class="bw-inside" aria-label={cinemaCopy[s.lang].recommendation}>
        {#each films as film (film.slug)}<div class="bw-external">
            <a href={$link(filmPath(film) + s.suffix)}
              >{film.copy[s.lang].title}<Icon name="upRight" /></a
            >
          </div>{/each}
      </div>
    </details>
  {/if}
  {#if social.clash || social.items.length}
    <details class="bw-more">
      <summary
        ><Icon name="burst" /><span
          >{s.fr ? 'Clash et réseaux sociaux' : 'Clash and social posts'}</span
        ><small>{social.items.length + (social.clash ? 1 : 0)}</small><Icon name="down" /></summary
      >
      <div class="bw-inside">
        {#if social.clash}<a href={$link(social.clash)}
            >Black Whale Clash · {s.fr ? 'Commandes et techniques' : 'Controls and moves'}<Icon
              name="upRight"
            /></a
          >{/if}
        <SocialPicks items={social.items} />
      </div>
    </details>
  {/if}
  {#if s.data.answers.length}
    <a class="bw-textbtn" href={s.href(undefined, false) + '#character-answers'}
      ><Icon name="question" />{s.fr ? 'Toutes les questions' : 'All questions'}</a
    >
  {/if}
</div>
