"use client";
import { useEffect, useState } from "react";
import { decodeHandout, type Handout } from "../../lib/edition";
import { EditionView } from "../edition-view";
export default function StudentPage() {
  const [handout, setHandout] = useState<Handout | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    function read() {
      try { setHandout(decodeHandout(location.hash.slice(1))); setError(false); }
      catch { setHandout(null); setError(true); }
    }
    read(); window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return <main><span className="brand"><img src="/folio.svg" width="34" height="34" alt=""/>Lessonfolio</span>
    {handout ? <><header className="mast studentMast"><div className="mastText"><p className="mastMeta">{handout.classroom} · Student edition {handout.edition.version}</p><h1>{handout.edition.title}</h1></div></header>
    <article className="reading paper"><EditionView handout={handout}/></article></> :
    <section className="reading paper"><h1>{error ? "This student link is incomplete" : "Opening your lesson…"}</h1>{error && <p>Ask your teacher to copy the full student link again or send the downloaded handout.</p>}</section>}</main>;
}
