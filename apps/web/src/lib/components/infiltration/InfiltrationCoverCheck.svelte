<script lang="ts">
  import { onMount } from 'svelte'
  import { locale, t } from '$lib/i18n'
  import type { Challenge } from '$lib/infiltration/state'
  import type { DialogueOption, DialogueOptionId } from '$lib/infiltration/social/dialogue'

  let {
    challenge,
    options,
    hint,
    onAnswer,
    onReady,
  }: {
    challenge: Challenge
    options: DialogueOption[]
    hint?: string
    onAnswer: (id: DialogueOptionId) => void
    onReady: () => void
  } = $props()

  let dialog: HTMLDialogElement
  onMount(() => {
    if (!dialog?.isConnected || dialog.open) return
    if (document.pointerLockElement) document.exitPointerLock()
    dialog.showModal()
    dialog.querySelector<HTMLElement>('button:enabled')?.focus()
    onReady()
  })
</script>

<dialog
  bind:this={dialog}
  oncancel={(event) => event.preventDefault()}
  aria-labelledby="cover-check-title"
  class="m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto overscroll-contain rounded-md border border-red-500/60 bg-[#160c10] p-4 text-white backdrop:bg-[#130408]/90 sm:p-7"
>
  <p class="text-sm font-bold text-red-300">{$t.infiltration.challenge}</p>
  <h2 id="cover-check-title" class="mt-1 text-2xl font-black">
    {$t.infiltration.witnesses[challenge.witnessId]}
  </h2>
  <p class="mt-2 text-sm text-red-100/80">{hint ?? $t.infiltration.challengePrompt}</p>
  <p class="mt-2 font-mono text-lg tabular-nums text-red-200">
    {Math.ceil(Math.max(0, challenge.left))} s
  </p>

  <div class="mt-4 grid gap-2">
    {#each options as option, index (option.id)}
      <button
        type="button"
        aria-keyshortcuts={String(index + 1)}
        disabled={!option.available}
        onclick={() => onAnswer(option.id)}
        class="min-h-11 rounded border border-red-300/40 px-3 py-2 text-left text-sm hover:bg-red-400/15 disabled:opacity-60"
      >
        <kbd aria-hidden="true" class="mr-1 text-red-300">{index + 1}</kbd>
        {option.label[$locale]}
        {#if option.reason}
          <span class="block text-xs text-red-200">{option.reason[$locale]}</span>
        {/if}
      </button>
    {/each}
  </div>
</dialog>
