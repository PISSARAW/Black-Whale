import assert from 'node:assert/strict'

// Piece counts for stand-alone bases and terrain sections replaced by the island.
// The inventory keeps the individual source signatures, including these pieces.
const terrainPieces = {
  shiso: 2,
  'foret-antokiba-masadora': 2,
  'zone-rocheuse': 1,
  'galerie-entrainement': 1,
  'lac-de-masadora': 7,
  'rive-tsezguerra': 4,
  'etapes-annoncees': 3,
  'paroi-entrainement': 1,
  'campement-biscuit': 2,
  'lisiere-masadora': 2,
  'foret-loups': 2,
  'clairiere-abengane': 2,
  'fontaine-soufrabi': 1,
  'rive-hisoka': 9,
  'poste-goreinu': 3,
  'foret-poursuite': 2,
  'sites-des-duels': 4,
  'terrain-quiz': 1,
  'promontoire-ging': 1,
  'salle-eta': 1,
  'caveau-riquewihr': 1,
  'wig-and-pen': 1,
  amandine: 1,
  'phare-razor': 3,
  'bar-bopobo': 1,
  'poissonnerie-soufrabi': 2,
  'chateau-limeiro': 3,
  'grotte-dieu-mer': 6,
}

// These source pieces are replaced collectively by playable buildings, interiors,
// or terrain. Counts are reviewed per model and exclude the named fixtures below.
const worldReplacementPieces = {
  antokiba: 602,
  rubicuta: 20,
  'village-des-faux-bandits': 116,
  masadora: 113,
  'port-de-sortie': 239,
  bunzen: 148,
  dorias: 163,
  soufrabi: 222,
  aiai: 280,
  limeiro: 305,
  'place-concours-antokiba': 43,
  'terrasse-rubicuta': 205,
  'abris-coniques': 32,
  'bourg-abandonne': 363,
  'berge-masadora': 39,
  'parvis-masadora': 109,
  'entree-bunzen': 13,
  'lisiere-aiai': 43,
  'plage-biscuit-bara': 59,
  'hameau-killua-sub': 307,
  'tourelles-dorias': 367,
  'salon-goreinu': 712,
  'comptoir-antokiba': 187,
  'comptoir-masadora': 168,
  'bureau-quai-tour-elena': 29,
  'approche-aiai': 151,
  'repaire-nickes': 141,
}

const adaptedFixtures = {
  'bureau-quai-tour-elena': {
    name: 'Mur, parement et trois anneaux du terminal',
    count: 5,
    matches: ({ name }) => name === 'Mur, parement et trois anneaux du terminal',
  },
  'salle-eta': {
    name: 'Salle d’Eta et palier jouables',
    count: 5,
    matches: ({ geometry }) => geometry === 'CylinderGeometry' || geometry === 'ExtrudeGeometry',
  },
}

export function auditReferenceCoverage(source, comparison, scene) {
  const adapted = adaptedFixtures[source]
  const replaced = worldReplacementPieces[source]
  const summary = {
    identiques: comparison.matchedPieces,
    adaptees: 0,
    reconstruites: 0,
    terrain: 0,
    annotations: 0,
  }
  const pieces = comparison.unmatched.map((piece) => {
    const annotation = source === 'poste-goreinu' && piece.name === 'Ligne de vue vers Shiso'
    if (annotation) {
      summary.annotations += piece.instances
      return { ...piece, statut: 'annotation', monde: 'Orientation de la longue-vue vers la tour' }
    }
    if (adapted?.matches(piece)) {
      summary.adaptees += piece.instances
      return { ...piece, statut: 'adaptée', monde: adapted.name }
    }
    if (replaced !== undefined) {
      summary.reconstruites += piece.instances
      return {
        ...piece,
        statut: 'reconstruite',
        monde: 'Éléments réintégrés dans le monde jouable',
      }
    }
    summary.terrain += piece.instances
    return {
      ...piece,
      statut: 'terrain',
      monde: 'Terrain, dallage ou surface d’eau du monde principal',
    }
  })

  assert.equal(
    summary.terrain,
    terrainPieces[source] ?? 0,
    `Écart de terrain à examiner pour ${source}`,
  )
  assert.equal(summary.reconstruites, replaced ?? 0, `Reconstruction à examiner pour ${source}`)
  assert.equal(summary.annotations, source === 'poste-goreinu' ? 1 : 0)
  if (adapted) {
    assert.equal(summary.adaptees, adapted.count, `Adaptation à vérifier pour ${source}`)
    const fixture = scene.getObjectByName(adapted.name)
    assert(fixture?.visible, `Élément adapté absent pour ${source}`)
    const visibleMeshes = new Set()
    fixture.traverseVisible((part) => {
      if (part.isMesh && part.geometry.attributes.position?.count) visibleMeshes.add(part.geometry)
    })
    assert(visibleMeshes.size >= adapted.count, `Maillage incomplet pour ${source}`)
  }
  assert.equal(
    Object.values(summary).reduce((total, count) => total + count, 0),
    comparison.referencePieces,
  )
  return { bilan: summary, autresPieces: pieces }
}
