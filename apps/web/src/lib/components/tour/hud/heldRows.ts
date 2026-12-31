import { adriftSolidIds } from '$lib/tour/solidTechniques'
import { dancingSolidIds } from '$lib/tour/techniques/world'
import { SMOKE_FULL } from '$lib/tour/effects'
import { RIPPER_ANT_TURNS } from '$lib/tour/ripper'
import type { Props } from '../tourHatsuHudProps'
import type { Names } from './labels'
import type { Messages } from '$lib/i18n/messages/types'
import type { dialReading } from '$lib/tour/hatsu'
interface Holds extends Names, Pick<Props, 'ship' | 'world' | 'nameOf' | 'sourceOf' | 'heard'> {
  text: Messages['tour']['hatsu']
  dial: ReturnType<typeof dialReading>
  strand: { solidId: string; gauge: string } | null
}
export function heldRows({
  ship,
  world,
  nameOf,
  sourceOf,
  personName,
  heard,
  roomName,
  subjectName,
  pageName,
  dial,
  solidName,
  strand,
  text,
}: Holds) {
  const held = text.holds
  const body = world.body
  const rows: { label: string; value: string }[] = []
  rooms()
  surveillance()
  recordings()
  bookPages()
  observations()
  forecasts()
  curses()
  restrictions()
  equipment()
  music()
  injuries()
  vows()
  beasts()
  constructs()
  bindings()
  objects()
  return rows
  function rooms() {
    if (world.laidOpen) rows.push({ label: held.laidOpen, value: `${ship.spaces.size}` })

    if (world.isolated) {
      rows.push({
        label: held.isolated,
        value: roomName(world.isolated.spaceId),
      })
    }

    if (world.doors.length) {
      rows.push({
        label: held.doors,
        value:
          world.doors.length === 1
            ? `${roomName(world.doors[0])} · ${held.armedLimb}`
            : world.doors.map(roomName).join(' ⇄ '),
      })
    }
  }
  function surveillance() {
    // The insect: where it is and what it was told, and under it the route it
    // has filmed — which is the whole of what the sphere is for, and outlives
    // the insect being called in.
    if (world.eye) {
      rows.push({
        label: held.eye,
        value: `${roomName(world.eye)} · ${text.insect[world.eyeMode ?? 'pilot']}`,
      })
    }
  }
  function recordings() {
    if (world.eyeFilm.length) {
      rows.push({
        label: held.eyeFilm,
        value: [...new Set(world.eyeFilm.map((frame) => frame.spaceId))].map(roomName).join(' → '),
      })
    }

    for (const doll of world.watched) {
      rows.push({
        label: held.watched,
        value: `${roomName(doll.spaceId)} · ${held.visits(doll.visits)}`,
      })
    }

    for (const id of world.emptied) rows.push({ label: held.emptied, value: roomName(id) })

    if (world.dowsing) rows.push({ label: held.dowsing, value: roomName(world.dowsing) })

    if (world.phasing) rows.push({ label: held.phasing, value: '—' })
  }
  function bookPages() {
    if (world.sealed) {
      rows.push({
        label: held.sealed,
        value: held.sealedSenses(world.sealed),
      })
    }

    const book = world.book

    if (book.pages.length)
      rows.push({ label: held.book, value: book.pages.map(pageName).join(', ') })

    if (book.open) rows.push({ label: held.openPage, value: pageName(book.open) })

    if (book.bookmark) rows.push({ label: held.bookmark, value: pageName(book.bookmark) })

    if (book.cards.length)
      rows.push({ label: held.hand, value: book.cards.map(pageName).join(', ') })

    for (const id of book.zetsu) rows.push({ label: held.zetsu, value: roomName(id) })

    if (book.loan) rows.push({ label: held.loan, value: pageName(book.loan) })
  }
  function observations() {
    // A bird that is out is a bird on a clock, so what it is holding is said
    // with the seconds it has left to hold it.
    if (world.owl) {
      rows.push({
        label: held.owl,
        value: `${world.trail.length} · ${text.owl.left(Math.ceil(world.owlLife))}`,
      })
    }
  }
  function forecasts() {
    // And what it brought back stays readable after it has gone: the film in
    // words, for the ten seconds the corner is playing it in pictures.
    if (!world.owl && world.owlFilm.length) {
      rows.push({
        label: held.film,
        value: [...new Set(world.owlFilm.map((frame) => frame.spaceId))].map(roomName).join(' → '),
      })
    }

    if (world.foreseen) rows.push({ label: held.foreseen, value: roomName(world.foreseen.spaceId) })

    if (world.poem.length) {
      rows.push({ label: held.poem, value: world.poem.map(roomName).join(' → ') })
    }

    if (world.dial) {
      rows.push({
        label: held.dial,
        value: dial ? `${roomName(world.dial)} · ${dial.reading}` : roomName(world.dial),
      })
    }
  }
  function curses() {
    for (const drop of world.droplets) {
      rows.push({ label: held.droplets, value: `${roomName(drop.spaceId)} · ${drop.life}` })
    }

    for (const id of world.ninelives) rows.push({ label: held.ninelives, value: roomName(id) })

    if (world.curse) rows.push({ label: held.curse, value: roomName(world.curse.victim) })

    for (const [a, b] of world.souls) {
      rows.push({ label: held.souls, value: `${roomName(a)} ⇄ ${roomName(b)}` })
    }
  }
  function restrictions() {
    // The ledger, which is the ability. It reads while the eyes are red and it
    // goes on reading through the five minutes that follow, because those are
    // part of what was paid rather than a separate event.
    if (world.scarlet) {
      rows.push({
        label: held.scarlet,
        value: `${Math.floor(world.scarlet.by ? world.scarlet.hours : (world.emperorLifeHours ?? world.scarlet.hours))} h${
          world.scarlet.by ? ` · ${personName(world.scarlet.by)}` : ''
        }`,
      })
    }

    if (world.forcedZetsu) {
      rows.push({ label: held.forcedZetsu, value: `${world.forcedZetsu} s` })
    }

    // The true room on the left and what its plate now reads on the right —
    // `roomName` would give the lie on both sides, which is exactly what the
    // corridor sees and exactly what this row is not for.
    for (const [id, sign] of Object.entries(world.signs)) {
      const room = ship.spaces.get(id)
      const plate = ship.spaces.get(sign)
      if (room && plate)
        rows.push({ label: held.sign, value: `${nameOf(room)} → ${nameOf(plate)}` })
    }

    // Everybody else's arm. Phinks walking towards the hunt with his already
    // turning is a gauge on his card rather than on the reader's — see
    // `TourWorld.winding`, which exists because the conduct casts through the
    // same door the visitor does.
    for (const [id, turns] of Object.entries(world.winding)) {
      rows.push({ label: held.arm, value: `${personName(id)} · ${turns} / ${RIPPER_ANT_TURNS}` })
    }
  }
  function equipment() {
    if (body.armed) rows.push({ label: held.armed, value: body.armed })

    if (body.enhance) rows.push({ label: held.enhance, value: `${body.enhance} / 6` })

    if (body.riding) {
      rows.push({
        label: held.riding,
        value: `${body.passengers.map(solidName).join(', ') || '—'}`,
      })
    }

    if (body.eyes !== null) rows.push({ label: held.eyes, value: `${body.eyes.toFixed(2)} m` })

    if (body.projected)
      rows.push({ label: held.projected, value: roomName(body.projected.spaceId) })

    if (body.dance) rows.push({ label: held.dance, value: `${body.dance}` })

    if (body.mimic) rows.push({ label: held.mimic, value: solidName(body.mimic) })

    // The skin mask, which is the only thing the visitor wears that other
    // people were meant to read. Nothing is drawn for it anywhere in the ship —
    // that is the technique — so the panel is where it is legible at all.
    if (body.masked) rows.push({ label: held.masked, value: personName(body.masked) })
  }
  function music() {
    if (body.soothed) rows.push({ label: held.soothed, value: '♪' })

    // Absolute hearing, which is the one reading in the walk that is about a
    // room rather than about a body: how many hearts are in here, and what
    // their aura is doing. Only with the flute down — playing into a room is
    // not listening to it — and `hearing.ts` is what decides that.
    if (heard) {
      rows.push({
        label: held.hearing,
        value: heard.tells.map((tell) => text.hearing[tell](heard.hearts)).join(' · '),
      })
    }

    // What the flute has left behind: which air last came out of it, the rooms
    // still holding a piece, and how much of the ship is dancing to one.
    if (body.playing) {
      rows.push({ label: held.playing, value: text.tunes[body.playing] })
    }

    for (const id of world.flowered) rows.push({ label: held.flowered, value: roomName(id) })

    for (const id of world.scattered) rows.push({ label: held.scattered, value: roomName(id) })

    const dancing = dancingSolidIds(world)

    if (dancing.length) rows.push({ label: held.dancing, value: `${dancing.length}` })
  }
  function injuries() {
    if (body.gilded) rows.push({ label: held.gilded, value: `${body.gilded}` })

    if (body.halo) rows.push({ label: held.halo, value: `${body.halo}` })

    if (body.deduced.length) rows.push({ label: held.deduced, value: `${body.deduced.length}` })

    if (body.injuries) rows.push({ label: held.injuries, value: `${body.injuries}` })

    if (body.availablePain) rows.push({ label: held.availablePain, value: `${body.availablePain}` })

    if (body.packed !== null) rows.push({ label: held.packed, value: held.packedHits(body.packed) })
  }
  function vows() {
    for (const id of world.shut) rows.push({ label: held.shut, value: roomName(id) })

    for (const id of world.guarded) rows.push({ label: held.guarded, value: roomName(id) })

    if (world.pinned) rows.push({ label: held.pinned, value: roomName(world.pinned) })

    for (const vow of Object.values(world.vows)) {
      const subject = subjectName(vow.subjectId)
      const sentence = text.vow.rules(subject, vow.rules[0], vow.rules[1])
      const state = vow.violated ? text.vow.triggered : text.vow.dormant
      rows.push({ label: held.vow, value: `${sentence} · ${state}` })
    }

    if (world.pact) rows.push({ label: held.pact, value: roomName(world.pact) })

    for (const id of world.devouring) rows.push({ label: held.devouring, value: roomName(id) })

    for (const [id, card] of Object.entries(world.cards)) {
      rows.push({ label: held.cards, value: `${roomName(id)} · ${['', '☐', '☒', '✕'][card]}` })
    }
  }
  function beasts() {
    // The Guardian Spirit Beasts: where each of them is, and what it has done
    // so far. The two that leave something on the visitor rather than on a room
    // are further up, with the rest of the body.
    if (world.medusa) {
      rows.push({
        label: held.medusa,
        value: `${roomName(world.medusa)} · ${adriftSolidIds(world).length}`,
      })
    }

    if (world.chimera) rows.push({ label: held.chimera, value: roomName(world.chimera) })

    if (world.toad) rows.push({ label: held.toad, value: roomName(world.toad) })

    if (world.centipede) rows.push({ label: held.centipede, value: roomName(world.centipede) })

    if (world.cat) rows.push({ label: held.cat, value: roomName(world.cat) })

    if (world.dragon) rows.push({ label: held.dragon, value: roomName(world.dragon) })
  }
  function constructs() {
    if (world.wheel) {
      rows.push({
        label: held.wheel,
        value: `${roomName(world.wheel.spaceId)} · ${world.wheel.coin}`,
      })
    }

    if (world.smoke) {
      rows.push({
        label: held.smoke,
        value: `${roomName(world.smoke.spaceId)} · ${world.smoke.filled} / ${SMOKE_FULL}`,
      })
    }

    if (world.menagerie.length) {
      rows.push({ label: held.menagerie, value: `${world.menagerie.length}` })
    }

    for (const id of world.lit) rows.push({ label: held.lit, value: roomName(id) })

    if (world.double) rows.push({ label: held.double, value: roomName(world.double) })

    if (world.trap) rows.push({ label: held.trap, value: roomName(world.trap) })

    for (const id of world.gumTraps) rows.push({ label: held.gumTrap, value: roomName(id) })
  }
  function bindings() {
    if (world.worm) {
      rows.push({
        label: held.worm,
        value: world.worm.b
          ? `${roomName(world.worm.a)} ⇄ ${roomName(world.worm.b)} · ${held.crossings(world.worm.crossings)}`
          : `${roomName(world.worm.a)} · ${held.armed}`,
      })
    }

    if (world.snakes) {
      rows.push({
        label: held.snakes,
        value: `${world.snakes.rooms.length} · ${world.snakes.fed ? '✓' : '—'}`,
      })
    }

    // The filament, and how much of it is drawn out: a gauge rather than a
    // flag, because an elastic that is not measured is drawn as a rope.
    if (strand) {
      rows.push({ label: held.gumStrand, value: solidName(strand.solidId) })
      rows.push({ label: held.gumStretch, value: strand.gauge })
    }

    if (world.pairing) {
      rows.push({
        label: held.solid,
        value: text.solids.pairing(solidName(world.pairing)),
      })
    }
  }
  function objects() {
    if (world.wound) rows.push({ label: held.wound, value: solidName(world.wound) })

    if (world.windup) {
      rows.push({
        label: held.solid,
        value: `${held.windup(world.windup)} / ${RIPPER_ANT_TURNS}`,
      })
    }

    for (const id of Object.keys(world.solids)) {
      if (id === world.pairing) continue
      rows.push({ label: held.solid, value: solidName(id) })
    }

    for (const id of world.dispatches) {
      const space = ship.spaces.get(id)
      rows.push({
        label: held.dispatches,
        value: space ? `${nameOf(space)} — ${sourceOf(space)}` : id,
      })
    }

    // The flock, as a room and a count. The count is the point: one thread of
    // aura per bird is what Gyo shows, so what is being held here is countable
    // and the panel says how many rather than saying "birds".
    if (world.flock) {
      rows.push({ label: held.flock, value: roomName(world.flock.spaceId) })
      rows.push({ label: held.flockThreads(world.flock.birds), value: '' })
    }
  }
}
