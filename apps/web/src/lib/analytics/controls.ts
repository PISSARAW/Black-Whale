import { trackEvent } from './client'

export function recordControl(event: Event) {
  if (!event.isTrusted || !(event.target instanceof Element)) return
  const el = event.target.closest('[data-bw-control]')
  const control = el?.getAttribute('data-bw-control')
  if (
    !el ||
    !control ||
    el.closest('[contenteditable], [data-private], :disabled, [aria-disabled="true"]')
  )
    return
  const choice = el.matches('select,input[type=checkbox],input[type=radio]')
  if (choice !== (event.type === 'change')) return
  trackEvent(choice ? 'control_change' : 'control_click', controlDetails(el, control, choice))
}

function controlDetails(el: Element, control: string, choice: boolean) {
  const data: Record<string, string | number | boolean> = { control, kind: el.localName }
  // Distinguish repeated components without reading their labels, values or URLs.
  const peers = document.querySelectorAll('[data-bw-control="' + CSS.escape(control) + '"]')
  if (peers.length > 1) data.position = Array.prototype.indexOf.call(peers, el) + 1
  if (el instanceof HTMLSelectElement) data.option = el.selectedIndex + 1
  if (choice && el instanceof HTMLInputElement) data.checked = el.checked
  if (el instanceof HTMLAnchorElement) {
    data.destination = el.origin === location.origin ? el.pathname : 'external'
  }
  return data
}
