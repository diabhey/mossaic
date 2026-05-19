// env.test.mjs — subprocess tests for requireEnv().
//
// Each test spawns the same `node --env-file-if-exists=.env` invocation the
// npm scripts use, in a temp cwd, with a controlled env. Asserts on exit code
// and stderr — the real user-visible contract.
//
// Run with: npm test

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ENV_MJS_URL = pathToFileURL(path.join(__dirname, 'env.mjs')).href
const DRIVER = `import('${ENV_MJS_URL}').then(m => m.requireEnv())`

function runRequireEnv({ envFile, vars = {} } = {}) {
  const cwd = mkdtempSync(path.join(tmpdir(), 'env-test-'))
  if (envFile !== undefined) writeFileSync(path.join(cwd, '.env'), envFile)
  try {
    const res = spawnSync(
      process.execPath,
      ['--env-file-if-exists=.env', '-e', DRIVER],
      {
        cwd,
        env: { PATH: process.env.PATH, ...vars },
        encoding: 'utf8',
      },
    )
    return { status: res.status, stderr: res.stderr, stdout: res.stdout }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

// Node's --env-file-if-exists prints its own ".env not found" notice to stderr
// when the file is absent. That isn't our error, so success-path tests only
// assert that requireEnv didn't bail with its own message.
const REQUIRE_ENV_ERROR = /Missing required environment variables/

test('passes when both vars are set in the shell (no .env)', () => {
  const r = runRequireEnv({ vars: { MOSS_PROJECT_ID: 'id', MOSS_PROJECT_KEY: 'key' } })
  assert.equal(r.status, 0)
  assert.doesNotMatch(r.stderr, REQUIRE_ENV_ERROR)
})

test('passes when both vars come from .env', () => {
  const r = runRequireEnv({ envFile: 'MOSS_PROJECT_ID=id\nMOSS_PROJECT_KEY=key\n' })
  assert.equal(r.status, 0)
  assert.doesNotMatch(r.stderr, REQUIRE_ENV_ERROR)
})

test('exits 1 with no-.env guidance when nothing is set', () => {
  const r = runRequireEnv()
  assert.equal(r.status, 1)
  assert.match(r.stderr, /MOSS_PROJECT_ID \(not set\)/)
  assert.match(r.stderr, /MOSS_PROJECT_KEY \(not set\)/)
  assert.match(r.stderr, /No \.env file was found/)
  assert.match(r.stderr, /Create a \.env file/)
  assert.match(r.stderr, /export MOSS_PROJECT_ID=/)
})

test('exits 1 with .env-present guidance when a key is absent from .env', () => {
  const r = runRequireEnv({ envFile: 'MOSS_PROJECT_ID=id\n' })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /MOSS_PROJECT_KEY \(not set\)/)
  assert.doesNotMatch(r.stderr, /MOSS_PROJECT_ID \(not set\)/)
  assert.match(r.stderr, /A \.env file was found/)
  assert.match(r.stderr, /MOSS_PROJECT_KEY=your-value/)
})

test('exits 1 and tags key as "present but empty" when .env has KEY=', () => {
  const r = runRequireEnv({ envFile: 'MOSS_PROJECT_ID=id\nMOSS_PROJECT_KEY=\n' })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /MOSS_PROJECT_KEY \(present but empty\)/)
  assert.match(r.stderr, /A \.env file was found/)
})

test('reports both keys missing when .env is empty', () => {
  const r = runRequireEnv({ envFile: '' })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /MOSS_PROJECT_ID \(not set\)/)
  assert.match(r.stderr, /MOSS_PROJECT_KEY \(not set\)/)
  assert.match(r.stderr, /A \.env file was found/)
})

test('shell exports cover gaps in .env', () => {
  const r = runRequireEnv({
    envFile: 'MOSS_PROJECT_ID=id\n',
    vars: { MOSS_PROJECT_KEY: 'from-shell' },
  })
  assert.equal(r.status, 0)
  assert.doesNotMatch(r.stderr, REQUIRE_ENV_ERROR)
})
