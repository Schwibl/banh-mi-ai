import { qaForceGolden, tapGolden } from './play-golden'
import type { PlayFx } from './play-fx'
import type { AppModel } from './model'

export function installQa(model: AppModel, fx: PlayFx): void {
  if (!import.meta.env.DEV) return
  const host = window as Window & {
    __bmQa?: {
      forceGolden: (effect?: number) => void
      clickGolden: () => void
      grant: (n: number) => void
      level: () => number
    }
  }
  host.__bmQa = {
    forceGolden: (effect = 0) => qaForceGolden(model, effect),
    clickGolden: () => tapGolden(model, fx),
    grant: (n: number) => {
      model.save.run.total += n
      model.save.run.levelEarned += n
    },
    level: () => model.save.run.level
  }
}
