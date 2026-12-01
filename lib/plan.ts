import { z } from "zod";
export const planInput = z.object({
  grade: z.enum(["JSS1", "JSS2", "JSS3", "SS1", "SS2", "SS3"]),
  subject: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(160),
  objective: z.string().trim().min(1).max(1000),
  need: z.enum(["guided", "extension"])
}).strict();
export const planOutput = z.object({
  activities: z.array(z.object({
    title: z.string().trim().min(1).max(100), text: z.string().trim().min(15).max(1400),
    reason: z.string().trim().min(1).max(350)
  }).strict()).length(2)
}).strict();
export type PlanInput = z.infer<typeof planInput>;
export type PlanOutput = z.infer<typeof planOutput>;
