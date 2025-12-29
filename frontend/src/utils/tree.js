export function getDescendants(nodes, rootId) {
  const toDelete = new Set()
  const map = new Map()
  for (const n of nodes) map.set(n.id, n)

  function walk(id) {
    if (toDelete.has(id)) return
    toDelete.add(id)
    for (const n of nodes) {
      if (n.parent_id === id) walk(n.id)
    }
  }

  walk(rootId)
  return toDelete
}
