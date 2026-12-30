<script lang="ts">
  import { locale } from '$lib/i18n'
  import { eventTitle } from '$lib/utils/displayNames'
  import { causesFor, tracesFor } from '$lib/reconstruction/film/causes'
  import type { Player, Panel } from '$lib/reconstruction/film/player.svelte'
  import type { Frame } from '$lib/reconstruction/film/model'
  let {
    player: p,
    frame,
    links,
    fr,
    close,
    open,
  }: {
    player: Player
    frame: Frame
    links: { eventId: string; bodyId: string }[]
    fr: boolean
    close: () => void
    open: (key: Panel) => void
  } = $props()
  const causes = $derived(causesFor(p.entries, p.index, fr))
  const traces = $derived(
    tracesFor(p.entries, p.index, links).filter((t) => !causes.some((c) => c.index === t.index)),
  )
  const horn = $derived(frame.source === 'ch-359-ship-departs')
  function jump(i: number) {
    p.choose(i)
    close()
  }
</script>

{#snippet entry(i: number, reason: string)}
  {@const row = p.entries[i]}
  <button class="step" onclick={() => jump(i)}
    ><small class="meta"
      >{i < p.index ? '←' : '→'} Ch. {row.chapter.number} · {eventTitle(
        row.event.title,
        $locale,
      )}</small
    ><span>{reason}</span></button
  >
{/snippet}
{#if frame.subjective}
  <p>
    {fr
      ? 'Le point de vue canonique donne accès aux liens entre les événements.'
      : 'Causal links are available in the canonical perspective.'}
  </p>
{:else}
  <h3>{frame.title}</h3>
  {#if causes.some((c) => c.index < p.index)}<strong>{fr ? 'Origines' : 'Origins'}</strong>{/if}
  {#each causes.filter((c) => c.index < p.index) as c (c.index)}{@render entry(
      c.index,
      c.reason,
    )}{/each}
  {#if horn || causes.some((c) => c.index > p.index)}<strong
      >{fr ? 'Conséquences' : 'Consequences'}</strong
    >{/if}
  {#if horn}<p>
      {fr
        ? 'Selon la règle annoncée lors de la cérémonie de l’urne, le coup de corne marque le début de la guerre de succession.'
        : 'Under the rule announced at the urn ceremony, the ship’s horn starts the succession contest.'}
    </p>{/if}
  {#each causes.filter((c) => c.index > p.index) as c (c.index)}{@render entry(
      c.index,
      c.reason,
    )}{/each}
  {#if !causes.length && !horn}<p>
      {fr
        ? 'Aucun lien causal documenté dans les chapitres accessibles.'
        : 'No documented causal link in the available chapters.'}
    </p>{/if}
  <button onclick={() => open('event')}
    >{fr ? 'Consulter le récit et ses sources' : 'View account and sources'} →</button
  >
  {#if traces.length}<hr />
    <strong>{fr ? 'Contexte' : 'Context'}</strong><small
      >{fr
        ? 'Ces événements partagent un lieu ou un personnage. Le lien de cause à effet reste à établir.'
        : 'These events share a location or participant. Causation is unconfirmed.'}</small
    >
    {#each traces as t (t.index)}{@render entry(
        t.index,
        t.sameCast
          ? fr
            ? 'Personnage commun'
            : 'Shared participant'
          : fr
            ? 'Même lieu'
            : 'Same location',
      )}{/each}{/if}
{/if}

<style>
  .step {
    display: grid;
    gap: 6px;
    text-align: left;
  }
</style>
