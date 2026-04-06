import { writeEvent } from "./writer"

interface TrackedSession {
  started: boolean
  lastStatus: string
  lastTodoHash: string
}

const sessions = new Map<string, TrackedSession>()

function getTracked(sessionID: string): TrackedSession {
  let s = sessions.get(sessionID)
  if (!s) {
    s = { started: false, lastStatus: "", lastTodoHash: "" }
    sessions.set(sessionID, s)
  }
  return s
}

function todoHash(todos: Array<{ content: string; status: string }>): string {
  return todos.map((t) => `${t.status}:${t.content}`).join("|")
}

export function createEventHandler() {
  return async ({ event }: { event: { type: string; properties?: unknown } }) => {
    if (event.type === "session.status") {
      const props = event.properties as { sessionID: string; status: { type: string } }
      const sessionID = props.sessionID
      const status = props.status.type
      const tracked = getTracked(sessionID)

      if (status === "busy" && !tracked.started) {
        tracked.started = true
        writeEvent(sessionID, { type: "session_start", source: "system" })
      }

      if (tracked.lastStatus !== status) {
        tracked.lastStatus = status
        writeEvent(sessionID, {
          type: "status",
          source: "system",
          activity: status as "busy" | "idle" | "error",
        })
      }
    }

    if (event.type === "session.idle") {
      const props = event.properties as { sessionID?: string } | undefined
      const sessionID = (props as Record<string, unknown>)?.sessionID as string | undefined
      if (sessionID) {
        const tracked = getTracked(sessionID)
        if (tracked.lastStatus !== "idle") {
          tracked.lastStatus = "idle"
          writeEvent(sessionID, { type: "status", source: "system", activity: "idle" })
        }
      }
    }

    if (event.type === "session.error") {
      const props = event.properties as { sessionID?: string } | undefined
      const sessionID = (props as Record<string, unknown>)?.sessionID as string | undefined
      if (sessionID) {
        writeEvent(sessionID, { type: "status", source: "system", activity: "error" })
      }
    }

    if ((event as { type: string }).type === "message.part.updated") {
      const props = (event as { properties?: Record<string, unknown> }).properties
      const part = props?.part as Record<string, unknown> | undefined
      if (part?.sessionID && part?.type === "tool") {
        const status = (part.state as Record<string, unknown>)?.status as string
        if (status === "pending" || status === "running") {
          const toolName = (part.tool ?? part.name ?? "unknown") as string
          const startedAt = (part.state as Record<string, unknown>)?.time as Record<string, unknown> | undefined
          const startTime = startedAt?.start as number | undefined
          const durationS = startTime ? Math.round((Date.now() - startTime) / 1000) : undefined
          writeEvent(part.sessionID as string, {
            type: "status",
            source: "system",
            activity: "busy",
            active_tool: toolName,
            tool_duration_s: durationS,
          })
        }
      }
    }

    if ((event as { type: string }).type === "todo.updated") {
      const props = (event as { properties?: Record<string, unknown> }).properties
      const sessionID = props?.sessionID as string | undefined
      const todos = props?.todos as Array<{ content: string; status: string; priority: string }> | undefined
      if (sessionID && Array.isArray(todos)) {
        const tracked = getTracked(sessionID)
        const hash = todoHash(todos)
        if (hash !== tracked.lastTodoHash) {
          tracked.lastTodoHash = hash
          const completed = todos.filter((t) => t.status === "completed").length
          writeEvent(sessionID, {
            type: "progress",
            source: "system",
            todos: todos.map((t) => ({ content: t.content, status: t.status, priority: t.priority })),
            completed,
            total: todos.length,
          })
        }
      }
    }
  }
}
