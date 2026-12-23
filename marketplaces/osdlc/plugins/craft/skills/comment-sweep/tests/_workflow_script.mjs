/**
 * Runs a checked-in Workflow script (`*.workflow.js`) with stubbed globals, so a
 * test can drive its control flow without real agents.
 *
 * A workflow script is a module body with top-level `await` and `return`, and
 * it reads `args`, `agent`, `parallel`, `pipeline` and `log` as globals. The
 * stubs here follow the Workflow tool's contract: a failed thunk or a thrown
 * pipeline stage becomes `null`; `agent` resolves to the handler's value, or
 * `null` when the handler returns nothing.
 *
 * Underscore-prefixed so bun's test discovery never picks it up as a suite.
 */

import { readFileSync } from 'node:fs'

/** Answers one agent call. Return `null`/`undefined` to simulate a failed agent. */
export async function runWorkflowScript(scriptPath, args, handler) {
  const body = readFileSync(scriptPath, 'utf8').replace(/^export const meta\b/m, 'const meta')
  const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor

  const script = new AsyncFunction('args', 'agent', 'parallel', 'pipeline', 'log', body)

  const calls = []
  const logs = []
  const stageErrors = []

  const agent = async (prompt, opts) => {
    calls.push({ prompt, opts })
    return (await handler(prompt, opts)) ?? null
  }
  const parallel = (thunks) =>
    Promise.all(
      thunks.map(async (t) => {
        try {
          return await t()
        } catch {
          return null
        }
      }),
    )
  const pipeline = (items, ...stages) =>
    Promise.all(
      items.map(async (item, i) => {
        try {
          let value = item
          for (const [n, stage] of stages.entries()) {
            value = await (n === 0 ? stage(item, i) : stage(value, item, i))
          }
          return value
        } catch (err) {
          stageErrors.push(err)
          return null
        }
      }),
    )
  const log = (msg) => {
    logs.push(msg)
  }

  const result = await script(args, agent, parallel, pipeline, log)
  return { result, calls, logs, stageErrors }
}
