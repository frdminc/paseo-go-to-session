import { useRpc, usePaseo, type PluginScreenProps } from "@getpaseo/plugin/client";
import { useEffect, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { pendingGo } from "../shared/contracts";

type Row = { id: string; title: string };

// With params.agentId or a pending request: jump. Otherwise: a filterable list of live agents.
export function GoScreen({ params, navigation }: PluginScreenProps) {
  const paseo = usePaseo();
  const takePending = useRpc(pendingGo);
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      const target = params.agentId ?? (await takePending({ clear: true })).request?.agentId;
      if (target && navigation) { navigation.openAgent({ agentId: target }); return; }
      const list: any = await (paseo as any).agents.list();
      if (!live) return;
      const agents = (list?.agents ?? list ?? []) as Array<{ id: string; title?: string | null }>;
      setRows(agents.map((a) => ({ id: a.id, title: a.title || a.id })));
      if (!navigation) setNote("This host does not expose navigation.");
    })().catch((e) => setNote(String(e)));
    return () => { live = false; };
  }, []);

  const shown = rows.filter((r) => r.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <View style={{ padding: 16, gap: 8 }}>
      <TextInput autoFocus placeholder="Go to session…" value={q} onChangeText={setQ}
        onSubmitEditing={() => shown[0] && navigation?.openAgent({ agentId: shown[0].id })} />
      {note ? <Text>{note}</Text> : null}
      {shown.map((r) => (
        <Pressable key={r.id} onPress={() => navigation?.openAgent({ agentId: r.id })}>
          <Text>{r.title}</Text>
        </Pressable>
      ))}
    </View>
  );
}
