import { useState, type FormEvent } from "react";
import { BookOpen, Plus, X } from "lucide-react";
import { grades, newNotebook, type Notebook } from "../lib/notebooks";

type Props = { books: Notebook[]; active: string; select: (id: string) => void; add: (book: Notebook) => void };
export function NotebookPicker({ books, active, select, add }: Props) {
  const [creating, setCreating] = useState(false);
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const subject = String(fields.get("subject")).trim();
    const title = String(fields.get("title")).trim();
    if (!subject || !title) return;
    add(newNotebook(fields.get("grade") as Notebook["grade"], subject, title));
    setCreating(false);
  }
  return <section className="shelf" aria-label="Lesson collection">
    <div className="shelfBar"><BookOpen aria-hidden="true"/>
      <label className="bookChoice"><span>My lessons · {books.length}</span><select value={active} onChange={e => { select(e.target.value); setCreating(false); }}>
        {books.map(book => <option key={book.id} value={book.id}>{book.grade} {book.subject} / {book.workspace.draft.title.trim() || "Untitled lesson"}</option>)}
      </select></label>
      <button className="outline" aria-expanded={creating} onClick={() => setCreating(!creating)}>{creating ? <X/> : <Plus/>}{creating ? "Cancel" : "New lesson"}</button>
    </div>
    {creating && <form className="newBook" onSubmit={create}>
      <label>Class<select name="grade">{grades.map(g => <option key={g}>{g}</option>)}</select></label>
      <label>Subject<input name="subject" placeholder="e.g. Geography" required maxLength={80} pattern=".*\S.*"/></label>
      <label>New lesson title<input name="title" placeholder="e.g. Reading a contour map" required maxLength={160} pattern=".*\S.*"/></label>
      <button className="primary">Create lesson</button>
    </form>}
  </section>;
}
