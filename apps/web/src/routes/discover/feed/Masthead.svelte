<script lang="ts">
  import FeedHeader from '$lib/components/editorial/FeedHeader.svelte'
  import { link } from '$lib/i18n'
  import { kinds } from './feed'
  import { labels } from './labels'
  import type { Desk } from './desk.svelte'
  import Icon from '$lib/components/editorial/Icon.svelte'

  let { desk, chapter }: { desk: Desk; chapter: number } = $props()
  const fr = $derived(desk.fr)
  const copy = $derived(labels[fr ? 'fr' : 'en'])
  const modes = ['personal', 'latest', 'saved'] as const
  const searchLabel = $derived(fr ? 'Rechercher dans Découvrir' : 'Search Discover')
  const customize = $derived(fr ? 'Personnaliser mon fil' : 'Customize my feed')
</script>

<FeedHeader
  title={fr ? 'Découvrir' : 'Discover'}
  {searchLabel}
  {customize}
  bookmarks={copy.bookmarks}
  saved={desk.mode === 'bookmarks'}
  ready={desk.ready}
  query={desk.view.query}
  search={(value) => desk.search(value)}
  toggleSaved={() => desk.switchTo(desk.mode === 'bookmarks' ? 'personal' : 'bookmarks')}
  shortcutLink={{ href: '/alerts', name: 'Hunter Alerts', icon: 'bell' }}
  modes={modes.map((key) => ({ key, label: copy[key] }))}
  current={desk.mode}
  select={(key) => desk.switchTo(key)}
  custom={!!(desk.prefs.interests.length || desk.books.topics.length)}
  navLabel={fr ? 'Choix du fil' : 'Feed selection'}
>
  {#snippet preferences(close, showSearch)}
    <p>
      {fr
        ? 'Choisis les rubriques à voir en priorité dans « Pour toi ».'
        : 'Choose the sections to show first in For you.'}
    </p>
    {#each kinds as kind (kind)}
      {@const yes = desk.prefs.interests.includes(kind)}
      <button
        class="df-option"
        disabled={!desk.ready}
        aria-pressed={yes}
        aria-label={(yes ? '✓ ' : '+ ') + copy[kind]}
        onclick={() => desk.prefer(kind)}
      >
        <Icon name={kind} />{copy[kind]}<Icon name={yes ? 'check' : 'plus'} />
      </button>
    {/each}
    <hr />
    <p>{fr ? 'Sujets suivis' : 'Followed topics'}</p>
    {#each desk.books.topics as topic (topic)}
      <div class="df-line">
        <button
          class="df-option"
          onclick={() => {
            desk.switchTo('personal')
            desk.search(topic)
            close()
          }}><Icon name="search" size={16} />{topic}</button
        >
        <button
          class="df-icon"
          aria-label={(fr ? 'Ne plus suivre ' : 'Unfollow ') + topic}
          onclick={() => desk.follow(topic)}><Icon name="close" size={17} /></button
        >
      </div>
    {:else}
      <button
        class="df-option"
        onclick={() => {
          close()
          void showSearch()
        }}
        ><Icon name="search" />{fr
          ? 'Chercher un sujet à suivre'
          : 'Find a topic to follow'}</button
      >
    {/each}
    <hr />
    <a class="df-option" href={$link('/theories/community')}
      ><Icon name="person" />{fr ? 'Gérer mes abonnements' : 'Manage subscriptions'}<Icon
        name="right"
        size={16}
      /></a
    >
    <a class="df-option" href={$link('/alerts')}
      ><Icon name="bell" />Hunter Alerts<Icon name="right" size={16} /></a
    >
    <p>
      {fr ? 'Fil limité au chapitre ' : 'Feed through chapter '}{chapter}. {fr
        ? 'Tes préférences restent dans ce navigateur.'
        : 'Preferences stay in this browser.'}
    </p>
  {/snippet}
</FeedHeader>
