import type { PluginClientContext } from "@getpaseo/plugin/client";
import { GoScreen } from "./client/go-screen";

export default function contribute(client: PluginClientContext) {
  const removeScreen = client.addScreen({ id: "go", title: "Go to session", Component: GoScreen });
  const a = client.addCommandCenterItem({
    id: "go-requested", title: "Go to requested session", icon: "ArrowRight",
    keywords: ["go", "focus", "jump", "session"], context: "global",
    onSelect({ openScreen }) { openScreen({ screenId: "go", params: { requested: "yes" } }); },
  });
  const b = client.addCommandCenterItem({
    id: "go-search", title: "Go to session…", icon: "Search",
    keywords: ["go", "find", "switch", "tab"], context: "global",
    onSelect({ openScreen }) { openScreen({ screenId: "go", params: {} }); },
  });
  return () => { removeScreen(); a(); b(); };
}
