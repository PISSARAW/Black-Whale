import { NEN_KEYS, nenZoneIndex, ryuDistribution } from '$lib/nen/controls'
import { sceneKeyIsForElsewhere } from '$lib/tour/sceneInput'
import type { SceneSession } from './session'

export function createShortcuts(
  session: Pick<
    SceneSession,
    'host' | 'archery' | 'picking' | 'filaments' | 'visitor' | 'controls'
  >,
) {
  const { host, visitor, picking, filaments, archery } = session
  type Hand = 'first' | 'second' | 'third'
  function selfCast(hand: Hand) {
    return (
      hand === 'second' &&
      host.options.selfCastable &&
      !host.options.hands &&
      !host.options.tunes &&
      !host.options.twoHanded
    )
  }
  function castAt(hand: Hand, self: boolean, action: NonNullable<typeof host.options.onCast>) {
    action(
      self ? null : (picking.facing()?.id ?? null),
      self ? null : (picking.facingSolid()?.id ?? null),
      hand,
    )
  }
  function propel(self: boolean) {
    // The gum turned on its own user is the one cast that moves the visitor
    // rather than the room, so the arc is thrown here and not in `cast`.
    if (host.options.swings || (host.options.propels && self)) filaments.throwThread()
  }
  function cast(hand: 'first' | 'second' | 'third' = 'first') {
    if (host.options.inputDisabled || host.hatsuBlockedByMode()) return
    if (host.options.grimmelActive) {
      archery.shootGrimmel()
      return
    }
    if (host.options.onCast) castAt(hand, false, host.options.onCast)
    if (host.options.swings) filaments.throwThread()
  }

  /**
   * The same cast with the reticle emptied, which is what turns a technique
   * on its own user.
   *
   * Neither the room nor the solid in front goes with it: the walk already
   * tells the rules which room the visitor is standing in, so an empty
   * reticle costs nothing and says the one thing the second hand is for.
   */
  function useHatsu(hand: 'first' | 'second' | 'third') {
    if (host.options.inputDisabled) return
    // The second place on the wheel is a word rather than a cast, under the
    // ones that have something already standing out there to be told.
    if (host.options.orders && hand === 'second') {
      host.options.onOrder?.()
      return
    }
    if (!host.options.onHatsu || host.hatsuBlockedByMode()) return
    if (host.options.grimmelActive) {
      archery.shootGrimmel()
      return
    }
    const self = selfCast(hand)
    castAt(hand, self, host.options.onHatsu)
    propel(self)
  }
  const variantHand = (index: number): 'first' | 'second' | 'third' =>
    index === 2 ? 'third' : index === 1 ? 'second' : 'first'
  let hatsuHoldTimer: number | null = null
  let hatsuPressed = false
  let hatsuCode = NEN_KEYS.hatsu as string

  function initialVariant(event: KeyboardEvent) {
    return event.shiftKey && host.hatsuVariants.length > 1
      ? 1
      : host.options.hands || host.options.world.holding === 'dowsing'
        ? 0
        : host.hud.lastHatsuVariant
  }
  function beginHatsu(event: KeyboardEvent) {
    if (!host.options.onHatsu || host.hatsuBlockedByMode() || event.repeat) return false
    if (
      host.options.modeKeyboard &&
      (hatsuPressed || event.ctrlKey || event.metaKey || event.altKey)
    )
      return false
    hatsuCode = event.code
    hatsuPressed = true
    host.hud.hatsuVariantIndex = initialVariant(event)
    hatsuHoldTimer = window.setTimeout(() => {
      if (hatsuPressed && host.hatsuVariants.length > 1) host.hud.hatsuWheelOpen = true
    }, 260)
    event.preventDefault()
    return true
  }

  function finishHatsu(event: KeyboardEvent) {
    if (event.code !== hatsuCode || !hatsuPressed) return false
    hatsuPressed = false
    if (hatsuHoldTimer !== null) window.clearTimeout(hatsuHoldTimer)
    hatsuHoldTimer = null
    const chosen = Math.min(host.hud.hatsuVariantIndex, host.hatsuVariants.length - 1)
    host.hud.lastHatsuVariant = chosen
    host.hud.hatsuWheelOpen = false
    useHatsu(variantHand(chosen))
    event.preventDefault()
    return true
  }

  // ── Input ────────────────────────────────────
  /** One step to the side, in radians, as the visitor has set it. */
  const snapStep = () => (host.comfort.snapAngle * Math.PI) / 180

  function adjustRyu(amount: number) {
    const zone = host.hud.selectedNenZone
    const weight = Number(host.effectiveNen.ryu[zone] ?? 0.5)
    host.useNen({ type: 'RYU', distribution: ryuDistribution(zone, weight + amount) })
  }
  const actions: Record<string, () => void> = {
    [NEN_KEYS.ten]: () => host.toggleTen(),
    [NEN_KEYS.on]: () =>
      host.useNen({
        type: 'ON',
        on: !host.effectiveNen.on,
        distribution: { hands: 0.45, torso: 0.35, feet: 0.2 },
      }),
    [NEN_KEYS.ren]: () => host.useNen({ type: 'REN' }),
    [NEN_KEYS.zetsu]: () => host.useNen({ type: 'ZETSU' }),
    [NEN_KEYS.gyo]: () => host.useNen({ type: 'GYO', on: !host.effectiveNen.gyo }),
    [NEN_KEYS.in]: () => host.useNen({ type: 'IN', on: !host.effectiveNen.in }),
    [NEN_KEYS.en]: () =>
      host.useNen({ type: 'EN', radius: host.effectiveNen.en ? null : host.hud.selectedEnRadius }),
    [NEN_KEYS.ken]: () => host.useNen({ type: 'KEN', on: !host.effectiveNen.ken }),
    [NEN_KEYS.ko]: () =>
      host.useNen({
        type: 'KO',
        zone: host.effectiveNen.ko === host.hud.selectedNenZone ? null : host.hud.selectedNenZone,
      }),
    [NEN_KEYS.ryuUp]: () => adjustRyu(0.1),
    [NEN_KEYS.ryuDown]: () => adjustRyu(-0.1),
    [NEN_KEYS.action]: () => (host.options.onPhysicalNenAction ?? host.hud.interactWithNen)?.(),
  }
  const useNenShortcut = (event: KeyboardEvent) => {
    if (event.repeat || event.metaKey || event.ctrlKey) return false
    const zoneIndex = nenZoneIndex(event.code)
    const zones = ['head', 'torso', 'hands', 'feet'] as const
    if (zoneIndex !== null) {
      const selected = zones[zoneIndex]
      host.hud.selectedNenZone = selected
      host.useNen({ type: 'RYU', distribution: ryuDistribution(selected, 0.55) })
    } else if (event.code === NEN_KEYS.shu && host.bindings.aimedSolidAt) {
      host.useNen({
        type: 'SHU',
        objectId: host.bindings.aimedSolidAt.id,
        on: !host.effectiveNen.shu.includes(host.bindings.aimedSolidAt.id),
      })
    } else {
      if (!Object.hasOwn(actions, event.code)) return false
      actions[event.code]()
    }
    event.preventDefault()
    return true
  }

  function plainKey(event: KeyboardEvent) {
    return !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey
  }
  function bookShortcut(event: KeyboardEvent) {
    if (
      host.options.onBookShortcut &&
      event.code === 'KeyB' &&
      plainKey(event) &&
      (picking.pointerIsHeld() || event.target === host.canvas) &&
      !host.hatsuBlockedByMode()
    ) {
      host.options.onBookShortcut()
      event.preventDefault()
      return true
    }
    return false
  }
  function openWheel(event: KeyboardEvent) {
    const hatsuKey =
      event.code === NEN_KEYS.hatsu || (host.options.modeKeyboard && event.code === 'KeyL')
    if (host.options.keyboardNen && hatsuKey && beginHatsu(event)) return true
    const wheelZone = nenZoneIndex(event.code)
    if (host.hud.hatsuWheelOpen && wheelZone !== null) {
      if (wheelZone < host.hatsuVariants.length) host.hud.hatsuVariantIndex = wheelZone
      event.preventDefault()
      return true
    }
    return false
  }
  function movementKey(event: KeyboardEvent) {
    visitor.pressed[event.code] = true
    // Space and the arrows scroll the page underneath an engaged pointer.
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault()
    }
    // The arrows turn rather than sidestep: A and D already sidestep, and
    // without this there is no way to look around without a mouse — you
    // would walk the deck facing whichever way you spawned. A snap rather
    // than a glide because a keyboard has no small movement to give, and
    // because a view that jumps is easier on the stomach than one that
    // swings. `repeat` is dropped so a held key does not spin the camera.
    if (
      !host.options.drive &&
      !event.repeat &&
      (event.code === 'ArrowLeft' || event.code === 'ArrowRight')
    ) {
      visitor.yaw += event.code === 'ArrowLeft' ? snapStep() : -snapStep()
    }
  }
  function travelKey(event: KeyboardEvent) {
    if (event.code === 'KeyR' && session.controls.toggleGangway()) {
      event.preventDefault()
      return
    }
    if (event.code === 'KeyE' || event.code === 'Enter') session.controls.takeLink()
  }
  function ignored(event: KeyboardEvent) {
    if (visitor.photographing) return true
    // Tab releases the pointer without leaving fullscreen. Check before
    // focus guards so it works even if another element had focus on entry.
    if (event.code === 'Tab' && document.pointerLockElement === host.canvas) {
      event.preventDefault()
      document.exitPointerLock()
      return true
    }
    if (host.options.inputDisabled || (host.options.modeKeyboard && event.defaultPrevented))
      return true
    if (sceneKeyIsForElsewhere(event, host.canvas)) return true
    return false
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (ignored(event)) return
    if (event.code === 'KeyJ' && plainKey(event)) host.passage.activate()
    if (bookShortcut(event) || openWheel(event)) return
    if (host.options.keyboardNen && useNenShortcut(event)) return
    movementKey(event)
    travelKey(event)
  }
  const onKeyUp = (event: KeyboardEvent) => {
    delete visitor.pressed[event.code]
    if (host.options.keyboardNen) finishHatsu(event)
  }
  return {
    cast,
    useHatsu,
    get hatsuHoldTimer() {
      return hatsuHoldTimer
    },
    snapStep,
    onKeyDown,
    onKeyUp,
  }
}
