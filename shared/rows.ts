export type Host = { serverId: string; label: string };
export type Row = Host & { id: string; title: string; cwd: string };
type Page = { entries: { agent: { id: string; title?: string | null; cwd: string; archivedAt?: unknown } }[];
  pageInfo: { hasMore: boolean; nextCursor: string | null } };

export async function listRows(host: Host, fetch: (cursor?: string) => Promise<Page>, signal?: AbortSignal) {
  const rows = new Map<string, Row>();
  const seen = new Set<string>();
  let cursor: string | undefined;
  while (true) {
    signal?.throwIfAborted();
    if (seen.size >= 1000) throw new Error("Too many pages");
    const {entries, pageInfo} = await fetch(cursor);
    for (const {agent} of entries) {
      if (!agent.archivedAt) rows.set(agent.id, {...host, id: agent.id, title: agent.title || agent.id, cwd: agent.cwd});
    }
    if (!pageInfo.hasMore) return [...rows.values()];
    if (!pageInfo.nextCursor || seen.has(pageInfo.nextCursor)) throw new Error("Invalid page cursor");
    cursor = pageInfo.nextCursor;
    seen.add(cursor);
  }
}

export function matching(rows: Row[], query: string) {
  const q = query.trim().toLowerCase();
  const terms = q.split(/\s+/);
  const score = (r: Row) => r.title.toLowerCase() === q || r.id.toLowerCase() === q ? 0 : r.title.toLowerCase().startsWith(q) ? 1 : 2;
  return rows.filter(r => terms.every(t => [r.title,r.id,r.label,r.cwd].some(v => v.toLowerCase().includes(t))))
    .sort((a,b) => score(a)-score(b) || a.title.localeCompare(b.title) || a.label.localeCompare(b.label) || a.id.localeCompare(b.id));
}
