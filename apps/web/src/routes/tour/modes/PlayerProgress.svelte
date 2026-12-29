<script lang="ts">
  import { locale } from '$lib/i18n'
  import type { GameId } from '$lib/games/library'
  import type { Game } from '$lib/games/catalog'
  import { club } from '$lib/games/client.svelte'
  import {
    badges,
    achievementsVisible,
    badgeFor,
    completion,
    safeValue,
    timeValue,
    type BadgeBook,
    type Distribution,
  } from '$lib/games/badges'
  import { accountBook, collects, enable, localBook, metricData, observe } from '$lib/games/journal'
  import { read } from '$lib/games/api'
  import type { Progress } from './progress'
  import Library from './Library.svelte'
  import Achievements from './Achievements.svelte'

  let {
    games,
    view,
    limit,
    favorites,
    recent,
    picks,
    clear,
    toggle,
  }: {
    games: Game[]
    view: 'library' | 'achievements'
    limit: number | null
    favorites: Game[]
    recent: Game[]
    picks: Game[]
    clear: () => void
    toggle: (id: GameId) => void
  } = $props()
  const fr = $derived($locale === 'fr')
  const model = club()
  let progress = $state<Progress>()
  let failed = $state(false)
  let saving = $state(false)
  let offline = $state(false)
  let local = $state<BadgeBook>({ awards: [], totals: {} })
  let cloud = $state<BadgeBook>()
  let distribution = $state<Distribution>()
  let request = 0
  let connected = $state(false)
  const account = $derived(model.dashboard ? model.user?.id : undefined)
  const visible = $derived(
    games.map((game) => game.id).filter((id) => achievementsVisible(id, limit)),
  )

  async function load(cap: number | null) {
    const seq = ++request
    try {
      const { playerProgress } = await import('./progress')
      if (seq !== request) return
      progress = playerProgress(cap)
      local = localBook(observe(metricData(progress), visible))
      failed = false
    } catch {
      failed = true
    }
  }
  $effect(() => {
    const cap = limit
    const refresh = () => void load(cap)
    refresh()
    window.addEventListener('storage', refresh)
    return () => {
      request++
      window.removeEventListener('storage', refresh)
    }
  })
  let revision = 0
  async function sync(id: string) {
    const seq = ++revision
    saving = true
    try {
      const data = await accountBook(id, local, visible)
      if (seq !== revision) return
      cloud = data
      connected = collects(id)
      offline = false
    } catch {
      if (seq === revision) offline = true
    } finally {
      if (seq === revision) saving = false
    }
  }
  function associate() {
    if (!account) return
    try {
      enable(connected ? '' : account)
      connected = collects(account)
      void sync(account)
    } catch {
      offline = true
    }
  }
  $effect(() => {
    const id = account
    const ready = !!progress
    const book = local
    const state = model.cloud
    cloud = undefined
    connected = false
    if (!id || !ready || !book || state === 'busy' || state === 'conflict') return
    const refresh = () => void sync(id)
    refresh()
    window.addEventListener('online', refresh)
    return () => {
      revision++
      window.removeEventListener('online', refresh)
    }
  })
  $effect(() => {
    if (view !== 'achievements') return
    const current = cloud
    let cancelled = false
    void read<Distribution>('rarity')
      .then((data) => {
        if (!cancelled && current === cloud) distribution = data
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  })
  const saves = $derived(
    games.flatMap((game) => {
      const href = progress?.resume[game.id]
      return href ? [{ ...game, href }] : []
    }),
  )
  const metrics = $derived(metricData(progress ?? {}))
  const stamps = $derived(
    new Map(
      [
        ...local.awards.filter((row) => !cloud || !badgeFor(row.badge)?.timed),
        ...(cloud?.awards ?? []),
      ].map((row) => [row.badge, row.earned]),
    ),
  )
  const goals = $derived(
    badges.flatMap((item) => {
      const game = games.find((entry) => entry.id === item.game)
      if (!game || !visible.includes(item.game) || metrics[item.metric] === null) return []
      const date = stamps.get(item.key)
      const raw = item.timed
        ? timeValue(item, (cloud ?? local).totals[game.id])
        : safeValue(metrics[item.metric])
      const value = date ? item.target : Math.min(item.target, raw)
      return [
        {
          game,
          metric: item.metric,
          title: item[$locale],
          target: item.target,
          key: item.key,
          ordinal: item.ordinal,
          value,
          completed: value >= item.target,
          earned: date,
          rarity: completion(item, distribution),
        },
      ]
    }),
  )
</script>

{#if view === 'library'}
  <Library {games} {saves} {recent} {picks} {toggle} {favorites} {clear} />
{:else}
  <Achievements
    {goals}
    ready={!!progress}
    {connected}
    {saving}
    {offline}
    {associate}
    signed={!!account}
  />
{/if}
{#if failed}
  <p role="status" class="deck note">
    {fr
      ? 'Impossible de lire la progression sur cet appareil.'
      : 'Unable to read progress on this device.'}
  </p>
{:else if !progress}
  <p role="status" class="deck note">{fr ? 'Lecture des sauvegardes…' : 'Reading saved games…'}</p>
{/if}
