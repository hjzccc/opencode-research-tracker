export interface BaseEvent {
  ts: string
  session_id: string
  source: "agent" | "system"
}

export interface ApproachEvent extends BaseEvent {
  type: "approach"
  id: string
  parent_id?: string
  title: string
  description?: string
  status: "active" | "succeeded" | "failed" | "abandoned" | "paused"
}

export interface HypothesisEvent extends BaseEvent {
  type: "hypothesis"
  id: string
  approach_id?: string
  text: string
  status: "testing" | "confirmed" | "rejected"
}

export interface DirectionEvent extends BaseEvent {
  type: "direction"
  from: string
  to: string
  reason: string
  from_approach_id?: string
  to_approach_id?: string
}

export interface DecisionEvent extends BaseEvent {
  type: "decision"
  question: string
  choice: string
  alternatives: string[]
  reasoning: string
}

export interface InsightEvent extends BaseEvent {
  type: "insight"
  text: string
  evidence?: string
}

export interface ExperimentStartEvent extends BaseEvent {
  type: "experiment_start"
  id: string
  name: string
  approach_id?: string
  hypothesis_id?: string
  params?: Record<string, unknown>
}

export interface ExperimentEndEvent extends BaseEvent {
  type: "experiment_end"
  experiment_id: string
  approach_id?: string
  status: "success" | "failure" | "partial"
  summary: string
  metrics?: Record<string, number>
}

export interface MetricEvent extends BaseEvent {
  type: "metric"
  approach_id?: string
  experiment_id?: string
  key: string
  value: number
  unit?: string
  context?: string
}

export interface BlockerEvent extends BaseEvent {
  type: "blocker"
  id: string
  approach_id?: string
  title: string
  description: string
  severity: "blocking" | "warning"
}

export interface BlockerResolvedEvent extends BaseEvent {
  type: "blocker_resolved"
  blocker_id: string
  fix: string
  impact?: string
}

export interface SessionStartEvent extends BaseEvent {
  type: "session_start"
  goal?: string
}

export interface SessionEndEvent extends BaseEvent {
  type: "session_end"
}

export interface StatusEvent extends BaseEvent {
  type: "status"
  activity: "busy" | "idle" | "error"
  active_tool?: string
  tool_duration_s?: number
}

export interface ProgressEvent extends BaseEvent {
  type: "progress"
  todos: Array<{ content: string; status: string; priority: string }>
  completed: number
  total: number
}

export type ResearchEvent =
  | ApproachEvent
  | HypothesisEvent
  | DirectionEvent
  | DecisionEvent
  | InsightEvent
  | ExperimentStartEvent
  | ExperimentEndEvent
  | MetricEvent
  | BlockerEvent
  | BlockerResolvedEvent
  | SessionStartEvent
  | SessionEndEvent
  | StatusEvent
  | ProgressEvent

export const AGENT_EVENT_TYPES = [
  "approach",
  "hypothesis",
  "direction",
  "decision",
  "insight",
  "experiment_start",
  "experiment_end",
  "metric",
  "blocker",
  "blocker_resolved",
] as const

export type AgentEventType = (typeof AGENT_EVENT_TYPES)[number]
