<script lang="ts">
  import JanuaryTug from './JanuaryTug.svelte'
  import FebruarySnow from './FebruarySnow.svelte'
  import MarchBeans from './MarchBeans.svelte'
  import AprilKankeri from './AprilKankeri.svelte'
  import MayBaseball from './MayBaseball.svelte'
  import JuneStilts from './JuneStilts.svelte'
  import JulySuikawari from './JulySuikawari.svelte'
  import AugustSwim from './AugustSwim.svelte'
  import OctoberKendama from './OctoberKendama.svelte'
  import NovemberSoroban from './NovemberSoroban.svelte'
  import DecemberSled from './DecemberSled.svelte'
  import type { CalendarContest } from './course'

  let {
    contest,
    onWin,
    onBook,
    onLeave,
  }: {
    contest: CalendarContest
    onWin: (contest: CalendarContest) => void
    onBook: () => void
    onLeave: () => void
  } = $props()

  const contests = {
    january: JanuaryTug,
    february: FebruarySnow,
    march: MarchBeans,
    april: AprilKankeri,
    may: MayBaseball,
    june: JuneStilts,
    july: JulySuikawari,
    august: AugustSwim,
    october: OctoberKendama,
    november: NovemberSoroban,
    december: DecemberSled,
  }
  let Contest = $derived(contests[contest])
</script>

<Contest onWin={() => onWin(contest)} {onBook} {onLeave} />
