import { useState } from "react";
import { collectionSchema, type Notebook } from "../lib/notebooks";

export function NotebookBackup({ books, restore }: { books: Notebook[]; restore: (books: Notebook[]) => void }) {
  const [message, setMessage] = useState("");
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(books)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = "lessonfolio-notebooks-" + new Date().toISOString().slice(0,10) + ".json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setMessage("Backup downloaded. Keep it somewhere private.");
  }
  async function importBackup(file?: File) {
    if (!file) return;
    try {
      if (file.size > 4_000_000) throw new Error();
      const copies = collectionSchema.parse(JSON.parse(await file.text())).map(book => ({ ...book, id: crypto.randomUUID() }));
      restore(copies);
      setMessage(copies.length + " lesson copies restored.");
    } catch { setMessage("Choose a valid Lessonfolio backup under 4 MB. Your current lessons are safe."); }
  }
  return <details className="backup"><summary>Back up or restore notebooks</summary>
    <p>Save your drafts, review decisions and editions before changing browsers. Restoring adds a separate copy of each lesson.</p>
    <button className="outline" onClick={download}>Download backup</button>
    <label>Restore backup<input type="file" accept=".json" onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; void importBackup(file); }}/></label>
    <p role="status">{message}</p></details>;
}
