<script lang="ts">
  import { link, t } from '$lib/i18n'
  import { favorites } from '../theories/favorites'
  import Icon from './Icon.svelte'
  import ArchiveIcon from './ArchiveIcon.svelte'
  import SpoilerChapter from '$lib/components/SpoilerChapter.svelte'
  import Backup from './Backup.svelte'
  import License from './License.svelte'
  import type { Profile } from './account'
  export let profile: Profile
  export let limit: number | null
  export let chapters: { first: number; last: number } | null
  export let fr: boolean
  let editLimit = false
  $: chapter = limit ?? (fr ? 'Sans limite' : 'No limit')
</script>

<header class="identity">
  <div class="avatar" aria-hidden="true">{Array.from(profile.alias)[0]?.toUpperCase()}</div>
  <div class="name">
    <h2 dir="auto">{profile.alias}</h2>
    <p>ID · <span>{profile.id.slice(0, 8).toUpperCase()}</span></p>
  </div>
  <License id={profile.id} alias={profile.alias} {fr} />
</header>

<section class="reading">
  <h3>{fr ? 'Lecture et progression' : 'Reading and progress'}</h3>
  <div class="rows setting-group">
    <details bind:open={editLimit}>
      <summary class="account-row">
        <ArchiveIcon name="book" />
        <span>{fr ? 'Limite de lecture' : 'Reading limit'}</span>
        <strong>{limit !== null ? 'Ch. ' : ''}{chapter}</strong>
        <Icon name="next" size={18} />
      </summary>
      {#if editLimit}
        <form method="POST" action="/spoiler-limit">
          <input type="hidden" name="redirectTo" value={$link('/hunter')} />
          <SpoilerChapter open={editLimit} {limit} {chapters} />
          <button type="submit" class="action primary" name="intent" value="apply"
            >{$t.layout.spoiler.apply}</button
          >
          {#if limit !== null}
            <button type="submit" class="action" name="intent" value="clear" formnovalidate>
              {fr ? 'Désactiver' : 'Turn off'}
            </button>
          {/if}
        </form>
      {/if}
    </details>
    <a
      class="account-row"
      href={$favorites.length ? $link('/theories/community') + '#favorites' : $link('/theories')}
    >
      <ArchiveIcon name="notes" />
      <span>{fr ? 'Théories favorites' : 'Favorite theories'}</span>
      {#if $favorites.length}
        <strong>{$favorites.length}</strong>
      {:else}
        <strong class="explore">{fr ? 'Explorer' : 'Explore'}</strong>
      {/if}
      <Icon name="next" size={18} />
    </a>
    <a class="account-row mobile-only" href="#earth-book">
      <ArchiveIcon name="globe" />
      <span>{fr ? 'Carnet Hunter Earth' : 'Hunter Earth notebook'}</span>
      <strong>{fr ? 'Sur cet appareil' : 'On this device'}</strong>
      <Icon name="next" size={18} />
    </a>
    <a class="account-row" href={$link('/nen-academy')}>
      <ArchiveIcon name="scroll" />
      <span>Nen Academy</span>
      {#if profile.diploma}
        <strong>{fr ? 'Diplôme obtenu' : 'Graduated'}</strong>
      {:else}
        <strong class="explore">{fr ? 'Découvrir' : 'Discover'}</strong>
      {/if}
      <Icon name="next" size={18} />
    </a>
  </div>
</section>

<section class="management">
  <h3>
    <span class="desktop-only">{fr ? 'Sauvegarde' : 'Backup'}</span>
    <span class="mobile-only">{fr ? 'Compte' : 'Account'}</span>
  </h3>
  <div class="setting-group">
    <Backup {profile} {limit} {fr} />
    <a class="account-row mobile-only" href="#account">
      <ArchiveIcon name="key" />
      <span>{fr ? 'Gérer mon compte' : 'Manage my account'}</span>
      <Icon name="next" size={18} />
    </a>
  </div>
</section>

<style>
  .identity {
    display: flex;
    align-items: center;
    gap: 1.375rem;
    margin-bottom: 2.625rem;
  }
  .avatar {
    display: grid;
    place-items: center;
    flex: none;
    width: 4.625rem;
    aspect-ratio: 1;
    border-radius: 50%;
    background: #c8dff8;
    color: #1d3858;
    font: 500 2.5rem/1 var(--face);
  }
  .name {
    min-width: 0;
  }
  .name h2 {
    font-size: clamp(1.6rem, 3vw, 2.1rem);
    line-height: 1.2;
    text-align: left;
  }
  .name p {
    color: var(--secondary);
    margin-top: 0.38rem;
    font-size: 0.93rem;
  }
  .name span {
    display: inline-block;
    font: 400 0.88rem/1.5 var(--font-mono);
    letter-spacing: 0.025em;
  }
  .management {
    margin-top: 2.625rem;
  }
  .reading .account-row .explore {
    color: var(--sky);
    font-weight: 600;
  }
  section h3 {
    font-size: 1.1875rem;
    line-height: 1.35;
    letter-spacing: -0.02em;
    margin-bottom: 0.875rem;
    color: #edf4fe;
  }
  summary {
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary > :global(svg:last-child) {
    transform: rotate(90deg);
  }
  details[open] summary > :global(svg:last-child) {
    transform: rotate(-90deg);
  }
  form {
    padding: 0 var(--row-pad) 1rem;
    text-align: center;
  }
  form :global(.selection) {
    max-width: 25rem;
    margin: 0 auto 1rem;
    --chapter-bg: var(--sheet);
    --chapter-control: #203851;
    --chapter-control-hover: #2e4a68;
    --chapter-ink: #f4f7fb;
    --chapter-muted: var(--secondary);
    --chapter-blue: var(--sky);
    --chapter-warning: #ffb6b1;
    border-radius: var(--radius-md);
  }
  @media (max-width: 700px) {
    .identity {
      gap: 0.875rem;
      margin: 0.5rem 0 1.25rem;
    }
    .avatar {
      width: 3.375rem;
      font-size: 1.875rem;
    }
    .name h2 {
      font-size: 1.5rem;
    }
    .name p {
      margin-top: 0.1875rem;
    }
    .name p,
    .name span {
      font-size: 0.8125rem;
    }
    section h3 {
      font-size: 1rem;
      font-weight: 650;
      margin-bottom: 0.625rem;
    }
    .management {
      margin-top: 1.5rem;
    }
  }
  @media (max-width: 360px) {
    .identity {
      gap: 0.625rem;
    }
    .name p,
    .name span {
      font-size: 0.75rem;
    }
  }
</style>
