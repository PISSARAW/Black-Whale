import type { CardCue, CardStage } from './cards/effects/stage'

type CardStageOptions = {
  readCue: () => CardCue | undefined
  writeCue: (cue: CardCue) => void
  locate: CardStage['locate']
  playMermaidSong: () => void
}

export function makeExpeditionCardStage(options: CardStageOptions): CardStage {
  return {
    revision: () => options.readCue()?.at,
    locate: options.locate,
    emit(kind, id, { from, variant, spell, item } = {}) {
      if (id === '049' && item?.action.startsWith('Écouter')) options.playMermaidSong()
      options.writeCue({
        kind,
        id,
        at: performance.now(),
        wallAt: Date.now(),
        from: from ?? options.locate(),
        variant,
        spell,
        item,
      })
    },
  }
}
