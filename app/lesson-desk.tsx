"use client";

import { useState } from "react";
import { ArrowUpRight, BookOpen, Check, CheckCircle2, ChevronDown, CircleAlert, ClipboardList, FileText, Layers, LayoutDashboard, Plus, Send, Sparkles } from "lucide-react";
import { NotebookCover } from "./notebook-cover";
import { ResourceRow } from "./resource-row";
import { ResourceForm } from "./resource-form";
import { useNotebooks } from "./use-notebooks";
import { NotebookBackup } from "./notebook-backup";
import { NotebookPicker } from "./notebook-picker";
import { PlanControls } from "./plan-controls";
import { ImportExercises } from "./import-exercises";
import { EditionView } from "./edition-view";
import { publicationIssue, publishLesson, reviewActivity, reviseActivity } from "../lib/lesson";
import type { Draft, Workspace } from "../lib/lesson";
export function LessonDesk() {
  const { books, setBooks, active, select, ready, storageNote } = useNotebooks();
  const book = books.find(item => item.id === active) ?? books[0];
  const workspace = book.workspace;
  const classroom = book.grade + " " + book.subject;
  const [notice, setNotice] = useState("");
  const [student, setStudent] = useState(false);
  function setWorkspace(change: (current: Workspace) => Workspace) {
    setBooks(current => current.map(item => item.id === book.id ? { ...item, workspace: change(item.workspace) } : item));
  }
  function selectBook(id: string) { select(id); setNotice(""); setStudent(false); }

  const { draft, edition } = workspace;
  const approved = draft.activities.filter(item => item.decision === "approved").length;
  const attachments = draft.resources.filter(item => item.attached).length;
  const issue = publicationIssue(draft);

  function edit(change: (current: Draft) => Draft) {
    setWorkspace(current => ({ ...current, draft: change(current.draft) }));
    setNotice("");
  }
  function updateResource(index: number, changes: Partial<Pick<Draft["resources"][number], "title" | "content" | "attached">>) {
    edit(current => ({
      ...current,
      resources: current.resources.map((item, i) => i === index ? { ...item, ...changes } : item)
    }));
  }

  function publish() {
    setWorkspace(current => publishLesson(current));
    setStudent(true);
    setNotice("Student edition published on this device.");
    window.scrollTo(0, 0);
  }
  function openView(showStudent: boolean) {
    setStudent(showStudent);
    setNotice("");
    window.scrollTo(0, 0);
  }

  const heading = student ? edition?.title || "Student edition" : draft.title.trim() || "Untitled lesson";

  return <>
    <a className="skip" href="#notebook">Skip to lesson</a>
    <header className="topbar"><div className="bar">
      <span className="brand"><img src="/folio.svg" width="34" height="34" alt="" />Lessonfolio</span>
      <nav className="views" aria-label="Workspace views">
        <button aria-pressed={!student} onClick={() => openView(false)}><LayoutDashboard/>Teacher desk</button>
        <button aria-pressed={student} onClick={() => openView(true)}><BookOpen/>Student view</button>
      </nav>
      <span className="saveState">{storageNote === "Saved on this device" ? <CheckCircle2/> : <CircleAlert/>}{storageNote}</span>
    </div></header>
    <main id="notebook" tabIndex={-1}>
      {!student && ready && <NotebookPicker books={books} active={book.id} select={selectBook} add={entry => {
        setBooks(current => [...current, entry]); selectBook(entry.id);
      }}/>}
      <div className="mast">
        <div className="mastText">
          <p className="mastMeta"><span>{student ? "Student edition" : "Lesson notebook"}</span><i aria-hidden="true"/>{classroom}</p>
          <h1>{heading}</h1>
          <p className="sub">{student ? (edition ? `Edition ${edition.version} · Published on this device` : "Published lessons appear here.") : "Prepare your lesson, review activities and choose what your students see."}</p>
        </div>
        <NotebookCover/>
      </div>
      {!student && <nav className="mobileSections" aria-label="Jump to lesson section">
        <a href="#lesson-draft">Draft</a><a href="#lesson-activities">Activities</a>
        <a href="#lesson-resources">Resources</a><a href="#publish-lesson">Publish</a>
      </nav>}
      <p role="status" className={notice ? "notice" : "sr"}>{notice}</p>
      {student ? <article className="paper reading">
        {edition ? <EditionView key={book.id + edition.version} handout={{ classroom, edition }} sharing/> : <><BookOpen/><h2>Your first edition starts at the teacher desk.</h2><p>Publish a lesson to see the student copy here.</p></>}
        <button className="outline" onClick={() => openView(false)}>Return to teacher desk</button>
      </article> : <div className="grid"><fieldset key={book.id} disabled={!ready} className="editor" aria-label="Lesson editor">
        <section id="lesson-draft" className="paper"><div className="sectionTitle"><FileText/><h2>Lesson draft</h2></div>
          <label>Lesson title<input maxLength={160} value={draft.title} onChange={e => edit(d => ({ ...d, title: e.target.value }))}/></label>
          <label>Learning objective<textarea maxLength={1000} rows={2} value={draft.objective} onChange={e => edit(d => ({ ...d, objective: e.target.value }))}/></label>
          <label>Student instructions<textarea rows={3} value={draft.instructions} onChange={e => edit(d => ({ ...d, instructions: e.target.value }))}/></label>
        </section>
        <section id="lesson-activities" className="paper"><div className="sectionTitle"><Sparkles/><h2>Activity suggestions</h2></div>
          <PlanControls lesson={{ grade: book.grade, subject: book.subject, title: draft.title, objective: draft.objective }}
            onAdd={items => edit(d => ({ ...d, activities: [...d.activities, ...items] }))}/>
          {draft.activities.map((item, index) => <article className="activity" key={item.id}>
            <div className="row"><strong>{item.title}</strong><span className={`tag ${item.decision}`}>{item.decision}</span></div>
            {item.source && <p className="activityReason">{item.source}{item.reason && " · " + item.reason}</p>}
            <label>Activity {index + 1}<textarea rows={3} value={item.text} onChange={e => edit(d => reviseActivity(d, item.id, e.target.value))}/></label>
            <div className="actions"><button className="outline" disabled={!item.text.trim() || item.decision === "approved"} onClick={() => edit(d => reviewActivity(d, item.id, "approved"))}><Check size={15}/> Approve</button>
            <button className="quiet" disabled={item.decision === "rejected"} onClick={() => edit(d => reviewActivity(d, item.id, "rejected"))}>Reject</button></div>
          </article>)}
        </section>
        <section id="lesson-resources" className="paper"><div className="sectionTitle"><Layers/><h2>Resources</h2></div>
          <details className="resourceForm">
            <summary><Plus aria-hidden="true"/>Add a resource<ChevronDown aria-hidden="true" className="chevron"/></summary>
            <ResourceForm onSave={fields => {
              const resource = { ...fields, id: crypto.randomUUID(), attached: false };
              edit(current => ({ ...current, resources: [...current.resources, resource] }));
              setNotice("Resource saved. Select its checkbox to attach it to the lesson.");
            }} />
          </details>
          <ImportExercises onImport={items => edit(d => ({ ...d, resources: [...d.resources, ...items] }))}/>
          {draft.resources.map((item, index) => (
            <ResourceRow key={item.id ?? `sample-${index}`} item={item}
              onAttach={attached => updateResource(index, { attached })}
              onSave={fields => {
                updateResource(index, fields);
                setNotice("Resource updated in your draft.");
              }} />
          ))}
        </section>
      </fieldset>
      <aside className="rail" aria-label="Lesson publishing and navigation">
        <section id="publish-lesson" className="paper publish"><div className="sectionTitle"><ClipboardList/><h2>Publish lesson</h2></div>
        <p>Publish a copy for your students. You can keep editing your draft afterwards.</p>
        <dl><div><dt>Approved activities</dt><dd>{approved}</dd></div><div><dt>Attached resources</dt><dd>{attachments}</dd></div>
        <div><dt>Latest edition</dt><dd>{edition ? "v" + edition.version : "Unpublished"}</dd></div></dl>
        {issue && <p className="issue"><CircleAlert/>{issue}</p>}
        <button className="primary" disabled={!ready || !!issue} onClick={publish}><Send size={16}/>Publish student edition</button>
        </section>
        <nav className="contents" aria-label="Jump to lesson section">
          <h2>In this notebook</h2>
          <a href="#lesson-draft"><FileText/>Lesson draft<ArrowUpRight/></a>
          <a href="#lesson-activities"><Sparkles/>Activity suggestions<ArrowUpRight/></a>
          <a href="#lesson-resources"><Layers/>Resources<ArrowUpRight/></a>
        </nav>
        <NotebookBackup books={books} restore={copies => setBooks(current => [...current, ...copies])}/>
      </aside>
      </div>}
    </main></>;
}
