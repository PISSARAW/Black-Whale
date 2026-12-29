<script lang="ts">
  import { tick } from 'svelte'
  import { shortName, type Prince, type Royal } from './model'
  import Dossier from './Dossier.svelte'
  import Emblem from './Emblem.svelte'

  let { princes, fr, suffix }: { princes: Prince[]; fr: boolean; suffix: string } = $props()
  let modal: HTMLDialogElement
  let trail = $state<Royal[]>([])
  const person = $derived(trail.at(-1))
  const previous = $derived(trail.at(-2))
  export function open(member: Royal) {
    trail = [member]
    void show()
  }
  async function show() {
    await tick()
    if (!modal.open) modal.showModal()
    modal.scrollTop = 0
    modal.querySelector('h2')?.focus({ preventScroll: true })
  }
  function visit(member: Royal) {
    trail = [...trail, member]
    void show()
  }
  function back() {
    trail = trail.slice(0, -1)
    void show()
  }
  function outside(e: MouseEvent) {
    if (e.target === modal) modal.close()
  }
</script>

<dialog
  class="royal-profile"
  bind:this={modal}
  aria-labelledby="royal-heading"
  onclick={outside}
  onclose={() => (trail = [])}
>
  {#if person}
    <div class="profile-inner">
      <div class="profile-bar">
        {#if previous}
          <button type="button" onclick={back}
            ><Emblem name="back" size={20} />{shortName(previous)}</button
          >
        {:else}
          <span><Emblem name="crown" size={21} />{fr ? 'Conseil royal' : 'Royal council'}</span>
        {/if}
        <button type="button" aria-label={fr ? 'Fermer' : 'Close'} onclick={() => modal.close()}
          ><Emblem name="close" size={24} /></button
        >
      </div>
      <Dossier {person} {princes} {visit} {suffix} {fr} />
    </div>
  {/if}
</dialog>
