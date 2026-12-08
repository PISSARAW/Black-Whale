type Vector = [number, number, number]

export type MangaPanel = {
  id: string
  title: string
  page: string
  reference: string
  eye: Vector
  aim: Vector
  lens: number
  look?: 'day' | 'night' | 'dawn'
  set?: 'port' | 'festival' | 'air' | 'rescue' | 'liner' | 'royal' | 'section'
  sea?: number
  wake?: number
  offset?: number
  flare?: boolean
  smoke?: boolean
  screen?: boolean
}

type Case = Omit<MangaPanel, 'reference'> & { reference?: string }

export function panel(item: Case): MangaPanel {
  return {
    ...item,
    reference:
      item.reference ??
      (Number(item.id.slice(0, 3)) >= 391
        ? `https://ww3.mangafreak.me/Read1_Hunter_X_Hunter_${item.id.slice(0, 3)}`
        : `https://www.scan-vf.net/hunter-x-hunter/chapitre-${item.id.slice(0, 3)}/${parseInt(item.page, 10)}`),
  }
}
