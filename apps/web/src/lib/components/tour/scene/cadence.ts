import { coinAt } from '$lib/tour/apparitionPlacement'
import type { SceneSession } from './session'
import type { FrameTime } from './frameLoop'

export function createCadence(
  session: Pick<SceneSession, 'host' | 'time' | 'controls' | 'visitor' | 'levels'>,
) {
  const { host, time, controls, visitor, levels } = session

  function feeding(delta: number) {
    // The fish feed on the clock rather than on a threshold: they are drawn
    // now, and a fish that swims through a coffin and leaves it standing is
    // not eating. What they take is still the pure layer's to decide.
    if (host.options.world.devouring.length) {
      time.sinceBite += delta
      if (time.sinceBite >= time.BITE_SECONDS) {
        time.sinceBite = 0
        host.options.onFish?.()
      }
    } else time.sinceBite = 0

    // The roar runs itself down. Nothing else reads it: the jaws do.
    if (controls.roaring > 0) controls.roaring = Math.max(0, controls.roaring - delta)
  }
  function guardians(delta: number) {
    // The three Guardian Spirit Beasts that go on working after the cast,
    // all on the fish's own clock and for the fish's own reason: what they
    // do is something you stand and watch happen, and a beast that only
    // acted when a key was pressed would be a beast you could win by
    // standing still. What each step takes is the pure layer's to decide.
    if (host.options.world.toad || host.options.world.centipede || host.options.world.smoke) {
      time.sinceBeast += delta
      if (time.sinceBeast >= time.BEAST_SECONDS) {
        time.sinceBeast = 0
        host.options.onBeast?.()
      }
    } else time.sinceBeast = 0
  }
  function coin() {
    // Zhang Lei's coin is taken by walking into it, the way the tunnel is
    // crossed by walking into its mouth: `takenCoin` is the coin the last
    // pickup was made on, held until the visitor steps away from where the
    // next one hangs, or standing beside the wheel would empty it.
    const reached = coinAt(host.options.ship, host.options.world, {
      at: visitor.pointer,
      tierId: visitor.currentTierId,
    })
    if (!reached) time.takenCoin = null
    else if (reached !== time.takenCoin) {
      time.takenCoin = reached
      host.options.onCoin?.(reached)
    }
  }
  function polarity(clock: number, delta: number) {
    // The marks close on each other on a tenth of a second rather than on
    // the frame: what they do is state, and sixty writes a second to a world
    // the whole page reads is a cost with nothing bought by it. How much of
    // a second actually went by goes with it, so a dropped frame slows
    // nothing down.
    time.sincePolarity += delta
    if (time.sincePolarity >= 0.1) {
      host.options.onPolarity?.(clock, time.sincePolarity)
      time.sincePolarity = 0
    }
  }
  function scout(delta: number) {
    // The free bird on the same clock: it sits in a room for a few seconds
    // and then takes a door out of it. Only that bird — the one on the
    // shoulder travels with the walk, and the third stays thrown.
    if (host.options.world.owl && host.options.world.owlMode === 'wander') {
      time.sinceFlight += delta
      if (time.sinceFlight >= time.FLIGHT_SECONDS) {
        time.sinceFlight = 0
        host.options.onOwl?.()
      }
    } else time.sinceFlight = 0

    // And the insect on a clock of its own, which runs only while it is
    // scouting: piloted or filming, it is where the visitor put it and
    // moving it is their business rather than the clock's.
    if (host.options.world.eye && host.options.world.eyeMode === 'scout') {
      time.sinceCrawl += delta
      if (time.sinceCrawl >= time.CRAWL_SECONDS) {
        time.sinceCrawl = 0
        host.options.onScout?.()
      }
    } else time.sinceCrawl = 0
  }
  return ({ delta, clock }: FrameTime) => {
    feeding(delta)
    guardians(delta)
    coin()
    polarity(clock, delta)
    scout(delta)
    // The twenty seconds, counted where the clock is. What that does to the
    // bird is the pure layer's: the walk only says that a second went by.
    if (host.options.world.owl) {
      time.sinceOwlSecond += delta
      if (time.sinceOwlSecond >= 1) {
        time.sinceOwlSecond -= 1
        host.options.onOwlSecond?.()
      }
    } else time.sinceOwlSecond = 0
    levels.film.tick(clock, delta, Boolean(host.options.world.owl))
  }
}
