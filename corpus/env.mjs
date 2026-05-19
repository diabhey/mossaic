// env.mjs — load + validate Moss credentials. Shared by import.mjs and query.mjs.
//
// The scripts are launched with `node --env-file-if-exists=.env`, so a .env in
// this directory is loaded automatically. Variables set in the shell still win
// over .env values. This helper checks the final merged process.env and prints
// a targeted error if anything required is missing.

import fs from 'node:fs'
import path from 'node:path'

const REQUIRED = ['MOSS_PROJECT_ID', 'MOSS_PROJECT_KEY']
const ENV_FILE = '.env'

export function requireEnv() {
  const envPath = path.resolve(process.cwd(), ENV_FILE)
  const envFileFound = fs.existsSync(envPath)

  const missing = REQUIRED.filter((k) => {
    const v = process.env[k]
    return v === undefined || v.trim() === ''
  })

  if (missing.length === 0) return

  console.error('')
  console.error('Missing required environment variables:')
  for (const k of missing) {
    const presentButBlank = k in process.env
    console.error(`  - ${k} (${presentButBlank ? 'present but empty' : 'not set'})`)
  }
  console.error('')

  if (envFileFound) {
    console.error(`A .env file was found at ${envPath},`)
    console.error('but it is missing or empty for the keys above. Add lines like:')
    console.error('')
    for (const k of missing) console.error(`    ${k}=your-value`)
  } else {
    console.error(`No .env file was found at ${envPath},`)
    console.error('and the variables above are not set in your shell. Either:')
    console.error('')
    console.error('  1. Create a .env file in this directory with:')
    for (const k of REQUIRED) console.error(`       ${k}=your-value`)
    console.error('')
    console.error('  2. Or export them in your shell before running:')
    console.error(`       export ${REQUIRED[0]}=... ${REQUIRED[1]}=...`)
  }
  console.error('')
  process.exit(1)
}
