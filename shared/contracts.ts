import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

export const pendingGo = defineRpc({
  name: "go.pending",
  input: z.object({ clear: z.boolean().optional() }),
  output: z.object({
    request: z.object({ agentId: z.string(), title: z.string(), at: z.number() }).nullable(),
  }),
});
