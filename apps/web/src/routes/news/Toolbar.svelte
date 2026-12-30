<script lang="ts">
  import FeedHeader from '$lib/components/editorial/FeedHeader.svelte'
  import Icon from '$lib/components/editorial/Icon.svelte'
  import { names, modes, providers, pictos } from './journal'
  import { sections } from './editions'
  import type { Reader } from './reader.svelte'
  let { reader }: { reader: Reader } = $props()
  const fr = $derived(reader.fr)
  const copy = $derived(names[reader.lang])
</script>

<FeedHeader
  title="Hunter News"
  searchLabel={fr ? 'Rechercher dans Hunter News' : 'Search Hunter News'}
  customize={fr ? 'Personnaliser mes suivis' : 'Customize following'}
  bookmarks={copy.saved}
  saved={reader.view.mode === 'saved'}
  ready={reader.ready}
  query={reader.view.query}
  search={(value) => (reader.view.query = value)}
  toggleSaved={() => reader.switchTo(reader.view.mode === 'saved' ? 'home' : 'saved')}
  shortcutLink={{ href: '/discover/feed', name: fr ? 'Découvrir' : 'Discover', icon: 'spark' }}
  modes={modes.map((key) => ({ key, label: copy[key] }))}
  current={reader.view.mode}
  select={(key) => reader.switchTo(key)}
  custom={reader.hasFollows}
  navLabel={fr ? 'Rubriques de Hunter News' : 'Hunter News sections'}
>
  {#snippet preferences(close)}
    <p>
      {fr
        ? 'Retrouve les rubriques et les sources de ton choix dans « Mes suivis ».'
        : 'Choose the topics and sources that appear in Following.'}
    </p>
    {#each sections as section (section)}
      {@const yes = reader.library.topics.includes(section)}
      <button class="df-option" aria-pressed={yes} onclick={() => reader.followTopic(section)}>
        <Icon name={pictos[section]} />{copy[section]}<Icon name={yes ? 'check' : 'plus'} />
      </button>
    {/each}
    <hr />
    <p>{fr ? 'Sources principales' : 'Primary sources'}</p>
    {#each providers as source (source)}
      {@const yes = reader.library.sources.includes(source)}
      <button class="df-option" aria-pressed={yes} onclick={() => reader.followSource(source)}>
        {source}<Icon name={yes ? 'check' : 'plus'} />
      </button>
    {/each}
    <p>
      {fr
        ? 'Tes suivis, tes lectures et tes favoris restent dans ce navigateur.'
        : 'Follows, reading history and favorites stay in this browser.'}
    </p>
    <button
      class="hn-pill"
      onclick={() => {
        reader.switchTo('following')
        close()
      }}>{fr ? 'Voir mes suivis' : 'View following'} <Icon name="arrow" size={16} /></button
    >
  {/snippet}
</FeedHeader>
