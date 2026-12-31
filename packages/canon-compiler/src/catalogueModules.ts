import type { NenAbilityModule } from '@black-whale/nen-engine'
import type { Catalogue } from '@black-whale/contracts'

export function missingCatalogueEntries(
  modules: readonly NenAbilityModule[],
  catalogue: Pick<Catalogue, 'abilities'>,
) {
  const ids = new Set(catalogue.abilities.map((ability) => ability.id))
  return modules
    .filter((module) => !ids.has(module.manifest.id))
    .map((module) => `${module.manifest.id}: no entry in data/abilities/abilities.json`)
}
