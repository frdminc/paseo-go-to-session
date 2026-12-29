import { randomUUID } from "node:crypto";

// One ephemeral pending request per host. Only its own acknowledgement can remove it.
export interface GoRequest { agentId: string; title: string; at: number }
let pending: (GoRequest & { requestId: string }) | null = null;
export const setPending = (r: GoRequest) => { pending = { ...r, requestId: randomUUID() }; };
export function takePending(ackId?: string) {
  const request = pending;
  if (request && request.requestId === ackId) pending = null;
  return request;
}
