<script lang="ts">
  import HunterMark from './HunterMark.svelte'
  import Services from './Services.svelte'
  import Icon from './Icon.svelte'
  import VoyageIcon from '$lib/components/home/VoyageIcon.svelte'
  import Notebook from '$lib/earth/bridge/Notebook.svelte'
  import ProfileOverview from './ProfileOverview.svelte'
  import Settings from './Settings.svelte'
  import type { Profile, Run } from './account'

  export let profile: Profile
  export let labels: [string, string][]
  export let chapters: { first: number; last: number } | null
  export let limit: number | null
  export let fr: boolean
  export let mastery: boolean
  export let view: string
  export let run: Run
  export let busy: boolean
  export let message: string
  $: items = [
    ['#profile', 'user', fr ? 'Mon profil' : 'My profile'],
    ['#earth-book', 'globe', fr ? 'Carnet Hunter Earth' : 'Hunter Earth notebook'],
    ['#account', 'shield', fr ? 'Mon compte' : 'My account'],
  ] as const
  $: section = view === '#sync' ? view : (items.find(([hash]) => hash === view)?.[0] ?? '#profile')
</script>

<div class="account">
  <header class="menu">
    {#if section !== '#profile'}
      <a class="back" href="#profile" aria-label={fr ? 'Retour au profil' : 'Back to profile'}>
        <Icon name="back" size={23} />
      </a>
    {/if}
    <h1><HunterMark /></h1>
    <nav aria-label="Hunter ID">
      {#each items as [hash, icon, label] (hash)}
        <a href={hash} aria-current={section === hash ? 'page' : undefined}>
          {#if icon === 'globe'}<VoyageIcon name="globe" size={22} />{:else}<Icon
              name={icon}
            />{/if}
          {label}
        </a>
      {/each}
    </nav>
  </header>

  <div class="content">
    {#if section === '#profile'}
      <ProfileOverview {profile} {limit} {chapters} {fr} />
    {:else if section === '#earth-book'}
      <h2 class="title">{fr ? 'Mon carnet' : 'My notebook'}</h2>
      {#key labels}<Notebook {fr} {labels} />{/key}
    {:else}
      <Settings {profile} {limit} {run} {fr} {busy} sync={section === '#sync'} bind:message />
    {/if}
  </div>

  <div class="services">
    <Services {fr} {mastery} showAcademy={section !== '#profile'} />
  </div>
</div>

<style>
  .account {
    display: grid;
    grid-template-columns: 15rem minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    column-gap: clamp(3rem, 7.5vw, 7rem);
    width: min(100%, 78rem);
    margin-inline: auto;
    padding: clamp(2rem, 6svh, 4rem) var(--page-gutter) 4rem;
  }
  .menu h1 {
    margin: 0 1rem 2rem;
    line-height: 1;
  }
  .back {
    display: none;
  }
  nav {
    display: grid;
    gap: 0.25rem;
  }
  nav a {
    display: flex;
    align-items: center;
    padding: 0.85rem 1rem;
    gap: 1rem;
    font-size: 0.9375rem;
    font-weight: 500;
    color: #c3ceda;
    min-height: 3.25rem;
    border-radius: var(--radius-md);
  }
  nav a:hover {
    background: var(--sheet);
    color: #fff;
  }
  nav a[aria-current] {
    background: #192e43;
    color: var(--sky);
    font-weight: 700;
  }
  .services {
    margin: 1.3rem 1rem 0;
    padding-top: 0.8rem;
    border-top: 1px solid var(--outline);
  }
  .content {
    grid-area: 1 / 2 / 3 / 3;
    min-width: 0;
    width: 100%;
    max-width: 40.5rem;
    margin-inline: auto;
  }
  .content .title {
    margin: 0 0 1.5rem;
    font-size: clamp(1.6rem, 3vw, 2rem);
  }
  @media (max-width: 900px) {
    .account {
      display: flex;
      flex-direction: column;
      padding: 1.25rem 1.15rem 2rem;
      max-width: 42.8rem;
      gap: 1.25rem;
    }
    .menu {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .menu h1 {
      margin: 0;
    }
    nav {
      display: none;
    }
    .back {
      position: absolute;
      left: -0.5rem;
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      color: var(--sky);
    }
    .services {
      margin: 0;
      border: 0;
      padding: 0 0.2rem;
    }
  }
  @media (max-width: 360px) {
    .account {
      padding-inline: 0.75rem;
    }
  }
</style>
