<script lang="ts">
  import { untrack } from 'svelte'
  import { SvelteURL } from 'svelte/reactivity'
  import { page } from '$app/state'
  import { invalidateAll, replaceState } from '$app/navigation'
  import { deserialize } from '$app/forms'
  import Seo from '$lib/components/Seo.svelte'
  import { link, locale } from '$lib/i18n'
  import { absoluteUrl } from '$lib/seo/config'
  import { publisherSchema } from '$lib/seo/schema'
  import { SOCIAL_PROFILES } from '$lib/seo/social'
  import type { PageData } from './$types'
  import { isRoom, type Room } from './rooms'
  import World from './World.svelte'
  import Panel from './Panel.svelte'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const title = $derived(fr ? 'Communauté' : 'Community')
  const description = $derived(
    fr
      ? 'Parcours le salon 3D du Black Whale, échange avec les lecteurs et retrouve les films, créateurs et théories de fans.'
      : 'Walk the Black Whale’s 3D lounge, meet readers and discover films, creators and fan theories.',
  )
  const start = untrack(() => page.url.searchParams.get('salon'))
  let room = $state<Room>(isRoom(start) ? start : 'home')
  let world: World
  let panel = $state<Panel>()
  let pending = $state(false)
  let issue = $state('')
  function enter(id: Room) {
    if (room === id) return panel?.reset()
    room = id
    const url = new SvelteURL(window.location.href)
    if (id === 'home') url.searchParams.delete('salon')
    else url.searchParams.set('salon', id)
    replaceState(url, page.state)
  }
  async function write(op: string, fields: Record<string, string>) {
    if (pending) return false
    pending = true
    issue = ''
    try {
      const body = new FormData()
      body.set('op', op)
      for (const [name, value] of Object.entries(fields)) body.set(name, value)
      const result = await fetch(page.url, {
        method: 'POST',
        headers: { accept: 'application/json', 'x-sveltekit-action': 'true' },
        body,
      })
      const response = deserialize(await result.text())
      if (response.type !== 'success') {
        issue = notice(response.status ?? 500)
        return false
      }
      await invalidateAll()
      return true
    } catch {
      issue = notice(503)
      return false
    } finally {
      pending = false
    }
  }
  function notice(status: number) {
    if (status === 401) return fr ? 'Reconnecte ton profil Hunter.' : 'Sign in again.'
    if (status === 400)
      return fr
        ? 'Vérifie ton message et la date du rendez-vous.'
        : 'Check your message and event date.'
    if (status === 409)
      return fr
        ? 'Ta limite de lecture a changé. Recharge la page.'
        : 'Your chapter limit changed. Refresh the page.'
    if (status === 429) return fr ? 'Réessaie dans une minute.' : 'Try again in a minute.'
    return fr
      ? 'Action indisponible. Réessaie dans un instant.'
      : 'Action unavailable. Please try again.'
  }
</script>

<Seo
  {title}
  {description}
  jsonLd={{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    inLanguage: $locale,
    url: absoluteUrl($link('/community')),
    publisher: publisherSchema(),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: SOCIAL_PROFILES.map((profile, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: profile.network + ' ' + profile.handle,
        url: profile.url,
      })),
    },
  }}
/>
<div class="community" data-room={room}>
  <World alias={data.alias} {room} {enter} bind:this={world} />
  <div class="pane" aria-busy={pending}>
    {#if issue}<div role="alert" class="notice">
        <button onclick={() => (issue = '')}>{issue} ×</button>
      </div>{/if}
    {#key room}<Panel
        bind:this={panel}
        {data}
        {room}
        travel={(id) => world.travel(id)}
        {write}
      />{/key}
  </div>
</div>

<style>
  .community {
    display: grid;
    grid-template-columns: minmax(0, 1fr) clamp(375px, 32vw, 520px);
    grid-template-rows: 100%;
    height: calc(100dvh - var(--header-height));
    min-height: 570px;
    background: #101d2c;
  }
  .pane {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: 100%;
    min-height: 0;
    position: relative;
  }
  .community :global(button) {
    cursor: pointer;
  }
  .community :global(button:disabled) {
    opacity: 0.58;
    cursor: default;
  }
  .community :global(:focus-visible) {
    outline: 2px solid #dfaa49;
    outline-offset: -2px;
  }
  .notice {
    position: absolute;
    top: 3px;
    left: 2%;
    width: 96%;
    padding: 13px;
    z-index: 3;
    background: #702b2b;
    color: white;
    border-radius: 7px;
    font-size: 13px;
  }
  @media (max-width: 950px) {
    .community,
    .pane {
      display: block;
      height: auto;
      min-height: 0;
    }
  }
</style>
