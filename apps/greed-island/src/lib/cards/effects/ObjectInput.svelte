<script lang="ts">
  import type { Input } from './play'

  let {
    input,
    cancel,
    apply,
  }: {
    input: { label: string; fields: Input[] }
    cancel: () => void
    apply: (values: { target: string; detail: string }) => void
  } = $props()

  let form = $state<HTMLFormElement>()

  $effect(() => {
    form?.querySelector<HTMLElement>('input, textarea, select')?.focus({ preventScroll: true })
  })

  function submit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    apply({ target: String(values.get('0') ?? ''), detail: String(values.get('1') ?? '') })
  }
</script>

<form bind:this={form} onsubmit={submit} aria-label={input.label}>
  <strong>{input.label}</strong>
  {#each input.fields as field, index (field.label)}
    <label>
      {field.label}
      {#if field.options}
        <select name={String(index)} required>
          <option value="">Choisir</option>
          {#each field.options as option (option.value)}
            <option value={option.value}>{option.label}</option>
          {/each}
        </select>
      {:else if field.multiline}
        <textarea name={String(index)} maxlength="220" placeholder={field.hint ?? ''}></textarea>
      {:else}
        <input name={String(index)} maxlength="220" placeholder={field.hint ?? ''} />
      {/if}
    </label>
  {/each}
  <div>
    <button type="submit">Appliquer</button>
    <button type="button" onclick={cancel}>Annuler</button>
  </div>
</form>

<style>
  form {
    pointer-events: auto;
    display: grid;
    gap: 0.45rem;
    color-scheme: light;
    color: #23332a;
    background: #f0ead8;
    border: 1px solid #a69b7a;
    border-radius: 0.4rem;
    margin-top: 0.4rem;
    padding: 0.65rem;
    max-height: 38vh;
    overflow: auto;
  }
  label {
    display: grid;
    gap: 0.25rem;
  }
  input,
  select,
  textarea,
  button {
    font: inherit;
    color: inherit;
    background: #fff9ec;
    border: 1px solid #aa9b78;
    border-radius: 0.3rem;
    padding: 0.32rem 0.52rem;
    min-width: 0;
  }
  button[type='submit'] {
    background: #27513d;
    color: #fff9ec;
  }
</style>
