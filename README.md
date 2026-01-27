# Fitness Tracker API - Hono on Cloudflare Workers

A lightweight, fast API built with [Hono](https://hono.dev/) and deployed on [Cloudflare Workers](https://workers.cloudflare.com/).

## Features

- ⚡️ Ultra-fast response times with Cloudflare's edge network
- 🔥 Built with Hono - a lightweight web framework
- 🔐 CORS enabled for cross-origin requests
- 📝 Request logging middleware
- 🎨 Pretty JSON responses
- 🛡️ Error handling
- 📦 TypeScript support

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)
- [Cloudflare account](https://dash.cloudflare.com/sign-up) (for deployment)

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Or with pnpm
pnpm install
```

### Development

```bash
# Start the development server
npm run dev

# The server will be available at http://localhost:8787
```

### Available Scripts

- `npm run dev` - Start local development server
- `npm run deploy` - Deploy to Cloudflare Workers
- `npm run test` - Run tests
- `npm run cf-typegen` - Generate TypeScript types for Cloudflare bindings

## Project Structure

```
backendHono/
├── src/
│   └── index.ts          # Main application file
├── package.json
├── wrangler.toml         # Cloudflare Workers configuration
├── tsconfig.json         # TypeScript configuration
├── .gitignore
├── .dev.vars.example     # Example environment variables
└── README.md
```

## API Endpoints

### Root
- `GET /` - API welcome message

### Health Check
- `GET /health` - Health check endpoint

### API v1
- `GET /api/v1/status` - API status

## Configuration

### Environment Variables

Create a `.dev.vars` file for local development:

```bash
cp .dev.vars.example .dev.vars
```

For production, use Cloudflare Workers secrets:

```bash
wrangler secret put SECRET_NAME
```

### Cloudflare Bindings

Edit `wrangler.toml` to configure:
- **D1 Database** - Serverless SQL database
- **KV Storage** - Key-value storage
- **R2 Bucket** - Object storage
- **Workers AI** - AI inference

Uncomment the relevant sections in `wrangler.toml` and update the `Bindings` type in `src/index.ts`.

## Deployment

### First-time Setup

1. Install Wrangler CLI globally:
```bash
npm install -g wrangler
```

2. Authenticate with Cloudflare:
```bash
wrangler login
```

3. Deploy:
```bash
npm run deploy
```

### Subsequent Deployments

```bash
npm run deploy
```

Your API will be available at `https://fitness-tracker-api.<your-subdomain>.workers.dev`

## Adding Routes

Create new route files in `src/routes/` and import them in `src/index.ts`:

```typescript
import { Hono } from 'hono'
import workoutsRoutes from './routes/workouts'

const app = new Hono()
app.route('/api/v1/workouts', workoutsRoutes)
```

## Middleware

Hono provides many built-in middleware options:
- CORS
- Logger
- JWT Auth
- Bearer Auth
- Cache
- Compress
- And more...

See [Hono Middleware Docs](https://hono.dev/middleware/builtin/bearer-auth) for details.

## Resources

- [Hono Documentation](https://hono.dev/)
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Wrangler CLI Docs](https://developers.cloudflare.com/workers/wrangler/)

## License

Private project - All rights reserved
