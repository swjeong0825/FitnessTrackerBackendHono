import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { prettyJSON } from 'hono/pretty-json'

// Define the app with types for Cloudflare Workers bindings
type Bindings = {
  // Add your Cloudflare bindings here
  // DB: D1Database
  // KV: KVNamespace
  // R2: R2Bucket
  // AI: Ai
}

const app = new Hono<{ Bindings: Bindings }>()

// Middleware
app.use('*', logger())
app.use('*', prettyJSON())
app.use('*', cors({
  origin: '*', // Configure this for production
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// Routes
app.get('/', (c) => {
  return c.json({
    message: 'Welcome to Fitness Tracker API',
    status: 'running',
    version: '0.0.1',
    timestamp: new Date().toISOString()
  })
})

app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString()
  })
})

// API v1 routes
const api = new Hono<{ Bindings: Bindings }>()

api.get('/status', (c) => {
  return c.json({
    status: 'ok',
    message: 'API is running'
  })
})

// Mount API routes
app.route('/api/v1', api)

// 404 handler
app.notFound((c) => {
  return c.json({
    error: 'Not Found',
    message: 'The requested resource was not found',
    path: c.req.path
  }, 404)
})

// Error handler
app.onError((err, c) => {
  console.error(`Error: ${err.message}`)
  return c.json({
    error: 'Internal Server Error',
    message: err.message
  }, 500)
})

export default app
