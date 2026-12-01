import { useState } from "react";
import { downloadHandout, encodeHandout, type Handout } from "../lib/edition";
export function EditionView({ handout, sharing = false }: { handout: Handout; sharing?: boolean }) {
  const { edition } = handout;
  const [link, setLink] = useState("");
  const [status, setStatus] = useState("");
  async function share() {
    try {
      const url = location.origin + "/read#" + encodeHandout(handout);
      setLink(url);
      try { await navigator.clipboard.writeText(url); setStatus("Student link copied."); }
      catch { setStatus("Select and copy the student link below."); }
    } catch (error) { setStatus((error as Error).message); }
  }
  return <>
    <h2>Learning objective</h2><p>{edition.objective}</p>
    {edition.instructions && <><h2>Instructions</h2><p>{edition.instructions}</p></>}
    {edition.activities.map((item, i) => <section key={i}><h2>{item.title}</h2><p>{item.text}</p></section>)}
    {edition.resources.length > 0 && <h2>Learning resources</h2>}
    {edition.resources.map((item, i) => <details key={i}><summary>{item.title}</summary><p>{item.content}</p></details>)}
    <div className="handoutTools"><div className="actions">{sharing && <button className="outline" onClick={share}>Copy student link</button>}
    <button className="outline" onClick={() => downloadHandout(handout)}>Download handout</button></div>
    {sharing && <small>Anyone with the link can read this edition. Future edits stay in your notebook.</small>}
    <span role="status">{status}</span>
    {link && <label>Student link<input value={link} readOnly onFocus={e => e.currentTarget.select()}/></label>}</div>
  </>;
}
