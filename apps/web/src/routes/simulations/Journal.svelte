<script lang="ts">
  import { enhance } from '$app/forms'
  import { finishSubmission } from '$lib/components/simulations/submit'
  import { locale, t } from '$lib/i18n'
  import { page } from '$app/stores'
  import { word, nameOf, describeStep, savedName, type Lab, type Saved } from './model'
  import Mark from '../nen-academy/Mark.svelte'
  let {
    data,
    saved,
    save,
    seek,
    remixOnly = false,
  }: {
    data: Lab
    saved: Saved[]
    save: (name: string) => void
    seek: (step: number) => void
    remixOnly?: boolean
  } = $props()
  let fr = $derived($locale === 'fr')
  let dialog = $state<HTMLDialogElement>()
  let name = $state('')
  let status = $state('')
  let copying = $state(false)
  let record = $derived(data.history)
  let current = $derived(saved.find((s) => s.id === data.branch.branch.id))
  let address = $derived($page.url.origin + $page.url.pathname + '?watch=' + record.watch)
  let expiry = $derived(
    new Date(record.expires).toLocaleString(fr ? 'fr-FR' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }),
  )
  export function open() {
    name = current?.name ?? ''
    status = ''
    dialog?.showModal()
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      status = fr ? 'Lien copié' : 'Link copied'
    } catch {
      dialog?.querySelector<HTMLInputElement>('[readonly]')?.select()
      status = fr ? 'Copie le lien sélectionné.' : 'Copy the selected link.'
    }
  }
  function show(step: number) {
    dialog?.close()
    seek(step)
  }
</script>

{#snippet fork()}
  <form
    method="POST"
    action="?/remix"
    use:enhance={({ cancel }) => {
      if (copying) return cancel()
      copying = true
      return async ({ result, update }) => {
        try {
          if (result.type !== 'redirect') dialog?.close()
          await finishSubmission(result, update)
        } finally {
          copying = false
        }
      }
    }}
  >
    <input type="hidden" name="watch" value={record.watch} />
    <input type="hidden" name="ability" value={data.selection.abilityId} />
    <button class="primary" type="submit" disabled={copying}
      >{fr ? 'Créer une variante' : 'Create variant'} <Mark name="forward" size={16} /></button
    >
  </form>
{/snippet}
{#if remixOnly}
  {@render fork()}
{:else}
  <dialog bind:this={dialog} aria-label={fr ? 'Ma simulation' : 'My simulation'}>
    <header>
      <h2>{fr ? 'Ma simulation' : 'My simulation'}</h2>
      <button aria-label={fr ? 'Fermer' : 'Close'} onclick={() => dialog?.close()}
        ><Mark name="close" /></button
      >
    </header>
    <p>{fr ? 'Disponible jusqu’au ' : 'Available until '}{expiry}</p>
    {#if !record.shared}
      <form
        class="save"
        onsubmit={(e) => {
          e.preventDefault()
          save(name.trim())
          status = fr ? 'Nom enregistré' : 'Name saved'
        }}
      >
        <label
          >{fr ? 'Nom sur cet appareil' : 'Name on this device'}<input
            maxlength="55"
            bind:value={name}
            placeholder={current ? savedName(current, fr) : ''}
          /></label
        >
        <button class="soft" type="submit">{fr ? 'Enregistrer' : 'Save'}</button>
      </form>
    {/if}
    <section>
      <h3>{fr ? 'Partager en lecture seule' : 'Share a read-only replay'}</h3>
      <p>
        {fr
          ? 'Le lien donne accès aux étapes jusqu’à celle-ci. Chaque lecteur peut créer sa propre variante.'
          : 'The link includes all steps up to this one. Readers can fork their own version.'}
      </p>
      <div class="save">
        <input
          readonly
          value={address}
          aria-label={fr ? 'Lien de lecture' : 'Replay link'}
          onclick={(e) => e.currentTarget.select()}
        />
        <button class="soft" onclick={copy}>{fr ? 'Copier' : 'Copy'}</button>
      </div>
      <output>{status}</output>
    </section>
    <section>
      <h3>{fr ? 'Historique' : 'History'}</h3>
      {#each record.steps as step, i (step.ordinal)}
        <button
          class="step"
          aria-current={i === record.index ? 'step' : undefined}
          onclick={() => show(i)}
          ><span>{String(i).padStart(2, '0')}</span>{describeStep(data, i, fr)}<Mark
            name="forward"
            size={15}
          /></button
        >
      {/each}
    </section>
    <section>
      <h3>{$t.simulations.activeEffects}</h3>
      {#each data.effects.filter((e) => e.state !== 'ENDED') as effect (effect)}
        <p>
          {word(effect.kind, fr)} · {nameOf(data, effect.source)} → {effect.targets
            .map((id) => nameOf(data, id))
            .join(', ') || '—'}
        </p>
      {:else}<p>{$t.simulations.noEffects}</p>{/each}
    </section>
    {@render fork()}
  </dialog>
{/if}

<style>
  dialog {
    width: min(480px, 94vw);
    max-height: 88dvh;
    overflow: auto;
    overscroll-behavior: contain;
    margin: auto;
    background: var(--paper);
    color: inherit;
    border: 1px solid var(--seam);
    border-radius: 12px;
    padding: 20px;
  }
  dialog::backdrop {
    background: #010609b8;
    backdrop-filter: blur(4px);
  }
  header,
  .save,
  .step {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  header button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
  }
  .save {
    align-items: end;
    margin-top: 12px;
  }
  .save label {
    flex: 1;
  }
  section {
    margin: 16px 0;
    border-top: 1px solid var(--seam);
    padding-top: 16px;
  }
  section h3 {
    margin-bottom: 8px;
    font-size: 1rem;
  }
  .step {
    justify-content: start;
    min-height: 44px;
    width: 100%;
    font-size: 0.87rem;
  }
  .step span {
    font: 12px var(--font-mono);
  }
  .step[aria-current],
  output {
    color: var(--gold);
  }
  p,
  output {
    font-size: 0.85rem;
    line-height: 1.55;
  }
  p {
    color: var(--quiet);
  }
</style>
