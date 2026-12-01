import { z } from "zod";
import { editionSchema } from "./lesson";
export const handoutSchema = z.object({ classroom: z.string().max(120), edition: editionSchema });
export type Handout = z.infer<typeof handoutSchema>;
export function encodeHandout(handout: Handout) {
  const bytes = new TextEncoder().encode(JSON.stringify(handoutSchema.parse(handout)));
  if (bytes.length > 6000) throw new Error("This edition is long. Download the handout to share it in full.");
  return btoa(Array.from(bytes, b => String.fromCharCode(b)).join("")).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
export function decodeHandout(hash: string): Handout {
  if (!hash || hash.length > 8000) throw new Error("Invalid edition");
  const bytes = Uint8Array.from(atob(hash.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0));
  return handoutSchema.parse(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
}
export function downloadHandout({ classroom, edition }: Handout) {
  const sections = [
    [edition.title, classroom + " · Edition " + edition.version],
    ["Learning objective", edition.objective], ["Instructions", edition.instructions],
    ...edition.activities.map(a => [a.title, a.text]), ...edition.resources.map(r => [r.title, r.content])
  ];
  const content = sections.filter(([, body]) => body).map(([title, body]) => title + "\n" + body).join("\n\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = (edition.title.replace(/[^\p{L}\p{N} -]/gu, "").slice(0,70) || "Lesson") + " v" + edition.version + ".txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
