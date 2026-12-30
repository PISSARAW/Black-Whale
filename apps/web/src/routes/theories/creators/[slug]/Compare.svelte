<script lang="ts">
  import { locale, link } from '$lib/i18n'
  import { profilePath, artist, type Artist } from '../../gallery/catalog'
  import Emblem from '../../gallery/Emblem.svelte'
  import type { PageData } from './$types'
  let { data }: { data: PageData } = $props()
  const fr = $derived($locale === 'fr')
  const profile = $derived(data.profile)
  const others = $derived(data.artists.filter((a) => a.slug !== profile.slug))
  let choice = $state('')
  const chosen = $derived(others.find((a) => a.slug === choice) ?? others[0])
  let index = $state(0)
  let peer = $state(0)
  const pair = $derived(data.pairs[index])
  const rival = $derived(pair?.others[peer])
</script>

<div id="compare">
  <h2>{fr ? 'Comparer les créateurs' : 'Compare creators'}</h2>
  {#snippet card(person: Artist)}
    <div class="person">
      <Emblem slug={person.slug} author={person.author} />
      <a href={$link(profilePath(person.slug, data.suffix))}><bdi>{person.author}</bdi></a>
      <small>{person.platform}</small>
      <strong>{person.publications}</strong><small>Publications</small>
      <strong>{person.count}</strong><small>{fr ? 'Théories' : 'Theories'}</small>
      <strong>{person.confirmed} / {person.refuted}</strong><small
        >{fr ? 'Confirmées / réfutées' : 'Confirmed / refuted'}</small
      >
      <strong>{person.rankScore === null ? '—' : Math.round(100 * person.rankScore) + ' %'}</strong
      ><small>{fr ? 'Réussite' : 'Accuracy'}</small>
    </div>
  {/snippet}
  {#if chosen}
    <label
      >{fr ? 'Autre créateur' : 'Other creator'}
      <select value={chosen.slug} onchange={(e) => (choice = e.currentTarget.value)}>
        {#each others as other (other.slug)}
          <option value={other.slug}>{other.author} · {other.platform}</option>
        {/each}
      </select>
    </label>
    <div class="duo">{@render card(artist(profile))}{@render card(chosen)}</div>
    <small
      >{fr
        ? 'Taux calculé dès trois prédictions tranchées. Les votes sont exclus.'
        : 'Accuracy is shown after three predictions are resolved. Votes are excluded.'}</small
    >
  {:else}
    <p>
      {fr
        ? 'Un seul créateur est visible à ce chapitre.'
        : 'Only one creator is visible at this chapter.'}
    </p>
  {/if}
  {#if pair && rival}
    <details open>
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
</div>

<style>
  .duo {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 14px 0;
  }
  .person {
    background: white;
    border: 1px solid var(--edge);
    padding: 14px 9px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    text-align: center;
    flex-direction: column;
  }
  .person a {
    margin-top: 7px;
    font-weight: 600;
    max-width: 100%;
  }
  .person strong {
    margin-top: 13px;
    font: 23px var(--font-display);
  }
  summary {
    font: 23px var(--font-display);
  }
  details {
    border-top: 1px solid var(--edge);
    padding: 19px 0;
    margin-top: 18px;
  }
  label {
    display: grid;
    gap: 6px;
    margin: 15px 0;
  }
</style>
