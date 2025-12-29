import React, { useEffect, useState } from 'react'
import { fetchTree, createFolder, createFile, renameNode, deleteNode } from './api'
import FileTree from './components/FileTree'

export default function App() {
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchTree()
      setNodes(res.nodes)
    } catch (err) {
      setError(err.message || 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <h1>File Explorer</h1>
      {error && <div className="error">{error}</div>}
      {loading ? (
        <div>Loading...</div>
      ) : (
        <FileTree
          nodes={nodes}
          setNodes={setNodes}
          api={{ createFolder, createFile, renameNode, deleteNode }}
        />
      )}
    </div>
  )
}
