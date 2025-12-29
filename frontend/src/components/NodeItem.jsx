import React, { useState } from 'react'

export default function NodeItem({ node, map, onCreateFolder, onCreateFile, onRename, onDelete }) {
  const [expanded, setExpanded] = useState(true)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(node.name)

  const children = node.children || []

  const toggle = () => setExpanded(e => !e)
  const startEdit = () => { setEditing(true); setName(node.name) }
  const saveEdit = () => { setEditing(false); if (name !== node.name) onRename(node.id, name) }

  return (
    <div className="node">
      <div className="node-row">
        {node.type === 'folder' && (
          <button className="toggle" onClick={toggle}>{expanded ? '-' : '+'}</button>
        )}
        {editing ? (
          <input value={name} onChange={e => setName(e.target.value)} onBlur={saveEdit} onKeyDown={e => e.key === 'Enter' && saveEdit()} />
        ) : (
          <span className={`name ${node.type}`}>{node.name}</span>
        )}

        <div className="actions">
          {node.type === 'folder' && <button onClick={() => onCreateFolder(node.id)}>+Folder</button>}
          {node.type === 'folder' && <button onClick={() => onCreateFile(node.id)}>+File</button>}
          <button onClick={startEdit}>Rename</button>
          {node.id !== 'root' && <button onClick={() => onDelete(node.id)}>Delete</button>}
        </div>
      </div>

      {node.type === 'folder' && expanded && (
        <div className="children">
          {children.length === 0 && <div className="empty">(empty)</div>}
          {children.map(c => <NodeItem key={c.id} node={c} map={map} onCreateFolder={onCreateFolder} onCreateFile={onCreateFile} onRename={onRename} onDelete={onDelete} />)}
        </div>
      )}
    </div>
  )
}
