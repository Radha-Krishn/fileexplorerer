const BACKEND = (typeof process !== 'undefined' && process.env && process.env.BACKEND_URL) ? process.env.BACKEND_URL : (import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000')
const API = (path) => `${BACKEND}${path}`

export async function fetchTree() {
  const res = await fetch(API('/tree'))
  if (!res.ok) throw new Error('Failed to fetch tree')
  return res.json()
}

export async function createFolder(body) {
  const res = await fetch(API('/folder'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

export async function createFile(body) {
  const res = await fetch(API('/file'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

export async function renameNode(body) {
  const res = await fetch(API('/rename'), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}

export async function deleteNode(body) {
  const res = await fetch(API('/node'), {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return res.json()
}
