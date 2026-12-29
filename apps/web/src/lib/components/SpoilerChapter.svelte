<script lang="ts">
  import { locale, t } from '$lib/i18n'

  let {
    open,
    limit,
    chapters,
  }: {
    open: boolean
    limit: number | null
    chapters: { first: number; last: number } | null
  } = $props()

  const id = $props.id()
  const fr = $derived($locale === 'fr')
  // Keep earlier limits from a synced profile intact, even before the archive begins.
  const first = $derived(Math.min(chapters?.first ?? 0, limit ?? Infinity))
  const last = $derived(chapters?.last)
  let draft = $derived(limit ?? chapters?.first)
  const valid = $derived(
    draft !== undefined && Number.isInteger(draft) && draft >= first && draft <= (last ?? Infinity),
  )
  const position = $derived(valid && draft !== undefined ? draft : (limit ?? first))

  // Discard the draft on close. The native toggle event can arrive after
  // typing has started, so never replace the field when the panel opens.
  $effect(() => {
    if (!open) draft = limit ?? chapters?.first
  })

  function step(delta: number) {
    draft = Math.max(first, Math.min(last ?? Infinity, position + delta))
  }

  function preview() {
    if (!valid) {
      if (!chapters) return fr ? 'Saisissez un numéro de chapitre.' : 'Enter a chapter number.'
      return fr
        ? `Choisissez un chapitre entre ${first} et ${chapters.last}.`
        : `Choose a chapter between ${first} and ${chapters.last}.`
    }
    if (draft === last) {
      return fr ? 'Les prochains chapitres seront masqués.' : 'Future chapters will be hidden.'
    }
    if (draft === limit) {
      return fr
        ? `La suite est masquée dès le chapitre ${position + 1}.`
        : `Spoilers are hidden from chapter ${position + 1} onward.`
    }
    return fr
      ? `La suite sera masquée dès le chapitre ${position + 1}.`
      : `Spoilers will be hidden from chapter ${position + 1} onward.`
  }
</script>

<div class="selection">
  <label for={id}>{$t.layout.spoiler.chapterField}</label>
  <div class="stepper">
    <button
      type="button"
      aria-label={fr ? 'Chapitre précédent' : 'Previous chapter'}
      disabled={valid && position <= first}
      onclick={() => step(-1)}>−</button
    >
    <input
      {id}
      type="number"
      name="chapter"
      inputmode="numeric"
      step="1"
      required
      min={first}
      max={last}
      bind:value={draft}
      onfocus={(event) => event.currentTarget.select()}
      aria-invalid={!valid}
      aria-describedby="{id}-hint"
    />
    <button
      type="button"
      aria-label={fr ? 'Chapitre suivant' : 'Next chapter'}
      disabled={valid && last !== undefined && position >= last}
      onclick={() => step(1)}>+</button
    >
  </div>
  {#if chapters && chapters.last > first}
    <div class="scale">
      <button type="button" onclick={() => (draft = first)}>{first}</button>
      <input
        type="range"
        min={first}
        max={chapters.last}
        step="1"
        aria-label={fr ? 'Choisir un chapitre' : 'Choose a chapter'}
        value={position}
        oninput={(event) => (draft = event.currentTarget.valueAsNumber)}
        style:--progress="{((position - first) / (chapters.last - first)) * 100}%"
      />
      <button type="button" onclick={() => (draft = chapters?.last)}>{chapters.last}</button>
    </div>
  {/if}
  <p id="{id}-hint" aria-live="polite" class:invalid={!valid}>
    <span class="preview">{preview()}</span>
    {#if chapters}
      <span class="bounds">{$t.layout.spoiler.rangeHint(first, chapters.last)}</span>
    {/if}
  </p>
</div>

<style>
  .selection {
    background: var(--chapter-bg, #fff);
    border-radius: 1.1rem;
    padding: 1rem 0.6rem 0.95rem;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  label {
    display: block;
    font: 550 0.9rem/1.35 system-ui;
    color: var(--chapter-muted, #43516a);
  }
  .stepper,
  .scale {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .stepper {
    gap: clamp(0.7rem, 5vw, 1.6rem);
    margin-top: 0.45rem;
  }
  button {
    display: grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 50%;
    cursor: pointer;
    background: var(--chapter-control, #e8f1ff);
    color: var(--chapter-blue, #1556ad);
    padding: 0;
    font: 400 1.65rem/1 system-ui;
  }
  button:disabled {
    color: #8d99aa;
    background: var(--chapter-control, #f1f4f8);
    cursor: default;
  }
  button:enabled:hover {
    background: var(--chapter-control-hover, #d7e8ff);
  }
  input[type='number'] {
    width: 3em;
    min-width: 0;
    padding: 0;
    appearance: textfield;
    background: transparent;
    border: 1px solid transparent;
    border-radius: 0.65rem;
    color: var(--chapter-ink, #142a48);
    font: 650 2.45rem/1.35 system-ui;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.035em;
    text-align: center;
  }
  input[type='number']:is(:focus, :hover) {
    border-color: #bacce5;
  }
  input::-webkit-inner-spin-button,
  input::-webkit-outer-spin-button {
    appearance: none;
    margin: 0;
  }
  .scale {
    gap: 0.25rem;
    margin: 0.25rem 0;
  }
  .scale button {
    background: transparent;
    font: 500 0.8rem/1 system-ui;
    color: var(--chapter-muted, #41526b);
  }
  input[type='range'] {
    flex: 1;
    min-width: 0;
    margin: 0;
    height: 44px;
    cursor: pointer;
    appearance: none;
    background: linear-gradient(
        to right,
        var(--chapter-blue, #2565be) var(--progress),
        var(--chapter-control, #d7e2f1) var(--progress)
      )
      center / 100% 6px no-repeat;
    accent-color: var(--chapter-blue, #195cb8);
  }
  input[type='range']::-webkit-slider-thumb {
    appearance: none;
    width: 20px;
    height: 20px;
    background: var(--chapter-blue, #195cb8);
    border-radius: 50%;
    border: 2px solid white;
    box-shadow: 0 1px 5px #0f428b55;
  }
  input[type='range']::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border: 2px solid white;
    border-radius: 50%;
    background: var(--chapter-blue, #195cb8);
    box-shadow: 0 1px 5px #0f428b55;
  }
  p {
    margin: 0;
    font: 400 0.83rem/1.4 system-ui;
    color: var(--chapter-muted, #475b75);
    text-wrap: balance;
  }
  .invalid {
    color: var(--chapter-warning, #ad2f22);
  }
  .bounds {
    display: none;
  }
  @media (scripting: none) {
    .scale,
    .stepper button,
    .preview {
      display: none;
    }
    .bounds {
      display: inline;
    }
    input[type='number'] {
      border-color: #bacce5;
      margin-bottom: 0.65rem;
    }
  }
</style>
