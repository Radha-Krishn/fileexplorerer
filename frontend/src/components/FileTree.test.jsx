import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import FileTree from './FileTree'

// Helper wrapper to provide state and mock API
function TestWrapper({ initialNodes, api }) {
  const { useState } = require('react')
  const [nodes, setNodes] = useState(initialNodes)
  return <FileTree nodes={nodes} setNodes={setNodes} api={api} />
}

const initial = [
  { id: 'root', name: 'root', type: 'folder', parent_id: null },
  { id: 'a', name: 'a', type: 'folder', parent_id: 'root' },
  { id: 'b', name: 'b', type: 'folder', parent_id: 'a' },
  { id: 'c', name: 'c', type: 'folder', parent_id: 'b' },
  { id: 'd', name: 'd', type: 'file', parent_id: 'c' }
]

describe('FileTree integration (delete)', () => {
  it('optimistically removes a folder and all nested descendants', async () => {
    const api = {
      deleteNode: async () => ({ ok: true })
    }

    render(<TestWrapper initialNodes={initial} api={api} />)

    // Ensure nodes are rendered
    expect(screen.getByText('root')).toBeInTheDocument()
    expect(screen.getByText('a')).toBeInTheDocument()
    expect(screen.getByText('b')).toBeInTheDocument()
    expect(screen.getByText('c')).toBeInTheDocument()
    expect(screen.getByText('d')).toBeInTheDocument()

    // Click delete on folder 'a' (there's a Rename button and a Delete button next to it)
    const deleteButtons = screen.getAllByText('Delete')
    // First Delete corresponds to 'a' (root's delete is not shown)
    await userEvent.click(deleteButtons[0])

    // Immediately the UI should remove 'a' and all descendants
    await waitFor(() => {
      expect(screen.queryByText('a')).not.toBeInTheDocument()
      expect(screen.queryByText('b')).not.toBeInTheDocument()
      expect(screen.queryByText('c')).not.toBeInTheDocument()
      expect(screen.queryByText('d')).not.toBeInTheDocument()
    })

    // Root should still exist
    expect(screen.getByText('root')).toBeInTheDocument()
  })
})
