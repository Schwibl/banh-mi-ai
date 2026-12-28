export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

export function qs<T extends Element>(root: ParentNode, sel: string): T {
  const node = root.querySelector(sel)
  if (!node) throw new Error(sel)
  return node as T
}

export function setText(root: ParentNode, sel: string, text: string): void {
  const node = root.querySelector(sel)
  if (node) node.textContent = text
}
