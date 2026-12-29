import test from "node:test";
import assert from "node:assert/strict";
import {listRows, matching} from "./shared/rows.ts";
const host = {serverId:"one",label:"Mac"};
const agent = {id:"uuid",title:"Paseo lead",cwd:"/src"};
test("list active agents across pages and preserve host routing", async () => {
  const rows = await listRows(host, async cursor => ({
    entries: [{agent:cursor ? agent : {...agent,archivedAt:"today"}}],
    pageInfo:{hasMore:!cursor,nextCursor:cursor ? null : "second"}
  }));
  assert.deepEqual(rows,[{...agent,...host}]);
  const all = [...rows,{...agent,label:"VPS",serverId:"two"}];
  assert.equal(matching(all,"vps LEAD")[0].serverId,"two");
  assert.equal(matching(all,"uuid").length,2);
});
test("reject cursor loops", async () => {
  await assert.rejects(listRows(host,async()=>({entries:[],pageInfo:{hasMore:true,nextCursor:"same"}})),/cursor/);
});
test("unmount cancels before the next page even when the SDK ignores abort", async () => {
  const controller = new AbortController();
  let calls = 0;
  await assert.rejects(listRows(host, async () => {
    calls++;
    controller.abort();
    return {entries:[],pageInfo:{hasMore:true,nextCursor:"next"}};
  }, controller.signal), {name:"AbortError"});
  assert.equal(calls,1);
});

import { setPending, takePending } from "./server/state.ts";
test("a delayed acknowledgement preserves a newer request for the same agent", () => {
  const jump = {agentId:"abc",title:"lead",at:42};
  setPending(jump);
  const old = takePending();
  setPending(jump);
  const newer = takePending();
  takePending(old.requestId);
  assert.deepEqual(takePending(),newer);
  takePending(newer.requestId);
  assert.equal(takePending(),null);
});
