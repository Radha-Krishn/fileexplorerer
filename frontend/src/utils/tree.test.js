import { describe, it, expect } from 'vitest'
import { getDescendants } from './tree'

const sample = [
  { id: 'root', name: 'root', parent_id: null },
  { id: 'a', parent_id: 'root' },
  { id: 'b', parent_id: 'a' },
  { id: 'c', parent_id: 'b' },
  { id: 'd', parent_id: 'root' },
  { id: 'e', parent_id: 'd' }
]

describe('getDescendants', () => {
  it('returns all descendants including root id', () => {
    const s = getDescendants(sample, 'a')
    expect(Array.from(s).sort()).toEqual(['a', 'b', 'c'].sort())
  })

  it('handles leaf node', () => {
    const s = getDescendants(sample, 'c')
    expect(Array.from(s)).toEqual(['c'])
  })

  it('handles root', () => {
    const s = getDescendants(sample, 'root')
    expect(Array.from(s).sort()).toEqual(['root', 'a', 'b', 'c', 'd', 'e'].sort())
  })
})
