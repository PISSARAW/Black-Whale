<script lang="ts">
  import { antokibaContests, contestChapters } from './antokibaContests'
  import type { CalendarContest, PlayableContest } from './course'

  let {
    rewards,
    swordOwned,
    onPlay,
  }: {
    rewards: Record<CalendarContest, boolean>
    swordOwned: boolean
    onPlay: (contest: PlayableContest) => void
  } = $props()
</script>

<details class="calendar" data-island-scroll>
  <summary>Voir les 12 concours mensuels</summary>
  <p>
    Les épreuves et les prix suivent
    <a
      href="https://www.reddit.com/r/HunterXHunter/comments/vzn0tx/greed_island_translated_antokiba_monthly/"
    >
      le déchiffrage du panneau de l’anime de 2011 par McManGuy</a
    >. Les mentions « Manga » indiquent les concours aussi attestés dans les chapitres cités.
  </p>

  <ul aria-label="Calendrier des concours d’Antokiba">
    {#each antokibaContests as entry (entry.month)}
      {@const playable = entry.playable}
      {@const month = entry.month.toLowerCase()}
      {@const monthLabel = /^[aeiou]/.test(month) ? `d’${month}` : `de ${month}`}
      <li>
        <h3>{entry.month}</h3>
        <div class="entry">
          <strong>{entry.contest}</strong>
          <span>Prix · {entry.prize}</span>
          <div class="evidence">
            <span>Anime de 2011</span>
            {#if entry.chapter}
              <a href={contestChapters[entry.chapter]}>Manga · ch. {entry.chapter}</a>
            {/if}
          </div>
          {#if entry.note}
            <p class="note">{entry.note}</p>
          {/if}
          {#if playable}
            {@const won = playable === 'september' ? swordOwned : rewards[playable]}
            <button class="island-primary calendar-action" onclick={() => onPlay(playable)}>
              {won ? 'Rejouer le concours' : 'Jouer le concours'}
              {monthLabel}
            </button>
          {/if}
        </div>
      </li>
    {/each}
  </ul>
</details>

<style>
  .calendar {
    margin-top: 0.8rem;
    padding-top: 0.65rem;
    border-top: 1px solid #ffffff36;
  }
  summary {
    width: fit-content;
    cursor: pointer;
    color: var(--island-accent);
    font-weight: 650;
  }
  .calendar p {
    font-size: 0.82rem;
    line-height: 1.4;
  }
  a {
    color: var(--island-accent);
    text-decoration: underline;
    text-underline-offset: 0.14em;
  }
  ul {
    display: grid;
    gap: 0.4rem;
    margin: 0.65rem 0 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: minmax(5.5rem, 0.65fr) minmax(0, 2fr);
    gap: 0.5rem;
    padding: 0.55rem 0.65rem;
    border-radius: 0.35rem;
    background: #30272a;
  }
  h3 {
    margin: 0;
    color: var(--island-accent);
    font: inherit;
    font-weight: 650;
  }
  .entry {
    display: grid;
    gap: 0.15rem;
    font-size: 0.84rem;
  }
  .evidence {
    display: flex;
    flex-wrap: wrap;
    gap: 0.15rem 0.6rem;
    color: var(--island-muted);
    font-size: 0.75rem;
  }
  .calendar .note {
    margin: 0.2rem 0 0;
    color: var(--island-accent);
  }
  .calendar-action {
    justify-self: start;
  }

  @media (max-width: 24rem) {
    li {
      grid-template-columns: 1fr;
      gap: 0.2rem;
    }
  }
</style>
