import { appendFileSync, mkdirSync, existsSync } from "fs"
import { join } from "path"
import { homedir } from "os"
const STATE_DIR = join(homedir(), ".opencode", "research-state")

let dirExists = false

function ensureDir(): void {
  if (!dirExists) {
    mkdirSync(STATE_DIR, { recursive: true })
    dirExists = true
  }
}

export function getStatePath(sessionID: string): string {
  return join(STATE_DIR, `${sessionID}.jsonl`)
}

export function getStateDir(): string {
  return STATE_DIR
}

export function writeEvent(sessionID: string, event: Record<string, unknown> & { type: string; source: string }): void {
  ensureDir()
  const full = {
    ...event,
    ts: new Date().toISOString(),
    session_id: sessionID,
  }
  try {
    appendFileSync(getStatePath(sessionID), JSON.stringify(full) + "\n", "utf-8")
  } catch {}
}
