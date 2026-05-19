// progress.mjs — state-change logger for long-running operations.
//
// Each update() call emits a single status line, deduped against the last
// line written. There is intentionally NO timer-based animation: many
// environments (npm wrappers, IDE terminals, captured shells, our own
// Claude Code bash capture) treat \r as \n and don't interpret CSI cursor
// controls, which causes any animated spinner to pile up its frames instead
// of redraw in place. Plain newline output is universally legible.
//
// Callers control output volume by how often they invoke update(). The
// import script throttles its wait-for-build heartbeats so a 5-minute wait
// produces ~10 lines, not thousands of frames.

const MARKER = '▸'

export function startSpinner(label, opts = {}) {
  const stream = opts.stream ?? process.stderr
  let current = label
  let lastWritten = null

  function write(text) {
    if (text === lastWritten) return
    stream.write(`${MARKER} ${text}\n`)
    lastWritten = text
  }

  write(current)

  return {
    update(newLabel) {
      current = newLabel
      write(current)
    },
    succeed(msg) {
      const out = msg ?? current
      if (out !== lastWritten) {
        stream.write(`${out}\n`)
        lastWritten = out
      }
    },
    fail(msg) {
      stream.write(`FAILED: ${msg ?? current}\n`)
    },
    stop() {
      // Nothing to clear — output is line-based.
    },
  }
}
