import React, { useState } from 'react'
import NodeItem from './NodeItem'
import { v4 as uuidv4 } from 'uuid'
import { getDescendants } from '../utils/tree'

function buildMap(nodes) {
  const map = new Map()
  for (const n of nodes) map.set(n.id, { ...n, children: [] })
  for (const n of map.values()) {
    if (n.parent_id) {
      const p = map.get(n.parent_id)
      if (p) p.children.push(n)
    }
  }
  return map
}

export default function FileTree({ nodes, setNodes, api }) {
  const map = buildMap(nodes)
  const root = map.get('root')

  // Helper to replace nodes list
  const writeNodes = (newMap) => setNodes(Array.from(newMap.values()).map(n => ({ id: n.id, name: n.name, type: n.type, parent_id: n.parent_id, content: n.content })))

  // Optimistic create folder
  async function handleCreateFolder(parentId) {
    const tempId = 'tmp-' + uuidv4()
    const temp = { id: tempId, name: 'New Folder', type: 'folder', parent_id: parentId }
    setNodes(prev => [...prev, temp])
    try {
      const res = await api.createFolder({ name: temp.name, parent_id: parentId })
      if (!res.ok) throw new Error(res.error || 'Create failed')
      // replace temp id
      setNodes(prev => prev.map(n => n.id === tempId ? res.node : n))
    } catch (err) {
      setNodes(prev => prev.filter(n => n.id !== tempId))
      alert('Create folder failed: ' + err.message)
    }
  }

  async function handleCreateFile(parentId) {
    const tempId = 'tmp-' + uuidv4()
    const temp = { id: tempId, name: 'new_file.txt', type: 'file', parent_id: parentId }
    setNodes(prev => [...prev, temp])
    try {
      const res = await api.createFile({ name: temp.name, parent_id: parentId })
      if (!res.ok) throw new Error(res.error || 'Create failed')
      setNodes(prev => prev.map(n => n.id === tempId ? res.node : n))
    } catch (err) {
      setNodes(prev => prev.filter(n => n.id !== tempId))
      alert('Create file failed: ' + err.message)
    }
  }

  async function handleRename(id, newName) {
    const old = nodes.find(n => n.id === id)
    setNodes(prev => prev.map(n => n.id === id ? { ...n, name: newName } : n))
    try {
      const res = await api.renameNode({ id, name: newName })
      if (!res.ok) throw new Error(res.error || 'Rename failed')
    } catch (err) {
      // revert
      setNodes(prev => prev.map(n => n.id === id ? old : n))
      alert('Rename failed: ' + err.message)
    }
  }

  async function handleDelete(id) {
    const backup = nodes
    // Use a shared, tested utility to compute all descendants to delete
    // This ensures the optimistic UI removes the node AND all nested children
    const toDelete = getDescendants(nodes, id)
    setNodes(prev => prev.filter(n => !toDelete.has(n.id)))

    try {
      const res = await api.deleteNode({ id })
      if (!res.ok) throw new Error(res.error || 'Delete failed')
    } catch (err) {
      setNodes(backup)
      alert('Delete failed: ' + err.message)
    }
  }

  return (
    <div className="file-tree">
      {root ? <NodeItem node={root} map={map} onCreateFolder={handleCreateFolder} onCreateFile={handleCreateFile} onRename={handleRename} onDelete={handleDelete} /> : <div>No root</div>}
    </div>
  )
}
