import { online, fetchMap, problem, type Remote } from './online'
import type { Plan } from './atlas'
import { blank, type Editor } from './editor.svelte'

function changed(before: Remote, info: Remote) {
  return (
    info.revision !== before.revision ||
    info.writable !== before.writable ||
    info.partial !== before.partial ||
    info.owner !== before.owner ||
    info.connected !== before.connected
  )
}
export class Cloud {
  map = $state.raw<Remote | null>(null)
  saving = $state(false)
  loading = $state(false)
  error = $state('')
  get unsaved() {
    return this.editor.dirty
  }
  private sequence = 0
  constructor(
    private editor: Editor,
    private fr: () => boolean,
    private load: (plan: Plan, info: Remote) => void,
  ) {}
  clear() {
    this.sequence++
    this.map = null
    this.loading = this.saving = false
    this.error = ''
  }
  async open(id: string, key?: string) {
    const sequence = ++this.sequence
    this.loading = true
    this.error = ''
    try {
      const data = await fetchMap(id, key)
      if (sequence === this.sequence) this.load(data.plan, data.info)
    } catch (e) {
      if (sequence === this.sequence) this.error = problem(e, this.fr())
    } finally {
      if (sequence === this.sequence) this.loading = false
    }
  }
  async manage(action: 'invite' | 'listMap' | 'delete', enabled = false) {
    const current = this.map
    if (!current?.owner || this.saving) return
    const changes = await online<{ revision: number; editKey?: string }>({
      action,
      id: current.id,
      revision: current.revision,
      enabled,
    })
    if (current !== this.map) return
    if (action === 'delete') {
      this.clear()
      return
    }
    this.map = { ...current, ...changes, ...(action === 'listMap' && { listed: enabled }) }
  }
  async save() {
    const current = this.map
    const editor = this.editor
    if (!current?.writable || this.saving || !editor.dirty) return
    await this.write(current, editor.plan)
    if (this.map?.id === current.id && editor.dirty && !this.error) void this.save()
  }
  private async write(current: Remote, plan: Plan) {
    this.saving = true
    this.error = ''
    try {
      const { revision } = await online<{ revision: number }>({
        action: 'save',
        plan,
        id: current.id,
        key: current.key,
        revision: current.revision,
      })
      if (this.map !== current) return
      this.map = { ...current, revision }
      this.editor.saved = plan
    } catch (e) {
      if (this.map === current) this.error = problem(e, this.fr())
    } finally {
      if (this.map?.id === current.id) this.saving = false
    }
  }
  async refresh() {
    const before = this.map
    if (!before || !this.idle() || this.error) return
    try {
      const { plan, info } = await fetchMap(before.id, before.key)
      if (!this.stillOpen(before)) return
      if (changed(before, info)) this.load(plan, info)
      else this.map = info
    } catch (e) {
      if (!this.stillOpen(before)) return
      if (e === 404) {
        this.editor.reset(blank(this.editor.catalogue.cap))
        this.editor.view(true)
        this.map = null
      }
      this.error = problem(e, this.fr())
    }
  }
  private stillOpen(before: Remote) {
    return this.map === before && this.idle()
  }
  private idle() {
    return (
      !this.saving &&
      !this.loading &&
      !this.editor.dirty &&
      this.editor.time === null &&
      !this.editor.draft.length &&
      !this.editor.items.multiple &&
      !this.editor.moving &&
      !document.hidden &&
      !document.querySelector('dialog:modal, .map-studio :is(input,textarea,select):focus')
    )
  }
}
