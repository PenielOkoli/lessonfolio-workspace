import type { Activity } from "./lesson";

export type ClassNeed = "guided" | "extension";
export function suggestActivities(objective: string, need: ClassNeed): Activity[] {
  const goal = objective.trim();
  if (!goal) throw new Error("Enter a learning objective first.");
  const plans = need === "guided" ? [
    ["Worked example", "Ask a partner to model the first step towards this goal: " + goal + " Repeat the step with a new example and explain what stayed the same."],
    ["Check for understanding", "In pairs, draw or describe one example that meets this goal: " + goal + " Exchange examples and identify one piece of evidence."]
  ] : [
    ["Find the exception", "Construct an example and a near miss for this goal: " + goal + " Ask a classmate to distinguish them and justify the decision."],
    ["Teach it back", "Design a short challenge for another group based on this goal: " + goal + " Include a solution and explain a common mistake."]
  ];
  const anchors = [
    { match: /fraction/i, example: "Draw two equal bars. Shade 1/2 of one and 3/6 of the other.", challenge: "A pupil says adding one to both parts of 2/3 gives an equivalent fraction. Test this with equal bars." },
    { match: /infer|inference/i, example: "Read this line: Ada rehearsed her greeting twice before knocking. Underline one clue and use it to infer a feeling.", challenge: "Write two plausible interpretations of Ada rehearsing her greeting before knocking. Add one detail that makes only one interpretation convincing." },
    { match: /filtration|sieving/i, example: "Choose a sieve or filter paper for sand mixed with water. Label what passes through and what stays behind.", challenge: "How would you separate a mixture of pebbles, sand and water? Justify each step and predict what remains." }
  ];
  const anchor = anchors.find(a => a.match.test(goal));
  if (anchor) {
    plans[0][1] = need === "guided" ? anchor.example : anchor.challenge;
    plans[1][1] = need === "guided"
      ? "Compare your response with a partner. Point to one detail in your work that demonstrates this goal: " + goal
      : "Exchange solutions. Identify one assumption in your partner’s reasoning and give an example that tests it. Your goal: " + goal;
  }
  return plans.map(([title, text], index) => ({
    id: need + "-" + index, title, text, decision: "pending",
    reason: need === "guided" ? "Guided practice pairs a worked prompt with a check for understanding." : "Extension asks pupils to test an assumption and justify their reasoning."
  }));
}
