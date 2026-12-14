<script lang="ts">
  import type { Book } from '../book'
  import { titleOf } from '../catalogue'
  import type { CardStage } from '../effects/stage'
  import { gameTime, remainingTime } from '../effects/state'
  import { sectorEntry } from '../../sectorAtlas'
  import { waitInField } from '../effects/play'
  import { exerciseDelay } from './exercises'
  import { quests } from './catalogue'
  import type { TourCharacterId } from '../../tourCharacters'
  import SorenForest from './SorenForest.svelte'
  import { forestCard, forestChallengeAt, forestLead } from './sorenForest'
  import {
    beginQuest,
    claimQuest,
    doQuestAction,
    placeQuestMarkers,
    questAt,
    questProgress,
    solveQuestChoice,
    waitForQuest,
  } from './progress'

  let {
    book,
    site,
    now,
    report,
    stage,
    close,
    character,
  }: {
    book: Book
    site: string
    now: number
    report: (message: string) => void
    stage?: CardStage
    close: () => void
    character: TourCharacterId
  } = $props()
  let local = $derived(
    quests.filter(
      (quest) =>
        questAt(book, quest, site) &&
        !['slots', 'contest'].includes(questProgress(book, quest).step?.kind ?? ''),
    ),
  )
  let travelling = $derived(
    quests.flatMap((quest) => {
      const { progress, step } = questProgress(book, quest)
      return progress && step && step.site !== site ? [{ id: quest.id, site: step.site }] : []
    }),
  )
</script>

{#if local.length}
  <section class="quest-list" aria-label="Quêtes du lieu">
    <h3>Quêtes du lieu</h3>
    {#each local as quest (quest.id)}
      {@const { progress, step } = questProgress(book, quest)}
      {@const dispute = quest.id === forestCard && forestChallengeAt(book, site)}
      <details open={quest.id === forestCard && forestLead(book) === site}>
        <summary>{quest.id} · {titleOf(quest.id)}</summary>
        {#if !progress}
          <p>{step?.clue}</p>
          <button onclick={() => report(beginQuest(book, quest, site))}>Commencer</button>
        {:else if dispute}
          <SorenForest {book} {site} {report} {character} />
        {:else if step}
          <p>Étape {progress.index + 1}/{quest.steps.length}</p>
          <p>{step.clue}</p>
          {#if step.deadline && progress.due}
            <p>Temps restant · {remainingTime(progress.due - gameTime(book.field, now))}</p>
          {/if}
          {#if step.exercise && exerciseDelay(book, step.exercise, now) > 0}
            {@const duration = exerciseDelay(book, step.exercise, now)}
            <button onclick={() => report(waitInField(book, duration + 1000))}
              >Attendre le lever du soleil</button
            >
          {/if}
          {#if step.kind === 'choice'}
            {#each step.options as option, index (option.label)}
              <button
                data-step={progress.index}
                onclick={(event) =>
                  report(
                    solveQuestChoice(
                      book,
                      quest,
                      site,
                      Number(event.currentTarget.dataset.step),
                      index,
                      Date.now(),
                      stage,
                    ),
                  )}
              >
                {option.label}
              </button>
            {/each}
            {#if stage}
              <button
                onclick={() => {
                  placeQuestMarkers(book, quest, site, stage)
                  close()
                }}
              >
                Examiner les repères sur le terrain
              </button>
            {/if}
          {:else if step.kind === 'action'}
            <button
              data-step={progress.index}
              onclick={(event) =>
                report(
                  doQuestAction(
                    book,
                    quest,
                    site,
                    Number(event.currentTarget.dataset.step),
                    Date.now(),
                    stage,
                  ),
                )}
            >
              {step.label}
            </button>
          {:else if step.kind === 'wait'}
            {@const duration = Math.max(
              0,
              (progress.due ?? gameTime(book.field, now) + step.duration) -
                gameTime(book.field, now),
            )}
            <button
              data-step={progress.index}
              onclick={(event) =>
                report(
                  waitForQuest(
                    book,
                    quest,
                    site,
                    Number(event.currentTarget.dataset.step),
                    Date.now(),
                  ),
                )}
            >
              {duration > 0 ? `Attendre · ${remainingTime(duration)}` : 'Constater le résultat'}
            </button>
          {/if}
        {:else}
          <button onclick={() => report(claimQuest(book, quest, site, Date.now()))}
            >Convertir la récompense</button
          >
        {/if}
        {#if progress && step && quest.steps[progress.index + 1]?.site !== undefined && quest.steps[progress.index + 1].site !== site}
          {@const next = sectorEntry(quest.steps[progress.index + 1].site)}
          <small>Étape suivante · {next?.name ?? quest.steps[progress.index + 1].site}</small>
        {/if}
      </details>
    {/each}
  </section>
{/if}

{#if travelling.length}
  <details>
    <summary>Quêtes à poursuivre</summary>
    <ul>
      {#each travelling as quest (quest.id)}
        <li>{quest.id} · {titleOf(quest.id)} → {sectorEntry(quest.site)?.name ?? quest.site}</li>
      {/each}
    </ul>
  </details>
{/if}

<style>
  .quest-list {
    margin-block: 0.8rem;
  }
  details {
    margin-block: 0.45rem;
  }
  summary {
    cursor: pointer;
  }
  button {
    margin: 0.2rem 0.35rem 0.15rem 0;
  }
  small {
    display: block;
  }
</style>
