import { useEffect, useRef, useState } from "react";
import type { Activity } from "../lib/lesson";
import { planInput, planOutput, type PlanInput } from "../lib/plan";
import { suggestActivities, type ClassNeed } from "../lib/suggestions";
import { Sparkles } from "lucide-react";

type Props = { lesson: Omit<PlanInput, "need">; onAdd: (activities: Activity[]) => void };
export function PlanControls({ lesson, onAdd }: Props) {
  const [need, setNeed] = useState<ClassNeed>("guided");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const running = useRef<AbortController | null>(null);
  useEffect(() => {
    setBusy(false); setMessage("");
    return () => { running.current?.abort(); running.current = null; };
  }, [lesson.grade, lesson.subject, lesson.title, lesson.objective, need]);
  function offline() {
    onAdd(suggestActivities(lesson.objective, need).map(item => ({ ...item, id: crypto.randomUUID(), source: "Offline planner" })));
    setMessage("Two offline suggestions are ready for review.");
  }
  async function generate() {
    const fields = planInput.safeParse({ ...lesson, need });
    if (!fields.success) { setMessage("Add a title and a learning objective of up to 1,000 characters."); return; }
    if (running.current) return;
    const controller = new AbortController();
    running.current = controller;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields.data), signal: controller.signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The AI planner is unavailable.");
      const plan = planOutput.parse(result);
      if (controller.signal.aborted) return;
      onAdd(plan.activities.map(a => ({ ...a, id: crypto.randomUUID(), decision: "pending", source: "AI planner" })));
      setMessage("Two AI drafts are ready. Review each before publishing.");
    } catch (error) {
      if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : "Could not generate a plan.");
    } finally {
      if (running.current === controller) { running.current = null; setBusy(false); }
    }
  }
  return <div className="planner"><p className="muted">Choose the support your class needs. Each draft stays private until you approve and publish it.</p>
    <label>Class need<select value={need} onChange={e => setNeed(e.target.value as ClassNeed)}><option value="guided">Guided practice</option><option value="extension">Extension challenge</option></select></label>
    <div className="actions"><button className="primary" disabled={busy || !lesson.objective.trim()} onClick={generate}><Sparkles/>{busy ? "Drafting plan…" : "Generate AI plan"}</button>
    <button className="outline" disabled={busy || !lesson.objective.trim()} onClick={offline} aria-description="Create two offline activity suggestions">Suggest activities</button></div>
    <small>Generate AI plan sends the class, subject, title, objective and support level to the AI provider. Suggest activities runs offline.</small>
    {message && <p className="inlineStatus" role="status">{message}</p>}
  </div>;
}
