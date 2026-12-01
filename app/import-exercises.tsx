import { useState } from "react";
import type { Draft } from "../lib/lesson";
export function ImportExercises({ onImport }: { onImport: (items: Draft["resources"]) => void }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function load(files: File[]) {
    if (!files.length) return;
    if (files.length > 12) { setMessage("Choose up to 12 files at a time."); return; }
    setBusy(true);
    try {
      const items = await Promise.all(files.map(async file => {
        if (!/\.(txt|md)$/i.test(file.name) || file.size > 32768) throw new Error(file.name + " must be a TXT or Markdown file under 32 KB.");
        const content = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()).trim();
        if (!content || content.includes("\0")) throw new Error(file.name + " needs readable exercise text.");
        return { id: crypto.randomUUID(), title: file.name.replace(/\.[^.]+$/, "") || "Exercise", content, attached: false };
      }));
      onImport(items);
      setMessage(items.length + (items.length === 1 ? " exercise imported." : " exercises imported.") + " Select the ones to include.");
    } catch (error) { setMessage(error instanceof TypeError ? "Use UTF-8 text files. The batch could not be imported." : (error as Error).message); }
    finally { setBusy(false); }
  }
  return <div className="importer"><label>Import exercise files<input type="file" multiple disabled={busy} accept=".txt,.md" onChange={e => { const files = Array.from(e.target.files ?? []); e.target.value = ""; void load(files); }}/></label>
  <small>Up to 12 TXT or Markdown worksheets, 32 KB each.</small><p role="status">{busy ? "Reading exercises…" : message}</p></div>;
}
