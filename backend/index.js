const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const dbFile = path.join(__dirname, 'nodes.json');
let nodes = []

function load() {
  try {
    if (fs.existsSync(dbFile)) {
      const raw = fs.readFileSync(dbFile, 'utf8')
      nodes = JSON.parse(raw)
    } else {
      nodes = [{ id: 'root', name: 'root', type: 'folder', parent_id: null }]
      fs.writeFileSync(dbFile, JSON.stringify(nodes, null, 2))
    }
  } catch (err) {
    console.error('Failed to load DB', err)
    nodes = [{ id: 'root', name: 'root', type: 'folder', parent_id: null }]
  }
}

function persist() {
  fs.writeFileSync(dbFile, JSON.stringify(nodes, null, 2))
}

load()

app.get('/tree', (req, res) => {
  res.json({ ok: true, nodes })
})

app.post('/folder', (req, res) => {
  const { name, parent_id } = req.body || {}
  if (!name) return res.status(400).json({ ok: false, error: 'Missing name' })
  const id = uuidv4()
  const node = { id, name, type: 'folder', parent_id: parent_id || 'root' }
  nodes.push(node)
  persist()
  res.json({ ok: true, node })
})

app.post('/file', (req, res) => {
  const { name, parent_id, content } = req.body || {}
  if (!name) return res.status(400).json({ ok: false, error: 'Missing name' })
  const id = uuidv4()
  const node = { id, name, type: 'file', parent_id: parent_id || 'root', content: content || '' }
  nodes.push(node)
  persist()
  res.json({ ok: true, node })
})

app.put('/rename', (req, res) => {
  const { id, name } = req.body || {}
  if (!id || !name) return res.status(400).json({ ok: false, error: 'Missing id or name' })
  const ndx = nodes.findIndex(n => n.id === id)
  if (ndx === -1) return res.status(404).json({ ok: false, error: 'Not found' })
  nodes[ndx].name = name
  persist()
  res.json({ ok: true, node: nodes[ndx] })
})

function collectDescendants(targetId) {
  const toDelete = new Set()
  function walk(id) {
    toDelete.add(id)
    for (const n of nodes) {
      if (n.parent_id === id) walk(n.id)
    }
  }
  walk(targetId)
  return Array.from(toDelete)
}

app.delete('/node', (req, res) => {
  const { id } = req.body || {}
  if (!id) return res.status(400).json({ ok: false, error: 'Missing id' })
  const exists = nodes.find(n => n.id === id)
  if (!exists) return res.status(404).json({ ok: false, error: 'Not found' })
  const del = collectDescendants(id)
  nodes = nodes.filter(n => !del.includes(n.id))
  persist()
  res.json({ ok: true })
})

app.get('/node/:id', (req, res) => {
  const node = nodes.find(n => n.id === req.params.id)
  if (!node) return res.status(404).json({ ok: false, error: 'Not found' })
  res.json({ ok: true, node })
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`Backend listening on http://localhost:${port}`))
