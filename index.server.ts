import { defineAgentTool, type PluginServerContext } from "@getpaseo/plugin/server";
import { z } from "zod";
import { pendingGo } from "./shared/contracts";
import { setPending, takePending } from "./server/state";

const goTool = defineAgentTool({
  name: "go_to_session",
  description:
    "Take the user to a live session in their Paseo app. Find the agentId first with list_agents (match title or labels) or transcript_search_conversations. This queues the jump; the user finishes it with one keypress (Command Center: 'Go to requested session'). Never starts or messages a session.",
  input: z.object({ agentId: z.string().min(1), title: z.string().max(200).default("") }).strict(),
  async execute({ agentId, title }) {
    setPending({ agentId, title: title || agentId, at: Date.now() });
    return { text: `Queued. Tell the user to press Ctrl+K and choose "Go to requested session" for ${title || agentId}.` };
  },
});

export default function contribute(server: PluginServerContext) {
  server.handle(pendingGo, ({ clear }) => ({ request: takePending(Boolean(clear)) }));
  const removeTools = server.before("agent.session_open", ({ request }) => {
    if (request.purpose !== "interactive" || !["claude", "codex"].includes(request.provider)) return;
    return { ...request, tools: [...request.tools, goTool] };
  });
  return () => { removeTools(); };
}
