<script lang="ts">
  import { page } from '$app/stores'
  import { fighterDefinition } from '$lib/fighting/roster'
  import type { FighterId } from '$lib/fighting/types'
  import { fightPicks } from '$lib/cinema/social'
  import SocialPicks from '../SocialPicks.svelte'

  let { fighters, island = false }: { fighters: FighterId[]; island?: boolean } = $props()
  const ids = $derived(fighters.map((id) => fighterDefinition(id).modelId))
  const limit = $derived($page.data.spoilerFilter?.limit ?? null)
</script>

<SocialPicks items={fightPicks(ids, limit, island)} afterMatch />
