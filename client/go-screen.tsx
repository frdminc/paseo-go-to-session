import { getPaseoClient, useHosts, useRpc, type PluginScreenProps } from "@getpaseo/plugin/client";
import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { pendingGo } from "../shared/contracts";
import { listRows, matching, type Host, type Row } from "../shared/rows";

export function GoScreen({ params, navigation }: PluginScreenProps) {
  const hosts = JSON.stringify(useHosts().filter(h => h.status === "online").map(({serverId,label}) => ({serverId,label})));
  const takePending = useRpc(pendingGo);
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [note, setNote] = useState("");
  const [jumpNote, setJumpNote] = useState("");
  const [pending, setPending] = useState(0);

  useEffect(() => {
    if (!navigation) { setJumpNote("This client cannot open agent tabs."); return; }
    if (params.agentId) { navigation.openAgent({ agentId: params.agentId }); return; }
    if (params.requested !== "yes") return;
    let live = true;
    void takePending({}).then(({request}) => {
      if (!live) return;
      if (!request) { setJumpNote("No requested session. Search by name below."); return; }
      navigation.openAgent({ agentId: request.agentId });
      if (request.requestId) return takePending({ ackId: request.requestId });
    }).catch(() => { if (live) setJumpNote("Could not retrieve the requested session."); });
    return () => { live = false; };
  }, [params.agentId, params.requested, navigation, takePending]);

  useEffect(() => {
    if (params.agentId || (params.requested === "yes" && !jumpNote)) return;
    const controller = new AbortController();
    const online: Host[] = JSON.parse(hosts);
    setRows([]);
    setNote(online.length ? "" : "No hosts online.");
    setPending(online.length);
    for (const host of online) {
      void listRows(host, cursor => getPaseoClient(host.serverId).agents.list({
        filter: { includeArchived: false }, page: { limit: 100, cursor },
        signal: controller.signal, timeout: 10000,
      }), controller.signal).then(found => {
        if (!controller.signal.aborted) setRows(old => old.concat(found));
      }).catch(() => {
        if (!controller.signal.aborted) setNote(old => old + " Could not load " + host.label + ".");
      }).finally(() => { if (!controller.signal.aborted) setPending(n => n - 1); });
    }
    return () => controller.abort();
  }, [hosts, params.agentId, params.requested, jumpNote]);

  const shown = matching(rows, q);
  const open = ({id,serverId}: Row) => navigation?.openAgent({agentId: id,serverId});
  return <View style={{ flex: 1, padding: 16, gap: 12 }}>
    <TextInput autoFocus placeholder="Agent name, ID, or host" value={q} onChangeText={setQ}
      onSubmitEditing={() => !pending && shown[0] && open(shown[0])} />
    {jumpNote ? <Text>{jumpNote}</Text> : null}
    {note ? <Text>{note}</Text> : null}
    <Text>{pending ? "Searching online hosts…" : shown.length + " sessions"}</Text>
    <FlatList data={shown} keyboardShouldPersistTaps="handled" keyExtractor={r => r.serverId + ":" + r.id}
      renderItem={({item}) => <Pressable onPress={() => open(item)} style={{paddingVertical: 8}}>
        <Text>{item.title}</Text><Text>{item.label} · {item.id.slice(0,7)} · {item.cwd}</Text>
      </Pressable>} />
  </View>;
}
