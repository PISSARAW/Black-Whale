<script lang="ts">
  import { enhance } from '$app/forms'
  import { locale, link } from '$lib/i18n'
  import Emblem from '../../gallery/Emblem.svelte'
  import Icon from '../../../community/Icon.svelte'
  import type { PageData } from './$types'
  let { data, tab }: { data: PageData; tab: string } = $props()
  const profile = $derived(data.profile)
  const state = $derived(data.state)
  const fr = $derived($locale === 'fr')
  const unresolved = $derived(profile.items.length - profile.confirmed - profile.refuted)
  const tabs = $derived([
    { id: 'publications', name: fr ? 'Théories' : 'Theories' },
    { id: 'activity', name: fr ? 'Activité' : 'Activity' },
    { id: 'compare', name: fr ? 'Comparer' : 'Compare' },
    { id: 'share', name: fr ? 'Profil et partage' : 'Profile & sharing' },
  ])
</script>

<header>
  <div class="trail">
    <a href={$link('/theories/community' + data.suffix)}
      ><Icon name="arrow" size={16} />{fr ? 'Tous les créateurs' : 'All creators'}</a
    >
    <small>Ch. {data.chapter}</small>
  </div>
  <div class="row">
    <Emblem author={profile.author} slug={profile.slug} large />
    <div>
      <span class="upper"
        >{profile.platform} · {profile.publications}
        {profile.publications === 1 ? 'publication' : 'publications'}</span
      >
      <h1><bdi>{profile.author}</bdi></h1>
    </div>
  </div>
  <p>
    {profile.topics
      .slice(0, 2)
      .map((t) => t[$locale])
      .join(' · ')}
  </p>
  <div class="actions">
    {#if state}
      <form method="POST" use:enhance>
        <button
          class="command primary"
          aria-pressed={state.following}
          name="op"
          value={state.following ? 'unsubscribe' : 'subscribe'}
        >
          <Icon name={state.following ? 'check' : 'plus'} size={17} />
          {state.following
            ? fr
              ? 'Ne plus suivre ce profil'
              : 'Unfollow creator'
            : fr
              ? 'Suivre ce profil'
              : 'Follow creator'}
        </button>
      </form>
    {:else}<small role="alert"
        >{fr ? 'Interactions momentanément indisponibles.' : 'Interactions unavailable.'}</small
      >{/if}
    <a class="command" href="#share" aria-label={fr ? 'Partager le profil' : 'Share profile'}
      ><Icon name="networks" size={17} />{fr ? 'Partager' : 'Share'}</a
    >
  </div>
  <dl>
    <div>
      <dt>{fr ? 'Théories' : 'Theories'}</dt>
      <dd>{profile.items.length}</dd>
    </div>
    <div>
      <dt>{fr ? 'Confirmées' : 'Confirmed'}</dt>
      <dd>{profile.confirmed}</dd>
    </div>
    <div>
      <dt>{fr ? 'Réfutées' : 'Refuted'}</dt>
      <dd>{profile.refuted}</dd>
    </div>
    <div>
      <dt>{fr ? 'En attente' : 'Unresolved'}</dt>
      <dd>{unresolved}</dd>
    </div>
  </dl>
</header>
<nav class="tabs" aria-label={fr ? 'Fiche du créateur' : 'Creator profile'}>
  {#each tabs as item (item.id)}<a
      href={'#' + item.id}
      aria-current={tab === item.id ? 'page' : undefined}>{item.name}</a
    >{/each}
</nav>

<style>
  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin: 15px 0 19px;
  }
  form {
    flex: 1;
  }
  .actions .command {
    width: 100%;
    height: 41px;
  }
  .actions a.command {
    width: auto;
  }
  dl {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    margin: 0;
    padding: 13px 0;
    background: #f0ede7;
    border: 1px solid var(--edge);
    border-radius: 13px;
    text-align: center;
  }
  dl div {
    display: flex;
    flex-direction: column-reverse;
    gap: 2px;
  }
  dl div + div {
    border-left: 1px solid var(--edge);
  }
  dt {
    font-size: clamp(10px, 0.82vw, 12px);
    color: var(--muted);
  }
  dd {
    font: 500 24px/1.05 var(--font-display);
    margin: 0;
  }
</style>
