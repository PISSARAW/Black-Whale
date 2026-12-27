// Only use literals and translation keys from source, never rendered user content.
export function controlTag(node, filename, source) {
  const attr = (name) => node.attributes.find((a) => a.name === name)?.value?.[0]?.data
  if (
    !['button', 'a', 'summary', 'select'].includes(node.name) &&
    !(
      node.name === 'input' &&
      ['button', 'submit', 'reset', 'checkbox', 'radio'].includes(attr('type'))
    ) &&
    !['button', 'tab', 'menuitem', 'switch', 'link'].includes(attr('role'))
  )
    return
  const children = node.fragment.nodes
  const key = children.find(
    (child) =>
      child.type === 'ExpressionTag' &&
      /^(copy|voyage|\$t)\.[\w.]+$/.test(
        source.slice(child.expression.start, child.expression.end),
      ),
  )
  const label =
    attr('aria-label') ||
    attr('title') ||
    children.find((child) => child.type === 'Text' && child.data.trim())?.data ||
    (key && source.slice(key.expression.start, key.expression.end)) ||
    attr('class') ||
    attr('href')?.split(/[?#]/)[0] ||
    node.name
  const file = filename
    .split('/src/')
    .pop()
    .replace(/\.svelte$/, '')
    .split('/')
    .slice(-2)
    .join('/')
  const line = source.slice(0, node.start).split('\n').length
  return (file + ':' + line + ' ' + label.trim().slice(0, 55))
    .replace(/[^\p{L}\p{N} ./_:+-]/gu, ' ')
    .replace(/ +/g, ' ')
}
