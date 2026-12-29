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
