import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const { Client } = pg
const here = dirname(fileURLToPath(import.meta.url))
const dbDir = join(here, '..', 'db')

const target = new URL(process.env.DATABASE_URL)
const database = decodeURIComponent(target.pathname.replace(/^\//, ''))

async function main() {
  const adminUrl = new URL(process.env.DATABASE_URL)
  adminUrl.pathname = '/postgres'
  const admin = new Client({ connectionString: adminUrl.toString() })
  await admin.connect()
  const { rows } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [database])
  if (rows.length === 0) {
    await admin.query(`CREATE DATABASE "${database}"`)
    console.log(`created database ${database}`)
  }
  await admin.end()

  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  const { rows: existing } = await client.query("SELECT to_regclass('public.slots') AS name")
  if (existing[0].name === null) {
    await client.query(readFileSync(join(dbDir, 'schema.sql'), 'utf8'))
    await client.query(readFileSync(join(dbDir, 'seed.sql'), 'utf8'))
    console.log('created tables and seed data')
  } else {
    console.log('database already prepared')
  }
  await client.end()
}

main().catch((error) => {
  console.error(`database setup failed: ${error.message}`)
  process.exit(1)
})
