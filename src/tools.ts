import { tool } from "@opencode-ai/plugin"
import { writeEvent } from "./writer"

export const researchLogTool = tool({
  description: `Log a research event to track progress. Use this at key milestones:
- approach: Define a research direction or strategy branch (can be nested via parent_id)
- hypothesis: Record what you're testing and why
- direction: Record when you pivot strategy (from X to Y because Z)
- decision: Record when you choose between alternatives
- insight: Record important learnings from experiments
- experiment_start: Record when launching a new experiment
- experiment_end: Record experiment results and assessment
- metric: Record quantitative measurements (PPL, accuracy, recovery, loss, etc.)
- blocker: Record problems that are blocking progress
- blocker_resolved: Record how a blocker was fixed

Use approach_id to link events to a specific research approach/branch.`,

  args: {
    type: tool.schema.enum([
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
    ]),
    id: tool.schema.string().optional().describe("Unique ID for approach/hypothesis/experiment/blocker (e.g. a1, h1, exp1, bug1)"),
    parent_id: tool.schema.string().optional().describe("Parent approach ID for nesting (approach type only)"),
    approach_id: tool.schema.string().optional().describe("Which approach this event belongs to"),
    title: tool.schema.string().optional().describe("Title for approach or blocker"),
    text: tool.schema.string().optional().describe("Main content for hypothesis/insight"),
    description: tool.schema.string().optional().describe("Description for approach or blocker"),
    status: tool.schema.string().optional().describe("Status: active/succeeded/failed/abandoned/paused for approach, testing/confirmed/rejected for hypothesis, success/failure/partial for experiment_end"),
    from: tool.schema.string().optional().describe("Direction change: what you were doing"),
    to: tool.schema.string().optional().describe("Direction change: what you're switching to"),
    from_approach_id: tool.schema.string().optional().describe("Direction: approach ID you're leaving"),
    to_approach_id: tool.schema.string().optional().describe("Direction: approach ID you're moving to"),
    reason: tool.schema.string().optional().describe("Why for direction change"),
    question: tool.schema.string().optional().describe("Decision: what was the question"),
    choice: tool.schema.string().optional().describe("Decision: what you chose"),
    alternatives: tool.schema.string().optional().describe("Decision: other options considered (comma-separated)"),
    reasoning: tool.schema.string().optional().describe("Decision: why you chose this"),
    name: tool.schema.string().optional().describe("Experiment name"),
    hypothesis_id: tool.schema.string().optional().describe("Which hypothesis this experiment tests"),
    params: tool.schema.string().optional().describe("Experiment parameters as JSON string"),
    experiment_id: tool.schema.string().optional().describe("Which experiment this relates to"),
    summary: tool.schema.string().optional().describe("Experiment end summary"),
    metrics: tool.schema.string().optional().describe("Experiment end metrics as JSON string (e.g. {\"PPL\": 6.6})"),
    key: tool.schema.string().optional().describe("Metric name (e.g. PPL, recovery, accuracy)"),
    value: tool.schema.number().optional().describe("Metric numeric value"),
    unit: tool.schema.string().optional().describe("Metric unit (e.g. %, s, GB)"),
    context: tool.schema.string().optional().describe("Metric context label"),
    severity: tool.schema.string().optional().describe("Blocker severity: blocking or warning"),
    blocker_id: tool.schema.string().optional().describe("Which blocker was resolved"),
    fix: tool.schema.string().optional().describe("How the blocker was fixed"),
    impact: tool.schema.string().optional().describe("Impact of the fix"),
    evidence: tool.schema.string().optional().describe("Evidence supporting an insight"),
  },

  async execute(args, ctx) {
    const sessionID = ctx.sessionID

    switch (args.type) {
      case "approach":
        writeEvent(sessionID, {
          type: "approach",
          source: "agent",
          id: args.id ?? `a_${Date.now()}`,
          parent_id: args.parent_id,
          title: args.title ?? "",
          description: args.description,
          status: (args.status as "active" | "succeeded" | "failed" | "abandoned" | "paused") ?? "active",
        })
        return `Logged approach: ${args.title}`

      case "hypothesis":
        writeEvent(sessionID, {
          type: "hypothesis",
          source: "agent",
          id: args.id ?? `h_${Date.now()}`,
          approach_id: args.approach_id,
          text: args.text ?? "",
          status: (args.status as "testing" | "confirmed" | "rejected") ?? "testing",
        })
        return `Logged hypothesis: ${args.text}`

      case "direction":
        writeEvent(sessionID, {
          type: "direction",
          source: "agent",
          from: args.from ?? "",
          to: args.to ?? "",
          reason: args.reason ?? "",
          from_approach_id: args.from_approach_id,
          to_approach_id: args.to_approach_id,
        })
        return `Logged direction change: ${args.from} → ${args.to}`

      case "decision":
        writeEvent(sessionID, {
          type: "decision",
          source: "agent",
          question: args.question ?? "",
          choice: args.choice ?? "",
          alternatives: args.alternatives?.split(",").map((s: string) => s.trim()) ?? [],
          reasoning: args.reasoning ?? "",
        })
        return `Logged decision: ${args.choice}`

      case "insight":
        writeEvent(sessionID, {
          type: "insight",
          source: "agent",
          text: args.text ?? "",
          evidence: args.evidence,
        })
        return `Logged insight: ${args.text}`

      case "experiment_start":
        writeEvent(sessionID, {
          type: "experiment_start",
          source: "agent",
          id: args.id ?? `exp_${Date.now()}`,
          name: args.name ?? "",
          approach_id: args.approach_id,
          hypothesis_id: args.hypothesis_id,
          params: args.params ? JSON.parse(args.params) : undefined,
        })
        return `Logged experiment start: ${args.name}`

      case "experiment_end":
        writeEvent(sessionID, {
          type: "experiment_end",
          source: "agent",
          experiment_id: args.experiment_id ?? "",
          approach_id: args.approach_id,
          status: (args.status as "success" | "failure" | "partial") ?? "success",
          summary: args.summary ?? "",
          metrics: args.metrics ? JSON.parse(args.metrics) : undefined,
        })
        return `Logged experiment end: ${args.summary}`

      case "metric":
        writeEvent(sessionID, {
          type: "metric",
          source: "agent",
          approach_id: args.approach_id,
          experiment_id: args.experiment_id,
          key: args.key ?? "",
          value: args.value ?? 0,
          unit: args.unit,
          context: args.context,
        })
        return `Logged metric: ${args.key}=${args.value}${args.unit ?? ""}`

      case "blocker":
        writeEvent(sessionID, {
          type: "blocker",
          source: "agent",
          id: args.id ?? `bug_${Date.now()}`,
          approach_id: args.approach_id,
          title: args.title ?? "",
          description: args.description ?? "",
          severity: (args.severity as "blocking" | "warning") ?? "blocking",
        })
        return `Logged blocker: ${args.title}`

      case "blocker_resolved":
        writeEvent(sessionID, {
          type: "blocker_resolved",
          source: "agent",
          blocker_id: args.blocker_id ?? "",
          fix: args.fix ?? "",
          impact: args.impact,
        })
        return `Logged blocker resolved: ${args.fix}`

      default:
        return `Unknown event type: ${args.type}`
    }
  },
})
