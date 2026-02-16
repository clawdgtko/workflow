import { Hono } from 'hono'
import { z } from 'zod'
import { zValidator } from '@hono/zod-validator'

const app = new Hono<{ Bindings: Bindings }>()

interface Bindings {
  AGENTS_KV: KVNamespace
  JWT_SECRET: string
  ADMIN_PASSWORD: string
}

// Auth middleware
const authMiddleware = async (c: any, next: any) => {
  const auth = c.req.header('Authorization')
  if (!auth || !auth.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
  
  const token = auth.split(' ')[1]
  try {
    const payload = await verifyJWT(token, c.env.JWT_SECRET)
    c.set('user', payload)
    await next()
  } catch {
    return c.json({ error: 'Invalid token' }, 401)
  }
}

// Login
app.post('/api/auth/login', async (c) => {
  const { password } = await c.req.json()
  
  if (password !== c.env.ADMIN_PASSWORD) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }
  
  const token = await signJWT({ role: 'admin' }, c.env.JWT_SECRET)
  return c.json({ token })
})

// List agents
app.get('/api/agents', authMiddleware, async (c) => {
  const agents = await c.env.AGENTS_KV.list()
  const result = []
  
  for (const key of agents.keys) {
    if (key.name.endsWith(':meta')) {
      const meta = await c.env.AGENTS_KV.get(key.name)
      if (meta) {
        result.push(JSON.parse(meta))
      }
    }
  }
  
  return c.json(result)
})

// Get agent details
app.get('/api/agents/:id', authMiddleware, async (c) => {
  const id = c.req.param('id')
  
  const [meta, soul, heartbeat] = await Promise.all([
    c.env.AGENTS_KV.get(`${id}:meta`),
    c.env.AGENTS_KV.get(`${id}:soul`),
    c.env.AGENTS_KV.get(`${id}:heartbeat`)
  ])
  
  return c.json({
    id,
    meta: meta ? JSON.parse(meta) : null,
    soul: soul || '',
    heartbeat: heartbeat || ''
  })
})

// Update agent
app.put('/api/agents/:id', authMiddleware, async (c) => {
  const id = c.req.param('id')
  const { soul, heartbeat, meta } = await c.req.json()
  
  const promises = []
  
  if (soul !== undefined) {
    promises.push(c.env.AGENTS_KV.put(`${id}:soul`, soul))
  }
  
  if (heartbeat !== undefined) {
    promises.push(c.env.AGENTS_KV.put(`${id}:heartbeat`, heartbeat))
  }
  
  if (meta) {
    promises.push(c.env.AGENTS_KV.put(`${id}:meta`, JSON.stringify(meta)))
  }
  
  await Promise.all(promises)
  
  return c.json({ success: true })
})

// Delete agent
app.delete('/api/agents/:id', authMiddleware, async (c) => {
  const id = c.req.param('id')
  
  await Promise.all([
    c.env.AGENTS_KV.delete(`${id}:meta`),
    c.env.AGENTS_KV.delete(`${id}:soul`),
    c.env.AGENTS_KV.delete(`${id}:heartbeat`)
  ])
  
  return c.json({ success: true })
})

// JWT helpers
async function signJWT(payload: any, secret: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(JSON.stringify(payload))
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signature = await crypto.subtle.sign('HMAC', key, data)
  return btoa(String.fromCharCode(...new Uint8Array(signature))) + '.' + btoa(String.fromCharCode(...data))
}

async function verifyJWT(token: string, secret: string): Promise<any> {
  const [sigB64, dataB64] = token.split('.')
  if (!sigB64 || !dataB64) throw new Error('Invalid token')
  
  const data = new Uint8Array([...atob(dataB64)].map(c => c.charCodeAt(0)))
  const expectedSig = await signJWT(JSON.parse(new TextDecoder().decode(data)), secret)
  
  if (token !== expectedSig) throw new Error('Invalid signature')
  
  return JSON.parse(new TextDecoder().decode(data))
}

export default app