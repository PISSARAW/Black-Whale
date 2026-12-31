import { latencyWindow } from './latency'
import { get, writable } from 'svelte/store'
import { decodePvpView } from './clientView'
export { decodePvpView } from './clientView'
import { createPvpPrediction } from './prediction'
import { createSnapshotStream } from './snapshotStream'
import { createInputPipeline } from './inputPipeline'
import { createPvpControlGate } from './controlGate'
import { readPvpInputReceipt } from './inputReceipt'
import type { FightVisualPrediction } from '../fightVisualPrediction'
import { PVP_RULESET, pvpSessionKey, type PvpCommand, type PvpSession, type PvpView } from './types'
import type { FightState } from '@black-whale/clash/types'
import { rankingToken } from '../career/ranking'
import { recordOnlineCareer } from '../career/online'
import { createBrowserRollback, openBrowserRollback } from './rollback/browserClient'
import type { ExperimentalRollbackStart } from './rollback/experimental'

interface ClientState {
  neutralRequired: boolean
  view: PvpView | null
  state: FightState | null
  rollbackState: FightState | null
  connection: 'connecting' | 'connected' | 'reconnecting' | 'diverged' | 'error' | 'version'
  ping: number | null
  jitter: number | null
  error: string
}
interface ClientOptions {
  matchId: string
  endpoint: string
  invitation?: string
  fetch: typeof fetch
  storage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  now?: () => number
}
export function createPvpClient(options: ClientOptions) {
  const store = writable<ClientState>({
    neutralRequired: false,
    view: null,
    state: null,
    rollbackState: null,
    connection: 'connecting',
    ping: null,
    jitter: null,
    error: '',
  })
  const visuals = writable<FightVisualPrediction | null>(null)
  let samples: number[] = []
  const clock = options.now ?? (() => performance.now())
  const transport = options.fetch
  let token = options.storage?.getItem(pvpSessionKey(options.matchId)) ?? ''
  const rollback = createBrowserRollback({
    start: async (epoch) => {
      const separator = options.endpoint.includes('?') ? '&' : '?'
      return (await request(
        undefined,
        undefined,
        `${separator}rollback=${epoch}`,
      )) as ExperimentalRollbackStart
    },
    connect: (epoch) => openBrowserRollback(options.matchId, token, epoch),
    now: clock,
  })
  const prediction = createPvpPrediction(clock)
  const controls = createPvpControlGate()
  let stopped = false
  let acceptedAt = 0
  let polledAt = -Infinity
  const pipeline = createInputPipeline({
    now: clock,
    send: async (packets, signal) => {
      const receipt = await request(
        {
          kind: 'inputs',
          round: get(store).state?.roundNumber,
          inputEpoch: get(store).view?.inputEpoch,
          packets,
        },
        signal,
      )
      acceptReceipt(receipt)
    },
    sent: (packet, ids) => prediction.sent(packet, ids),
    failed: inputFailure,
  })
  const authHeaders = () => ({
    authorization: `Bearer ${token}`,
    'x-clash-profile': rankingToken(),
  })
  const stream = createSnapshotStream({
    endpoint: options.endpoint,
    fetch: transport,
    headers: authHeaders,
    accept,
    failed: streamFailure,
    now: clock,
  })
  async function request(body?: unknown, signal?: AbortSignal, suffix = ''): Promise<unknown> {
    const start = clock()
    const response = await transport(options.endpoint + suffix, {
      method: body ? 'POST' : 'GET',
      cache: 'no-store',
      headers: {
        'content-type': 'application/json',
        ...authHeaders(),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(2500)])
        : AbortSignal.timeout(2500),
    })
    const value = await response.json()
    signal?.throwIfAborted()
    if (!response.ok) throw Error(value.error ?? `HTTP_${response.status}`)
    if (!stopped) {
      const quality = latencyWindow(samples, Math.max(0, clock() - start))
      samples = quality.samples
      store.update((current) => ({ ...current, ping: quality.median, jitter: quality.jitter }))
    }
    return value
  }
  function validEnvelope(view: PvpView, current: ClientState) {
    if (view.matchId !== options.matchId) throw Error('DIVERGED')
    if (!current.view) return true
    if (view.revision <= current.view.revision) return false
    if (
      view.side !== current.view.side ||
      view.tick < current.view.tick ||
      view.inputEpoch < current.view.inputEpoch
    )
      throw Error('DIVERGED')
    return true
  }
  function acceptReceipt(value: unknown) {
    const current = get(store)
    if (!current.view || !current.state) throw Error('DIVERGED')
    const sequence = readPvpInputReceipt(value, {
      matchId: options.matchId,
      side: current.view.side,
      inputEpoch: current.view.inputEpoch,
      round: current.state.roundNumber,
      nextSequence: pipeline.stats.nextSequence,
    })
    if (sequence !== null) pipeline.acknowledge(sequence)
  }
  function reconcile(state: FightState, view: PvpView) {
    const previous = get(store).view
    if (
      controls.accept(
        view.inputEpoch,
        previous?.status === 'playing' || previous?.status === 'interrupted',
      )
    ) {
      pipeline.reset(view.nextSequence)
      prediction.clear()
    }
    if (view.rollback) {
      rollback.synchronize(view)
      return
    }
    if (view.status === 'playing') {
      if (get(store).state?.roundNumber !== state.roundNumber) pipeline.reset(view.nextSequence)
      pipeline.acknowledge(view.nextSequence)
      prediction.accept(state, view)
      return
    }
    prediction.clear()
    pipeline.reset(view.nextSequence)
  }
  function accept(view: PvpView) {
    if (stopped) return
    const current = get(store)
    const state = validatedState(view)
    if (!validEnvelope(view, current)) return
    acceptedAt = clock()
    reconcile(state, view)
    visuals.set(prediction.current)
    store.update((value) => ({
      ...value,
      view,
      state,
      rollbackState:
        view.status === 'playing' && view.rollback?.epoch === value.view?.rollback?.epoch
          ? value.rollbackState
          : null,
      connection: 'connected',
      neutralRequired: controls.blocked,
      error: '',
    }))
    if (!view.rollback) recordOnlineCareer(view)
    if (['finished', 'abandoned'].includes(view.status)) stream.stop()
  }
  function streamFailure(error: unknown) {
    const code = error instanceof Error ? error.message : 'NETWORK'
    if (['DIVERGED', 'VERSION'].includes(code) || clock() - acceptedAt > 250) failure(error)
  }
  function failure(error: unknown) {
    if (stopped) return
    const message = error instanceof Error ? error.message : 'NETWORK'
    const connection = errorConnection(message)
    if (connection === 'reconnecting' && stream.connected && clock() - acceptedAt < 250) return
    prediction.clear()
    if (['diverged', 'version', 'error'].includes(connection)) {
      pipeline.reset(get(store).view?.nextSequence ?? 0)
      stream.stop()
    }
    visuals.set(null)
    samples = []
    store.update((current) => ({
      ...current,
      ping: null,
      jitter: null,
      connection,
      error: message,
    }))
  }
  function inputFailure(error: unknown) {
    const code = error instanceof Error ? error.message : ''
    if (['SEQUENCE', 'NOT_PLAYING', 'BUSY', 'STALE_INPUT'].includes(code)) {
      // Keep immutable unreceived commands: a view reconciles any accepted prefix.
      void refresh()
      return
    }
    failure(error)
  }
  function refresh() {
    if (inFlight) return inFlight
    polledAt = clock()
    return exclusive(async () => accept((await request()) as PvpView))
  }
  function needsPolling(current: ClientState) {
    return !stream.connected || current.connection !== 'connected' || clock() - acceptedAt > 250
  }
  let inFlight: Promise<void> | null = null
  function controlledInput(value: number) {
    const blocked = controls.blocked
    const input = controls.input(value)
    if (blocked !== controls.blocked)
      store.update((current) => ({ ...current, neutralRequired: controls.blocked }))
    return input
  }
  function exclusive(action: () => Promise<void>): Promise<void> {
    if (stopped) return Promise.resolve()
    if (inFlight) return inFlight.then(() => exclusive(action))
    inFlight = action()
      .catch(failure)
      .finally(() => {
        inFlight = null
      })
    return inFlight
  }

  function pumpClassic(input: number, current: ClientState) {
    if (current.connection !== 'diverged') stream.start()
    const playing = current.view?.status === 'playing'
    if (current.connection === 'connected' && playing) void pipeline.send(controlledInput(input))
    const interval = playing ? 100 : 250
    if (needsPolling(current) && clock() - polledAt >= interval) void refresh()
  }

  const api = {
    subscribe: store.subscribe,
    get visualPrediction() {
      return get(visuals)
    },
    queue(command: PvpCommand) {
      if (controls.blocked) return
      const current = get(store)
      if (current.connection !== 'connected' || current.view?.status !== 'playing') return
      const intent = { ...command }
      if (current.view.rollback) rollback.queue(intent)
      else pipeline.queue(intent, () => prediction.command(intent))
    },
    release() {
      pipeline.release()
      rollback.release()
      prediction.clear()
      visuals.set(null)
    },
    advance(dt: number, input: number) {
      const current = get(store)
      if (stopped || current.connection !== 'connected' || current.view?.status !== 'playing')
        return
      const controlled = controlledInput(input)
      if (current.view.rollback) {
        const rollbackState = rollback.advance(dt, controlled)
        if (rollbackState) store.update((latest) => ({ ...latest, rollbackState }))
      } else visuals.set(prediction.advance(dt, controlled))
    },
    pump(input: number) {
      const current = get(store)
      if (stopped || terminalConnection(current) || !current.view) return
      if (current.view.rollback) {
        if (clock() - polledAt >= 250) void refresh()
        return
      }
      pumpClassic(input, current)
    },
    get predictionStats() {
      return {
        ...prediction.stats,
        neutralRequired: controls.blocked,
        streaming: stream.connected,
        transport: pipeline.stats,
      }
    },
    join() {
      return exclusive(async () => {
        if (!token) {
          const session = (await request({
            kind: 'join',
            ruleset: PVP_RULESET,
            invitation: options.invitation ?? '',
          })) as PvpSession
          token = session.token
          options.storage?.setItem(pvpSessionKey(options.matchId), token)
        }
        accept((await request()) as PvpView)
      })
    },
    ready() {
      return exclusive(async () => {
        const view = get(store).view
        if (view)
          accept(
            (await request({
              kind: 'ready',
              ruleset: PVP_RULESET,
              configHash: view.configHash,
            })) as PvpView,
          )
      })
    },
    step(input: number) {
      return exclusive(async () => {
        const current = get(store)
        if (terminalConnection(current)) return
        if (
          !current.view?.rollback &&
          current.view?.status === 'playing' &&
          current.connection !== 'diverged'
        )
          await pipeline.send(controlledInput(input), true)
        if (!stream.connected || current.connection !== 'connected')
          accept((await request()) as PvpView)
      })
    },
    leave() {
      return exclusive(async () => {
        await request({ kind: 'leave' })
        stopped = true
        rollback.close()
        stream.stop()
        prediction.clear()
        visuals.set(null)
        pipeline.stop()
        store.update((current) => ({
          ...current,
          view: current.view ? { ...current.view, status: 'abandoned' } : null,
        }))
      })
    },
    stop() {
      stopped = true
      rollback.close()
      pipeline.stop()
      prediction.clear()
      visuals.set(null)
      stream.stop()
    },
  }
  return api
}
function terminalConnection(current: ClientState) {
  return (
    ['version', 'error'].includes(current.connection) ||
    ['finished', 'abandoned'].includes(current.view?.status ?? '')
  )
}
function errorConnection(message: string): ClientState['connection'] {
  if (message === 'VERSION') return 'version'
  if (message === 'DIVERGED') return 'diverged'
  if (['FULL', 'UNAUTHORIZED', 'NOT_FOUND', 'INVITATION', 'READING_LIMIT'].includes(message))
    return 'error'
  return 'reconnecting'
}
export type PvpClient = ReturnType<typeof createPvpClient>

function validatedState(view: PvpView) {
  try {
    return decodePvpView(view)
  } catch (error) {
    if (error instanceof Error && error.message === 'VERSION') throw error
    throw Error('DIVERGED')
  }
}
