<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const profile = $derived(data.profile)
  const unresolved = $derived(profile.items.length - profile.confirmed - profile.refuted)
  const initial = $derived(Array.from(profile.author.trim())[0]?.toUpperCase())
  let index = $state(0)
  let peer = $state(0)
  const pair = $derived(data.pairs[index])
  const rival = $derived(pair?.others[peer])
</script>

<header>
  <div class="identity">
    <span aria-hidden="true">{initial}</span>
    <div>
      <small>{profile.platform} · Ch. {data.chapter}</small>
      <h1><bdi>{profile.author}</bdi></h1>
    </div>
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
  {#if profile.rankScore !== null}
    <small
      >{fr
        ? 'Taux de réussite sur les seules théories résolues'
        : 'Accuracy for resolved theories only'} · {Math.round(profile.rankScore * 100)} %</small
    >
  {/if}
  <nav>
    <a href="#publications">{fr ? 'Parcourir les fiches' : 'Browse entries'}</a><a href="#share"
      >{fr ? 'Partager le profil' : 'Share profile'}</a
    >
    {#if pair}<a href="#compare">{fr ? 'Comparer les créateurs' : 'Compare creators'}</a>{/if}
  </nav>
</header>
{#if pair && rival}
  <details id="compare" open>
    <summary>{fr ? 'Regards croisés' : 'Creator perspectives'}</summary>
    <label
      >{fr ? 'Mystère' : 'Mystery'}
      <select bind:value={index} onchange={() => (peer = 0)}>
        {#each data.pairs as group, i (group.question.en)}<option value={i}
            >{group.question[$locale]}</option
          >{/each}
      </select>
    </label>
    <p><bdi>{profile.author}</bdi> · {pair.left.title[$locale]}</p>
    <label
      >{fr ? 'Autre hypothèse' : 'Alternative theory'}
      <select bind:value={peer}>
        {#each pair.others as other, i (other.id)}<option value={i}
            >{other.author} · {other.title[$locale]}</option
          >{/each}
      </select>
    </label>
    <p><bdi>{rival.author}</bdi> · {rival.title[$locale]}</p>
    <a
      href={$link(
        '/theories/arena?chapter=' + data.chapter + '&a=' + pair.left.id + '&b=' + rival.id,
      )}>{fr ? 'Comparer les arguments' : 'Compare arguments'} →</a
    >
  </details>
{/if}

<style>
  header,
  details {
    padding: 1.35rem;
    margin: 1.3rem 0;
    border-radius: 0.9rem;
    border: 1px solid var(--line-subtle);
  }
  header {
    background:
      radial-gradient(ellipse at top right, #62471f52, transparent 58%),
      linear-gradient(120deg, #17252c, #101318);
  }
  .identity,
  nav {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .identity div {
    min-width: 0;
  }
  .identity span {
    display: grid;
    place-items: center;
    flex: none;
    width: 3.6rem;
    aspect-ratio: 1;
    border: 1px solid var(--accent-gold-bright);
    border-radius: 50%;
    font: 2rem var(--font-display);
    color: var(--accent-gold-bright);
  }
  .identity h1 {
    margin: 0.25rem 0;
    font-size: clamp(1.7rem, 5vw, 3.3rem);
  }
  dl {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
    margin: 1.35rem 0;
  }
  dt {
    color: var(--text-secondary);
    font-size: 0.87rem;
  }
  dd {
    font: 1.6rem var(--font-display);
    margin: 0;
  }
  nav {
    flex-wrap: wrap;
    font-size: 0.92rem;
    margin-top: 1rem;
  }
  details {
    scroll-margin-top: 6rem;
  }
  summary {
    font: 1.4rem var(--font-display);
  }
  label {
    display: grid;
    gap: 0.45rem;
    margin-top: 1rem;
  }
  select {
    min-width: 0;
    width: 100%;
    padding: 0.75rem;
    background: var(--surface-void);
    color: inherit;
    border: 1px solid var(--text-muted);
    border-radius: 0.4rem;
    font: inherit;
  }
  @media (max-width: 540px) {
    dl {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
