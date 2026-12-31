import { trackEvent } from '$lib/analytics/client'
import { playSiteHatsuInteraction } from '$lib/audio/siteHatsuAudio'
import { consumeEmperorTimeHour } from '../hatsuState'
import { runHatsuInteraction } from '../hatsuInteractions'
import { requiresCharacterTarget } from '../siteHatsuTargets'
import type { SiteEffectSession } from './session.svelte'
import type { EffectTargets } from './targets'

export function mountSiteEffects(
  state: SiteEffectSession,
  targets: EffectTargets,
  dispose: () => void,
) {
  function interact(event: MouseEvent) {
    const eventElement = event.target as Element
    if (state.puppetExecuting) return
    if (!state.profile || eventElement.closest('[data-hatsu-ui], [data-hatsu-pass]')) return
    state.interactionTracked = false
    trackEvent('hatsu_attempt', { hatsu: state.profile.id, kind: state.profile.kind })
    playSiteHatsuInteraction(state.profile.id, state.profile.kind)
    if (handleSpecialTarget(event, eventElement)) return
    interactWithTarget(event, eventElement)
  }

  function handleSpecialTarget(event: MouseEvent, eventElement: Element) {
    if (state.profile.kind === 'elastic' && state.bungeeFilterActive) return true
    if (state.profile.kind === 'guardian') {
      targets.recordGuardianEvent(event, eventElement)
      return true
    }
    if (state.profile.kind === 'capture') return targets.interactWithCuldcept(event, eventElement)
    if (state.profile.kind === 'arrow') return targets.interactWithArrow(event, eventElement)
    return false
  }

  function interactWithTarget(event: MouseEvent, eventElement: Element) {
    const requiresCharacter = requiresCharacterTarget(state.profile.kind)
    const target = requiresCharacter
      ? eventElement.closest<HTMLElement>('[data-hatsu-character]')
      : eventElement.closest<HTMLElement>(
          'a, button, article, section, li, [role="button"], h1, h2, h3, p',
        )
    if (!target) {
      // Character-bound techniques only have targets on the ship map. Saying so
      // beats swallowing the click with no explanation.
      if (requiresCharacter) state.status = state.profile.instruction
      return
    }
    // Navigation remains usable while a Hatsu is active. Ordinary page
    // targets are captured by the technique instead of firing their action.
    if (!target.closest('nav')) {
      event.preventDefault()
      event.stopPropagation()
    }
    const rect = target.getBoundingClientRect()
    const x = Math.max(rect.left, Math.min(event.clientX, rect.right))
    const y = Math.max(rect.top, Math.min(event.clientY, rect.bottom))
    const label = state.targetLabel(target)

    const args = { event, target, x, y, label }
    if (runHatsuInteraction(state, args)) return
    if (state.profile.kind === 'elastic') return targets.selectBungeeTarget(target, { x, y }, label)
    if (state.profile.kind === 'inherit') return targets.registerInheritance(args)
    state.status = `${state.profile.action} · ${label || 'target acquired'}`
    state.addPoint({ x, y }, label)
  }

  function updateOrigin() {
    if (
      state.profile &&
      ['elastic', 'chain-rule', 'chain-bind', 'control', 'arrow', 'stitch'].includes(
        state.profile.kind,
      )
    ) {
      if (state.points.length === 0) {
        const ownerSlug = state.profile.owner.toLowerCase().replace(/\s+/g, '-')
        const userElement =
          document.querySelector(`[data-hatsu-character="${ownerSlug}"]`) ||
          document.querySelector(`[data-hatsu-character-name="${state.profile.owner}"]`)
        if (userElement) {
          const rect = userElement.getBoundingClientRect()
          state.userOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        } else {
          state.userOrigin = null
        }
      } else {
        state.userOrigin = null
      }
    }
  }

  function trackDowsing(event: PointerEvent) {
    if (state.profile?.kind === 'dowsing' && state.points.length === 0) {
      const nearby = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('a,button,article,section,[role="button"]')
      if (nearby && !nearby.closest('[data-hatsu-ui], [data-hatsu-pass]')) {
        const rect = nearby.getBoundingClientRect()
        const distance = Math.hypot(
          event.clientX - (rect.left + rect.width / 2),
          event.clientY - (rect.top + rect.height / 2),
        )
        state.dowsingSignal = Math.max(0, Math.round(100 - distance / 3))
        state.status = `Pendulum tracking ${state.targetLabel(nearby)} · signal ${state.dowsingSignal}%`
      }
    }
  }

  function trackScout(event: PointerEvent) {
    if (state.profile?.kind === 'scout' && state.points.length === 0) {
      const auras = document
        .elementsFromPoint(event.clientX, event.clientY)
        .filter((element) => element.closest('[data-hatsu-character]')).length
      state.status = `Little Eye remote feed · ${auras} aura signature${auras === 1 ? '' : 's'} under cursor`
    }
  }

  function moveSelected(event: PointerEvent) {
    if (state.profile?.kind === 'needle' || state.profile?.kind === 'animate') {
      state.selectedElements.forEach((element, index) => {
        if (!element.isConnected) return
        const rect = element.getBoundingClientRect()
        const strength = state.profile.kind === 'needle' ? 0.22 : 0.08
        state.applyTransform(
          element,
          `translate(${(event.clientX - rect.left) * strength}px, ${(event.clientY - rect.top) * strength + index * 3}px)`,
        )
      })
    }
  }

  function checkTraining(event: PointerEvent) {
    if (state.profile?.kind === 'training-shot' && state.trainingTarget) {
      const distance = Math.hypot(
        event.clientX - state.trainingOrigin.x,
        event.clientY - state.trainingOrigin.y,
      )
      if (distance > 12) {
        state.trainingTarget.classList.add('hatsu-zetsu-broken')
        state.trainingTarget.style.pointerEvents = 'auto'
        state.trainingTarget = null
        state.status = 'Aura leaked · Zetsu broken before impact, so the sealed site action escaped'
      }
    }
  }

  const move = (event: PointerEvent) => {
    if (
      !state.profile ||
      (event.target as Element)?.closest?.('[data-hatsu-ui], [data-hatsu-pass]')
    )
      return
    state.cursor = { x: event.clientX, y: event.clientY }
    updateOrigin()
    trackDowsing(event)
    trackScout(event)
    moveSelected(event)
    checkTraining(event)
    state.dom.captureStyleWrites()
  }
  const click = (event: MouseEvent) => {
    interact(event)
    state.dom.captureStyleWrites()
  }
  const timer = window.setInterval(() => {
    if (!state.profile) return
    state.seconds += 1
    if (state.profile.kind === 'scarlet') consumeEmperorTimeHour()
  }, 1000)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('click', click, true)
  window.addEventListener('contextmenu', targets.placePortal, true)
  return () => {
    clearInterval(timer)
    dispose()
    window.removeEventListener('pointermove', move)
    window.removeEventListener('click', click, true)
    window.removeEventListener('contextmenu', targets.placePortal, true)
  }
}
