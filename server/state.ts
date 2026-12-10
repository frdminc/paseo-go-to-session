// One pending request per host. In memory: a restart drops it, which is fine for a nudge.
export interface GoRequest { agentId: string; title: string; at: number }
let pending: GoRequest | null = null;
export const setPending = (r: GoRequest) => { pending = r; };
export const takePending = (clear: boolean) => { const r = pending; if (clear) pending = null; return r; };
