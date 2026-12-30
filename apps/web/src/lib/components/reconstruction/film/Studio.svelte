<script lang="ts">
  import Video from './Video.svelte'
  import { locale } from '$lib/i18n'
  import { eventTitle } from '$lib/utils/displayNames'
  import { maxShots } from '$lib/reconstruction/film/cuts'
  import type { Player } from '$lib/reconstruction/film/player.svelte'
  import { clamp, type Frame } from '$lib/reconstruction/film/model'
  let {
    player: p,
    frame,
    fr,
    close,
    fallback,
  }: { player: Player; frame: Frame; fr: boolean; close: () => void; fallback: boolean } = $props()
  let busy = $state(false)
  let url = $state(''),
    copied = $state(false),
    seconds = $state(4)
  const allowed = $derived(!fallback && ['scene', 'overview', 'multi'].includes(p.mode))
  const duration = $derived(p.ruler.length)
  const names = $derived(
    new Map(
      p.entries.map(({ event }, i) => [
        event.id,
        frame.subjective
          ? (fr ? 'Séquence' : 'Sequence') + ' ' + (i + 1)
          : eventTitle(event.title, $locale),
      ]),
    ),
  )
  function preview(i: number, run = false) {
    p.openShot(i, run)
    close()
  }
  async function share() {
    const hash = new URLSearchParams({ cut: JSON.stringify(p.shots) })
    url = `${location.origin}${location.pathname}#${hash}`
    try {
      await navigator.clipboard.writeText(url)
      copied = true
    } catch {
      copied = false
    }
  }
  $effect(() => {
    if (p.shots) {
      url = ''
      copied = false
    }
  })
</script>

{#if p.shots.length && !fallback}<Video player={p} {fr} bind:busy />{/if}
{#if !busy}
  {#if p.incoming}<p>
      {fr
        ? 'Montage reçu. Votre version locale reste intacte.'
        : 'Shared cut. Your local edit is preserved.'}
    </p>
    <button onclick={() => p.store()}
      >{fr ? 'Remplacer mon montage local' : 'Replace my local cut'}</button
    >{/if}
  {#if p.persistenceError}<p role="alert">
      {fr
        ? 'Stockage indisponible. Copiez le lien pour conserver le montage.'
        : 'Storage unavailable. Copy the link to keep this cut.'}
    </p>{/if}
  <h3>{frame.title}</h3>
  {#if allowed}<div class="row">
      <label
        >{fr ? 'Durée en secondes' : 'Seconds'}<input
          type="number"
          min="1"
          max="30"
          bind:value={seconds}
        /></label
      >
      <button
        class="primary"
        disabled={p.shots.length >= maxShots || !seconds}
        onclick={() => p.capture(frame, clamp(seconds, 1, 30))}
        >+ {fr ? 'Ajouter le plan' : 'Add shot'}</button
      >
    </div>
  {:else}<p>
      {fr
        ? 'Cadrez le navire, une scène ou une multivue pour ajouter un plan.'
        : 'Frame a ship, scene or multiview shot first.'}
    </p>{/if}
  <hr />
  <strong>{p.shots.length} / {maxShots} {fr ? 'plans' : 'shots'} · {duration} s</strong>
  {#if p.shots.length}
    <div class="row">
      <button
        class="primary"
        onclick={() => preview(p.direction === 1 ? 0 : p.shots.length - 1, true)}
        >{fr ? 'Lire le montage' : 'Play cut'}</button
      ><button onclick={share}>{fr ? 'Copier le lien' : 'Copy link'}</button>
    </div>
    {#if url}<label
        >{copied
          ? fr
            ? 'Lien copié'
            : 'Link copied'
          : fr
            ? 'Lien à copier'
            : 'Copy this link'}<input
          readonly
          value={url}
          onfocus={(e) => e.currentTarget.select()}
        /></label
      >{/if}
    <p>
      {fr
        ? 'Pour créer un travelling, ouvrez un plan, déplacez la caméra puis enregistrez l’angle de fin.'
        : 'For a tracking shot, open a shot, move the camera, then save the end angle.'}
    </p>
    {#each p.shots as shot, i (shot)}
      <section>
        <button class="shot" onclick={() => preview(i)}
          ><span class="meta"
            >{String(i + 1).padStart(2, '0')} · {shot.duration} s {shot.end ? ' ↝' : ''}</span
          >
          {names.get(shot.event)}</button
        >
        <div class="edits">
          <button
            disabled={!i}
            aria-label={fr ? 'Monter le plan' : 'Move shot up'}
            onclick={() => p.reorder(i, -1)}>↑</button
          >
          <button
            disabled={i === p.shots.length - 1}
            aria-label={fr ? 'Descendre le plan' : 'Move shot down'}
            onclick={() => p.reorder(i, 1)}>↓</button
          >
          <input
            aria-label={fr ? 'Durée du plan' : 'Shot duration'}
            type="number"
            min="1"
            max="30"
            value={shot.duration}
            onchange={(e) =>
              p.editShot(i, { duration: clamp(Number(e.currentTarget.value), 1, 30) })}
          />
          <button
            disabled={shot.event !== frame.id || shot.mode !== p.mode}
            onclick={() => p.editShot(i, { end: p.angle })}
            >{fr ? 'Angle de fin' : 'End angle'}</button
          >
          <button
            aria-label={fr ? 'Retirer le plan' : 'Remove shot'}
            onclick={() => p.save(p.shots.filter((_, n) => n !== i))}>×</button
          >
        </div>
        {#if shot.end}<button onclick={() => p.editShot(i, { end: undefined })}
            >{fr ? 'Effacer le travelling' : 'Remove camera move'}</button
          >{/if}
      </section>
    {/each}
  {:else}<p>
      {fr
        ? 'Chaque plan mémorise le moment, les personnages et le cadrage. Le montage est conservé sur cet appareil.'
        : 'Each shot stores the moment, subjects and framing. Edits are saved on this device.'}
    </p>{/if}
{/if}

<style>
  section {
    display: grid;
    gap: 6px;
    border-top: 1px solid #ffffff1a;
    padding-top: 12px;
  }
  .shot {
    text-align: left;
    display: grid;
    gap: 4px;
  }
  .edits {
    display: grid;
    grid-template-columns: 34px 34px 62px minmax(0, 1fr) 34px;
    gap: 4px;
  }
  .edits :is(button, input) {
    padding: 4px;
    font-size: 13px;
  }
</style>
