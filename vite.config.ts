import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Chạy hàm /api/tmdb ngay trong `npm run dev`, không cần cài Vercel CLI. */
function localApi(): Plugin {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/tmdb', async (req, res) => {
        const { GET } = await server.ssrLoadModule('/api/tmdb.ts')
        const response: Response = await GET(new Request(`http://localhost${req.originalUrl}`))
        res.statusCode = response.status
        response.headers.forEach((value, name) => res.setHeader(name, value))
        res.end(await response.text())
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  process.env.TMDB_API_KEY ??= loadEnv(mode, process.cwd(), 'TMDB_').TMDB_API_KEY ?? ''
  const demo = mode === 'demo'
  return {
    base: demo ? './' : '/',
    plugins: [react(), localApi(), demo && viteSingleFile()],
    build: { outDir: demo ? 'dist-demo' : 'dist' },
  }
})
