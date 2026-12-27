// Excerpts without a voyage day stay searchable outside the fixed timing studies.
// An undated call aboard the ship is distinct from a pre-voyage flashback.
export function splitScenes(entries) {
  const rows = new Map(entries)
  const undated = []
  for (const [id, scene] of rows) {
    if (scene.ref !== 'ch-403-unma-phone-call-room-01' || scene.day !== null) continue
    rows.delete(id)
    undated.push({
      ...scene,
      tier: '1',
      lo: 0,
      hi: 86399,
      basis: 'Non daté',
      why: 'Ch. 403, p. 10 hors crédits. Aucun horaire ne relie cet appel au tribunal.',
    })
  }
  return { rows, undated }
}
