import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

export const pendingGo = defineRpc({
  name: "go.pending",
  input: z.object({ ackId: z.string().optional() }),
  output: z.object({
    request: z.object({ requestId: z.string().optional(), agentId: z.string(), title: z.string(), at: z.number() }).nullable(),
  }),
});
