import { z } from "zod";
import { exampleWorkspace } from "./sample";
import { workspaceSchema, type Workspace } from "./lesson";

export const grades = ["JSS1", "JSS2", "JSS3", "SS1", "SS2", "SS3"] as const;
const notebookSchema = z.object({
  id: z.string().min(1), grade: z.enum(grades), subject: z.string().trim().min(1).max(80), workspace: workspaceSchema
});
export const collectionSchema = z.array(notebookSchema).nonempty().refine(items => new Set(items.map(i => i.id)).size === items.length);
export type Notebook = z.infer<typeof notebookSchema>;
export function newNotebook(grade: Notebook["grade"], subject: string, title: string): Notebook {
  return { id: crypto.randomUUID(), grade, subject: subject.trim(), workspace: {
    format: 1, edition: null, draft: { title: title.trim(), objective: "", instructions: "", activities: [], resources: [] }
  } };
}
export function starterBooks(legacy?: Workspace): Notebook[] {
  const english: Workspace = { format: 1, edition: null, draft: {
    title: "Reading between the lines",
    objective: "Infer a character’s feelings and support the inference with two details from a passage.",
    instructions: "Read the passage twice. Underline a detail about what Amaka does, then explain what it suggests.",
    activities: [], resources: [{ title: "At the school gate", attached: true, content: "Amaka reached the school gate before the bell. She checked the folded speech in her pocket for the third time. When her friend waved, she smiled but kept looking towards the assembly hall." }]
  }};
  const science: Workspace = { format: 1, edition: null, draft: {
    title: "Separating mixtures", objective: "Choose between sieving and filtration for two familiar mixtures and justify the choice.",
    instructions: "Compare a mixture of rice and stones with a mixture of sand and water. Sketch a suitable setup for each.",
    activities: [], resources: [{ title: "Equipment cards", attached: true, content: "Sieve, filter paper, funnel, beaker. For each mixture, select your tools and explain which material passes through." }]
  }};
  return [
    { id: "fractions", grade: "JSS2", subject: "Mathematics", workspace: legacy ?? exampleWorkspace() },
    { id: "inference", grade: "JSS3", subject: "English Language", workspace: english },
    { id: "mixtures", grade: "SS1", subject: "Chemistry", workspace: science }
  ];
}
export function openBooks(current: string | null, legacy: string | null) {
  if (current !== null) return collectionSchema.parse(JSON.parse(current));
  return starterBooks(legacy !== null ? workspaceSchema.parse(JSON.parse(legacy)) : undefined);
}
