import 'dotenv/config'
import { app } from './app'
import { pool } from './db/client'

const PORT = Number(process.env.PORT) || 3000

async function start() {
  await pool.query('SELECT 1') // verify DB connection
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
