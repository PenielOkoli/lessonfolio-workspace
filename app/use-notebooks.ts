import { useEffect, useRef, useState } from "react";
import { collectionSchema, openBooks, starterBooks, type Notebook } from "../lib/notebooks";

const key = "lessonfolio.notebooks.v2";
const recoveryKey = "lessonfolio.unsaved.v2";

export function useNotebooks() {
  const [books, display] = useState(starterBooks);
  const current = useRef(books);
  const [active, setActive] = useState("fractions");
  const [ready, setReady] = useState(false);
  const [storageNote, setNote] = useState("Opening notebook.");
  const last = useRef<string | null>(null);
  const writable = useRef(false);

  function persist() {
    if (!writable.current) return;
    const write = () => {
      if (!writable.current) return;
      const value = JSON.stringify(current.current);
      const existing = localStorage.getItem(key);
      if (existing !== last.current && existing !== value) {
        writable.current = false;
        setNote("Another tab saved changes. Download a backup of this tab before closing.");
        return;
      }
      localStorage.setItem(key, value);
      last.current = value;
      sessionStorage.removeItem(recoveryKey);
      setNote("Saved on this device");
    };
    const failed = () => setNote("Session only. Storage is unavailable. Download a backup.");
    if (navigator.locks) void navigator.locks.request(key, write).catch(failed);
    else { try { write(); } catch { failed(); } }
  }

  useEffect(() => {
    try {
      last.current = localStorage.getItem(key);
      let loaded = openBooks(last.current, localStorage.getItem("lessonfolio.workspace.v1"));
      writable.current = true;
      const pending = sessionStorage.getItem(recoveryKey);
      if (pending) {
        const entry = JSON.parse(pending);
        loaded = collectionSchema.parse(entry.books);
        if (entry.base !== last.current && JSON.stringify(loaded) !== last.current) {
          writable.current = false;
          setNote("Recovered edits from this tab. Download a backup before closing.");
        }
      }
      current.current = loaded;
      display(loaded);
      const selected = sessionStorage.getItem("lessonfolio.open");
      setActive(loaded.find(b => b.id === selected)?.id ?? loaded[0].id);
      persist();
    } catch { writable.current = false; setNote("Session only. Saved data could not be opened."); }
    setReady(true);
  }, []);

  function setBooks(change: (books: Notebook[]) => Notebook[]) {
    const next = change(current.current);
    current.current = next;
    display(next);
    if (!writable.current) return;
    // A navigation may cancel the asynchronous lock before it persists the edit.
    try { sessionStorage.setItem(recoveryKey, JSON.stringify({ base: last.current, books: next })); }
    catch { setNote("Saving changes. Keep this tab open."); }
    persist();
  }
  function select(id: string) {
    setActive(id);
    try { sessionStorage.setItem("lessonfolio.open", id); } catch { /* In-memory selection still works. */ }
  }
  return { books, setBooks, active, select, ready, storageNote };
}
