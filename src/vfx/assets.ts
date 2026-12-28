export const ASSETS = [
  '6zyx4i.gif', 'airhorn.png', 'angry_spin.gif', 'blob-mindblown.png', 'blobcat_eyespin.gif',
  'bongo_cat_hyper.gif', 'cat-jam.gif', 'cat-typing.gif', 'confettigif.gif', 'cool-doge.gif',
  'cool_ranch_doritos.png', 'deal-with-it.gif', 'deal_with_it.png', 'dog-typing.gif', 'dorito-spin.gif',
  'fire-intensifies.gif', 'homer-spinning.gif', 'illuminati.jpg', 'mind-blown.gif',
  'this-is-fine-intensifies.gif', 'thonking-spin.gif', 'thumbs-up-fire.gif', 'typing-kermit.gif'
]

export const FRAMED = new Set([
  'cat-typing.gif', 'dog-typing.gif', 'fire-intensifies.gif', 'this-is-fine-intensifies.gif',
  'mind-blown.gif', 'typing-kermit.gif', 'illuminati.jpg'
])

export function poolFor(level: number): string[] {
  if (level <= 3) return ['cat-jam.gif', 'bongo_cat_hyper.gif', 'cat-typing.gif', 'dorito-spin.gif', 'thumbs-up-fire.gif', 'cool_ranch_doritos.png', '6zyx4i.gif', 'typing-kermit.gif']
  if (level <= 8) return ['airhorn.png', 'angry_spin.gif', 'cool-doge.gif', 'deal-with-it.gif', 'deal_with_it.png', 'fire-intensifies.gif', 'this-is-fine-intensifies.gif', 'dog-typing.gif', 'thonking-spin.gif']
  if (level <= 15) return ['blob-mindblown.png', 'blobcat_eyespin.gif', 'mind-blown.gif', 'homer-spinning.gif', 'illuminati.jpg', 'cat-jam.gif', 'dorito-spin.gif', 'fire-intensifies.gif']
  return ['confettigif.gif', 'mind-blown.gif', 'homer-spinning.gif', 'blobcat_eyespin.gif', 'bongo_cat_hyper.gif', 'cool-doge.gif', 'illuminati.jpg', 'thumbs-up-fire.gif', '6zyx4i.gif', 'airhorn.png']
}

export function assetUrl(name: string): string {
  return './vfx/' + name
}
