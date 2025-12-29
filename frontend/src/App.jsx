import React, { useEffect, useState } from 'react'
import { File, Folder, FolderOpen, ChevronRight, ChevronDown, Plus, Edit2, Trash2, X, Check } from 'lucide-react'

// API functions
const BACKEND = 'http://localhost:4000'
const API = (path) => `${BACKEND}${path}`

async function fetchTree() {
  const res = await fetch(API('/tree'))
  if (!res.ok) throw new Error('Failed to fetch tree')
  return res.json()
}

async function createFolder(body) {
  const res = await fetch(API('/folder'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

async function createFile(body) {
  const res = await fetch(API('/file'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

async function renameNode(body) {
  const res = await fetch(API('/rename'), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

async function deleteNode(body) {
  const res = await fetch(API('/node'), {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

// TreeNode Component
function TreeNode({ node, level, onRefresh, selectedId, setSelectedId }) {
  const [expanded, setExpanded] = useState(false)
  const [isRenaming, setIsRenaming] = useState(false)
  const [newName, setNewName] = useState(node.name)
  const [showActions, setShowActions] = useState(false)
  const [showCreateMenu, setShowCreateMenu] = useState(false)

  const isFolder = node.is_folder
  const hasChildren = node.children && node.children.length > 0

  const handleToggle = () => {
    if (isFolder) {
      setExpanded(!expanded)
    }
  }

  const handleSelect = (e) => {
    e.stopPropagation()
    setSelectedId(node.id)
  }

  const handleRename = async () => {
    if (newName.trim() && newName !== node.name) {
      try {
        await renameNode({ id: node.id, name: newName.trim() })
        onRefresh()
      } catch (err) {
        console.error('Rename failed:', err)
      }
    }
    setIsRenaming(false)
  }

  const handleDelete = async () => {
    if (window.confirm(`Delete "${node.name}"?`)) {
      try {
        await deleteNode({ id: node.id })
        onRefresh()
      } catch (err) {
        console.error('Delete failed:', err)
      }
    }
  }

  const handleCreate = async (type) => {
    const name = prompt(`Enter ${type} name:`)
    if (name && name.trim()) {
      try {
        if (type === 'folder') {
          await createFolder({ name: name.trim(), parent_id: node.id })
        } else {
          await createFile({ name: name.trim(), parent_id: node.id })
        }
        setExpanded(true)
        onRefresh()
      } catch (err) {
        console.error('Create failed:', err)
      }
    }
    setShowCreateMenu(false)
  }

  const getFileIcon = (name) => {
    if (name.endsWith('.js') || name.endsWith('.jsx')) return '📄'
    if (name.endsWith('.json')) return '⚙️'
    if (name.endsWith('.md')) return '📝'
    if (name.endsWith('.css')) return '🎨'
    if (name.endsWith('.html')) return '🌐'
    return '📄'
  }

  return (
    <div>
      <div
        className={`group flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer transition-all ${
          selectedId === node.id ? 'bg-blue-100 dark:bg-blue-900/30' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
        style={{ paddingLeft: `${level * 20 + 8}px` }}
        onClick={handleSelect}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        {isFolder && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleToggle()
            }}
            className="w-4 h-4 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
          >
            {expanded ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </button>
        )}
        {!isFolder && <div className="w-4" />}
        
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {isFolder ? (
            expanded ? (
              <FolderOpen className="w-4 h-4 text-blue-500 flex-shrink-0" />
            ) : (
              <Folder className="w-4 h-4 text-blue-500 flex-shrink-0" />
            )
          ) : (
            <span className="text-sm flex-shrink-0">{getFileIcon(node.name)}</span>
          )}
          
          {isRenaming ? (
            <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename()
                  if (e.key === 'Escape') setIsRenaming(false)
                }}
                className="flex-1 px-1 py-0.5 text-sm border border-blue-400 rounded outline-none focus:ring-1 focus:ring-blue-500"
                autoFocus
                onFocus={(e) => e.target.select()}
              />
              <button
                onClick={handleRename}
                className="p-0.5 hover:bg-green-100 dark:hover:bg-green-900/30 rounded"
              >
                <Check className="w-3 h-3 text-green-600" />
              </button>
              <button
                onClick={() => setIsRenaming(false)}
                className="p-0.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
              >
                <X className="w-3 h-3 text-red-600" />
              </button>
            </div>
          ) : (
            <span className="text-sm truncate flex-1">{node.name}</span>
          )}
        </div>

        {showActions && !isRenaming && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {isFolder && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowCreateMenu(!showCreateMenu)
                  }}
                  className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded"
                  title="Create new"
                >
                  <Plus className="w-3 h-3" />
                </button>
                {showCreateMenu && (
                  <div className="absolute right-0 top-6 z-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg py-1 min-w-[120px]">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCreate('file')
                      }}
                      className="w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                    >
                      <File className="w-3 h-3" /> New File
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCreate('folder')
                      }}
                      className="w-full px-3 py-1.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                    >
                      <Folder className="w-3 h-3" /> New Folder
                    </button>
                  </div>
                )}
              </div>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation()
                setIsRenaming(true)
              }}
              className="p-1 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 rounded"
              title="Rename"
            >
              <Edit2 className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleDelete()
              }}
              className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded"
              title="Delete"
            >
              <Trash2 className="w-3 h-3 text-red-600" />
            </button>
          </div>
        )}
      </div>

      {isFolder && expanded && hasChildren && (
        <div>
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              onRefresh={onRefresh}
              selectedId={selectedId}
              setSelectedId={setSelectedId}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Main App Component
export default function App() {
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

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

  const handleCreateRoot = async (type) => {
    const name = prompt(`Enter ${type} name:`)
    if (name && name.trim()) {
      try {
        if (type === 'folder') {
          await createFolder({ name: name.trim(), parent_id: null })
        } else {
          await createFile({ name: name.trim(), parent_id: null })
        }
        load()
      } catch (err) {
        console.error('Create failed:', err)
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-5xl mx-auto p-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Folder className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-white">File Explorer</h1>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleCreateRoot('file')}
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm"
                >
                  <File className="w-4 h-4" />
                  New File
                </button>
                <button
                  onClick={() => handleCreateRoot('folder')}
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors backdrop-blur-sm"
                >
                  <Folder className="w-4 h-4" />
                  New Folder
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {error && (
              <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : nodes.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <Folder className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">No files or folders yet</p>
                <p className="text-sm mt-2">Create your first file or folder to get started</p>
              </div>
            ) : (
              <div className="space-y-0.5">
                {nodes.map((node) => (
                  <TreeNode
                    key={node.id}
                    node={node}
                    level={0}
                    onRefresh={load}
                    selectedId={selectedId}
                    setSelectedId={setSelectedId}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}