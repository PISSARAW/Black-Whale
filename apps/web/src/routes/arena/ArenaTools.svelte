<script lang="ts">
  import ArenaIntel from './ArenaIntel.svelte'
  import { predict, type Notebook } from '$lib/arena/notebook'
  import { CAMERA_DEFAULTS, CAMERA_KEY, type CameraSettings } from '$lib/arena/drive'
  import { safeStorageSet } from '$lib/arena/storage'

  import { locale, t } from '$lib/i18n'
  import type { ControlCommand } from '$lib/fighting/fightInputBindings'
  let {
    book = $bindable(),
    clashKey,
    activeGroup,
    panel,
    toggle,
    french,
    settings = $bindable(),
    help,
  }: {
    book: Notebook
    clashKey: (command: ControlCommand) => string
    activeGroup: string | null
    panel: string | null
    toggle: (panel: 'map' | 'keys' | 'status' | 'camera') => void
    french: boolean
    settings: CameraSettings
    help: () => void
  } = $props()
  let dialog: HTMLDialogElement
  const title = $derived(french ? 'Caméra et déplacements' : 'Camera and movement')
  $effect(() => {
    if (panel === 'camera') dialog.showModal()
    else dialog.close()
  })
  $effect(() => {
    if (panel === 'camera') safeStorageSet(localStorage, CAMERA_KEY, JSON.stringify(settings))
  })
</script>

<nav class="arena-tools" aria-label={french ? "Outils de l'arène" : 'Arena tools'}>
  <button type="button" aria-pressed={panel === 'map'} onclick={() => toggle('map')}>
    <span aria-hidden="true">▱</span><b>{french ? 'Plan' : 'Map'}</b>
  </button>
  <button
    type="button"
    data-intel-count={book.total}
    aria-label={french ? 'Duel et Hatsu adverse' : 'Status and opponent Hatsu'}
    aria-pressed={panel === 'status'}
    onclick={() => toggle('status')}
  >
    <span aria-hidden="true">◫</span><b>{french ? 'Duel' : 'Status'}</b>
  </button>
  <button type="button" aria-pressed={panel === 'keys'} onclick={() => toggle('keys')}>
    <span aria-hidden="true">⌨</span><b>{french ? 'Touches' : 'Keys'}</b>
  </button>
  <button type="button" onclick={help}>
    <span aria-hidden="true">?</span><b>{french ? 'Aide' : 'Help'}</b>
  </button>
  <button
    type="button"
    class="view-button"
    aria-label={title}
    {title}
    aria-expanded={panel === 'camera'}
    onclick={() => toggle('camera')}
  >
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      aria-hidden="true"
    >
      <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" /><circle cx="12" cy="12" r="4" />
    </svg>
  </button>
</nav>
{#if panel === 'status'}
  <ArenaIntel
    {book}
    choose={(choice) => (book = predict(book, choice))}
    {french}
    close={() => toggle('status')}
  />
{/if}
{#if panel === 'keys'}
  <div class="combat-keys" aria-label={$t.arena.keys.label}>
    <span class:active={activeGroup === 'strike'}
      ><kbd>{clashKey('playerLight')}</kbd>{$locale === 'fr' ? 'Léger' : 'Light'}</span
    >
    <span class:active={activeGroup === 'strike'}
      ><kbd>{clashKey('playerHeavy')}</kbd>{$locale === 'fr' ? 'Lourd' : 'Heavy'}</span
    >
    <span class:active={activeGroup === 'strike'}
      ><kbd>{clashKey('playerSpecial')}</kbd>{$locale === 'fr' ? 'Spécial' : 'Special'}</span
    >
    <span><kbd>{clashKey('playerThrow')}</kbd>{$locale === 'fr' ? 'Projection' : 'Throw'}</span>
    <span><kbd>{clashKey('playerFinisher')}</kbd>{$locale === 'fr' ? 'Ultime' : 'Finisher'}</span>
    <span><kbd>{clashKey('playerGuard')}</kbd>{$t.arena.action.guard}</span>
    <span class:active={activeGroup === 'mode'}><kbd>{clashKey('playerAura')}</kbd>Aura</span>
    <span><kbd>{clashKey('playerOn')}</kbd>On</span>
    <span><kbd>{clashKey('playerNen')} + J/K/L/I/H</kbd>Nen</span>
    <span class:active={activeGroup === 'hatsu'}><kbd>{clashKey('playerContext')}</kbd>Hatsu</span>
    <span><kbd>X</kbd>{$locale === 'fr' ? 'Saut' : 'Jump'}</span>
    <span><kbd>R</kbd>{$locale === 'fr' ? 'Esquive' : 'Evade'}</span>
    <span><kbd>F</kbd>{$locale === 'fr' ? 'Ruée' : 'Rush'}</span>
    <span><kbd>{clashKey('pause')}</kbd>Pause</span>
  </div>
{/if}
<dialog
  bind:this={dialog}
  aria-label={title}
  oncancel={(event) => {
    event.preventDefault()
    toggle('camera')
  }}
>
  <h2>{title}</h2>
  <div class="modes">
    <button aria-pressed={!settings.free} onclick={() => (settings.free = false)}
      >{french ? 'Épaule · suivi' : 'Shoulder · lock'}</button
    >
    <button aria-pressed={settings.free} onclick={() => (settings.free = true)}
      >{french ? 'Première personne' : 'First person'}</button
    >
  </div>
  <p>
    {settings.free
      ? french
        ? 'Vise librement avec la souris ou en glissant sur la scène.'
        : 'Aim with the mouse or swipe across the scene.'
      : french
        ? 'La caméra suit ton adversaire tant qu’il reste visible.'
        : 'The camera follows your opponent while in sight.'}
  </p>
  <label
    >{french ? 'Champ de vision' : 'Field of view'} <output>{settings.fov}°</output>
    <input type="range" min="55" max="100" step="1" bind:value={settings.fov} />
  </label>
  <label
    >{french ? 'Sensibilité' : 'Sensitivity'} <output>×{settings.sensitivity.toFixed(2)}</output>
    <input type="range" min=".25" max="2.5" step=".05" bind:value={settings.sensitivity} />
  </label>
  <label
    ><input type="checkbox" bind:checked={settings.steady} />
    {french ? 'Limiter les secousses' : 'Reduce camera shake'}</label
  >
  <p>
    {french
      ? 'Oriente le stick ou maintiens une direction pour sauter ou esquiver de ce côté.'
      : 'Tilt the stick or hold a direction to jump or evade that way.'}
  </p>
  <footer>
    <button onclick={() => (settings = { ...CAMERA_DEFAULTS })}
      >{french ? 'Réinitialiser' : 'Reset'}</button
    >
    <button class="resume" onclick={() => toggle('camera')}
      >{french ? 'Reprendre' : 'Resume'}</button
    >
  </footer>
</dialog>

<style>
  button[data-intel-count]:not([data-intel-count='0']) {
    position: relative;
  }
  button[data-intel-count]:not([data-intel-count='0'])::after {
    content: attr(data-intel-count);
    position: absolute;
    top: -0.4rem;
    right: -0.35rem;
    color: #09221e;
    background: #a6e8d2;
    padding: 0 0.25rem;
    border-radius: 0.5rem;
    font: bold 0.7rem/1rem system-ui;
  }
  dialog {
    color: #faffff;
    background: #0b161e;
    border: 1px solid #405463;
    border-top: 3px solid #ffd700;
    width: min(92vw, 28rem);
    max-height: 90dvh;
    margin: auto;
    padding: 1.2rem;
    overflow: auto;
  }
  dialog::backdrop {
    background: #03070bba;
  }
  h2 {
    font-size: 1.4rem;
    margin: 0 0 1rem;
  }
  .modes,
  footer {
    display: flex;
    gap: 0.5rem;
  }
  dialog button {
    flex: 1;
    min-height: 44px;
    padding: 0.45rem;
    border: 1px solid #475b67;
    font-weight: 700;
    cursor: pointer;
  }
  dialog button[aria-pressed='true'] {
    border-color: #ffd700;
    color: #ffd700;
    background: #ffd70012;
  }
  .resume {
    background: #ffd700;
    color: #101318;
  }
  p {
    color: #bcd0da;
    font-size: 0.9rem;
    line-height: 1.45;
    margin: 0.8rem 0;
  }
  label {
    display: block;
    margin-top: 0.7rem;
  }
  output {
    float: right;
    color: #ffd700;
  }
  input {
    accent-color: #ffd700;
  }
  input[type='range'] {
    display: block;
    width: 100%;
    height: 2rem;
  }
  .arena-tools button.view-button {
    width: 44px;
    height: 44px;
    color: #ffdf62;
  }
</style>
