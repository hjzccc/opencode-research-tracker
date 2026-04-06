import type { Plugin } from "@opencode-ai/plugin"
import { researchLogTool } from "./tools"
import { createEventHandler } from "./event-handler"

const SYSTEM_PROMPT_INJECTION = `You have a research_log tool for tracking research progress. Organize work into approaches (research branches):
- approach: define a research direction/strategy (nest via parent_id for sub-approaches)
- hypothesis: what you're testing (link to approach via approach_id)
- experiment_start/experiment_end: experiments under an approach (use approach_id)
- metric: quantitative results (use approach_id to link)
- direction: when pivoting between approaches (use from_approach_id/to_approach_id)
- decision: when choosing between alternatives
- insight: important learnings
- blocker/blocker_resolved: problems and fixes

Create an approach node when starting a new research direction. Use approach_id on child events to build the exploration tree. Log at decision points, not every step.`

const ResearchTrackerPlugin: Plugin = async () => {
  const eventHandler = createEventHandler()

  return {
    tool: {
      research_log: researchLogTool,
    },

    event: eventHandler,

    "experimental.chat.system.transform": async (_input, output) => {
      output.system.push(SYSTEM_PROMPT_INJECTION)
    },
  }
}

export default ResearchTrackerPlugin
