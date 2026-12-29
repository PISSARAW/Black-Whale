<script lang="ts">
  const clock = 'M28 11a17 17 0 1 1-0.01 0M28 17v12l9 5'
  const folder = 'M11 18h13l4 4h16v19H11zM12 17v-4h12l4 5h14'
  const ship = 'M10 28l18-6 18 6-7 11H17ZM17 25V16h22v9M24 16v-5h8v5M14 44h28M28 23v12'
  const cards = 'M20 14l18 3-4 26-18-3zm9 7 3 8-6 6-3-8Zm-15-2-3 22 17 4'
  const target =
    'M28 10v12m0 12v12M10 28h12m12 0h12M15 28a13 13 0 1 1 26 0 13 13 0 1 1-26 0zm12 0h2'
  const flag = 'M16 45V12m1 3c8-8 16 7 25 0v15c-10 7-16-8-25 0'
  const person = 'M20 21a8 8 0 1 1 16 0 8 8 0 1 1-16 0ZM13 42q0-12 15-12t15 12Z'
  const symbols: Record<string, string> = {
    bouts: 'M12 36l11-12 7 6-11 13-7-7ZM23 24q-6-10 6-12l10 2q9 8 0 16l-7 3-9-9ZM21 20l-7 3 2 7',
    damage: 'M28 9l4 11 11-6-6 11 10 5-11 2 4 12-12-8-10 8 2-11-11-3 10-5-5-11 10 6z',
    attempts: target,
    contracts: target,
    abilities: target,
    played: flag,
    factions: flag,
    hands: cards,
    spells: cards,
    pack: cards,
    opened: folder,
    evidence: folder,
    procedures: folder,
    interview: person,
    sources: person,
    fighters: person,
    follow: person,
    cabins: ship,
    events: 'M12 15h32v27H12zM12 23h32M20 11v9m16-9v9M18 29h5m5 0h5m-15 7h5m5 0h5',
    scene: 'M28 10l16 9v18l-16 9-16-9V19ZM12 19l16 9 16-9M28 28v18',
    lab: 'M22 11h12m-9 0v12L13 42q15 4 30 0L31 23V11M20 32h16',
    church: 'M28 10v9m-4-5h8M17 29l11-10 11 10v14H17zm7 14v-7q4-6 8 0v7',
    sword: 'M15 41l23-28 6-1-1 6-27 24m-2-13 13 13M12 44l5-5',
    minutes: clock,
    days: 'M14 17h28v26H14zM14 24h28M21 13v7m14-7v7M21 33l5 5 9-9',
    locations: 'M28 45C9 25 15 12 28 12s19 13 0 33ZM23 25a5 5 0 1 1 0 .1',
    rooms: 'M15 43V14h26v29M21 43V18l14-4v30ZM30 30h1',
    decks: 'M10 22l18-10 18 10-18 10ZM10 29l18 10 18-10M10 36l18 10 18-10',
    questions: 'M18 20q1-8 10-8 10 0 10 9 0 6-7 9-3 2-3 6m0 7h.1',
    forest: 'M28 10 16 26h6l-9 12h30l-9-12h6Zm0 28v8',
    clashWins:
      'M16 14l6 2 19 20-5 5-19-20zM29 40l12-12M17 14l5 2m20 0-5 1-7 8m11-10-2 6-7 7M15 42l10-10m-9-3 11 11',
    combo: 'M32 10 16 32h11l-3 14 17-23H30Z',
    arenaWins:
      'M19 38l-4-10 1-9 4-5 9-2 10 3 3 6-1 7-5 6-2 10H22Zm0-3 17-2m-13-6-3-5 4-3 5 4 9 2m-16 14 12-1',
    missions: 'M10 28q18-23 36 0-18 23-36 0zm11 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0zm7 0h1',
    contests: 'M19 14h18l-2 13q-7 13-14 0zm0 4h-6q1 10 9 11m14-11h7q-1 10-9 11m-6 4v8m-7 1h14',
    scenarios: 'M17 41h24l-4-5H22l6-9-9 3-4-5 10-9 1-5 13 8 1 10-4 6M25 21h2',
    cases: 'M13 24a11 11 0 1 0 22 0 11 11 0 1 0-22 0zm19 9 10 10M18 24q1-5 6-6',
  }
  let { metric, earned }: { metric: string; earned: boolean } = $props()
</script>

<svg viewBox="0 0 80 88" aria-hidden="true" class:earned>
  <path
    fill="var(--ribbon)"
    stroke="var(--rim)"
    d="m22 52-9 32 15-7 8 8 4-24 5 24 8-8 15 7-9-32Z"
  />
  <path
    fill="var(--rim)"
    d="M40 1 50 6 62 7 68 18 76 26 74 38 76 49 67 59 62 67 50 68 40 74 30 68 18 67 12 57 4 49 6 38 4 26 12 18 18 7 30 6Z"
  />
  <circle cx="40" cy="37" r="31" fill="var(--field)" stroke="currentColor" stroke-width="2" />
  <circle
    cx="40"
    cy="37"
    r="27"
    fill="none"
    stroke="var(--rim)"
    stroke-width="2"
    stroke-dasharray="1 3.24"
  />
  <path
    fill="none"
    stroke="currentColor"
    stroke-width="2.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    d={symbols[metric] ?? 'M28 10l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z'}
    transform="translate(12 9)"
  />
</svg>

<style>
  svg {
    display: block;
    width: clamp(62px, 5.6vw, 88px);
    flex: none;
    color: #b1bfcb;
    --rim: #526172;
    --field: #1c2936;
    --ribbon: #2a3d50;
  }
  .earned {
    --rim: #de9b3a;
    --field: #713820;
    --ribbon: #ba3827;
    color: #ffe593;
  }
  @media (max-width: 600px) {
    svg {
      width: 53px;
    }
  }
</style>
