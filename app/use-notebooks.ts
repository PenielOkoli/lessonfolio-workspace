import { useEffect, useRef, useState } from "react";
import { openBooks, starterBooks } from "../lib/notebooks";
const key = "lessonfolio.notebooks.v2";
export function useNotebooks() {
  const [books, setBooks] = useState(starterBooks);
  const [active, setActive] = useState("fractions");
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [storageNote, setNote] = useState("Opening notebook.");
  const last = useRef<string | null>(null);
  useEffect(() => {
    try {
      last.current = localStorage.getItem(key);
      const loaded = openBooks(last.current, localStorage.getItem("lessonfolio.workspace.v1"));
      setBooks(loaded);
      const selected = sessionStorage.getItem("lessonfolio.open");
      setActive(loaded.find(b => b.id === selected)?.id ?? loaded[0].id);
      setSaving(true);
    } catch { setNote("Session only. Saved data could not be opened."); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!saving) return;
    let cancelled = false;
    function save() {
      if (cancelled) return;
      try {
        const serialized = JSON.stringify(books);
        const existing = localStorage.getItem(key);
        if (existing !== last.current && existing !== serialized) {
          setSaving(false);
          setNote("Another tab saved changes. This tab is session only. Download any handouts before reloading.");
          return;
        }
        localStorage.setItem(key, serialized);
        last.current = serialized;
        setNote("Saved on this device");
      } catch { setNote("Session only. Browser storage is full or unavailable."); }
    }
    if (navigator.locks) void navigator.locks.request(key, save).catch(() => setNote("Session only. Saving is unavailable."));
    else save();
    return () => { cancelled = true; };
  }, [books, saving]);
  function select(id: string) {
    setActive(id);
    try { sessionStorage.setItem("lessonfolio.open", id); } catch { /* Selection still works in memory. */ }
  }
  return { books, setBooks, active, select, ready, storageNote };
}
