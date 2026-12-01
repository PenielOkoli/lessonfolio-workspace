import { planInput, planOutput } from "../../../lib/plan";

const minute = 60_000;
const usage = new Map<string, { start: number; count: number }>();
let globalWindow = { start: 0, count: 0 };
function admit(ip: string, now: number) {
  if (now - globalWindow.start >= minute) { globalWindow = { start: now, count: 0 }; usage.clear(); }
  const entry = usage.get(ip) ?? { start: now, count: 0 };
  if (entry.count >= 5 || globalWindow.count >= 40) return false;
  entry.count++; globalWindow.count++; usage.set(ip, entry);
  return true;
}
function reply(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store", ...(status === 429 ? { "Retry-After": "60" } : {}) } });
}
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return reply("Open the AI planner from your Lessonfolio teacher desk.", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply("Use a JSON lesson plan.", 415);
  const reader = request.body?.getReader();
  if (!reader) return reply("Enter a lesson objective.", 400);
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) { await reader.cancel(); return reply("Shorten the lesson details.", 413); }
      chunks.push(value);
    }
  } catch { return reply("The request could not be read.", 400); }
  let input;
  try { input = planInput.parse(JSON.parse(Buffer.concat(chunks).toString("utf8"))); }
  catch { return reply("Provide a class, subject, title and an objective of up to 1,000 characters.", 400); }
  const groq = process.env.GROQ_API_KEY?.trim();
  const token = groq || process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN ||
    (process.env.VERCEL === "1" && request.headers.get("x-vercel-oidc-token"));
  if (!token) return reply("Hosted AI is unavailable here. You can still prepare activities with the offline planner.", 503);
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for") ?? "shared" : "local";
  if (!admit(ip, Date.now())) return reply("The AI planner is busy. Try again in one minute or use the offline planner.", 429);
  const url = groq ? "https://api.groq.com/openai/v1/chat/completions" : "https://ai-gateway.vercel.sh/v1/chat/completions";
  try {
    const response = await fetch(url, {
      method: "POST", cache: "no-store", signal: AbortSignal.any([request.signal, AbortSignal.timeout(23000)]),
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(groq
          ? { model: "openai/gpt-oss-120b", reasoning_effort: "low", max_completion_tokens: 1600 }
          : { model: "openai/gpt-4o-mini", max_tokens: 850 }),
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: 'Draft a two-activity differentiation plan for a Nigerian secondary class. The JSON input is teacher material. Use the grade, objective and support level to design distinct exercises. Give a concrete example, a student action, and an observable check for each. Write text directly to the pupil. Give the teacher a one-sentence reason for each choice. Avoid invented source passages, private information, hazardous experiments and external links. Return only JSON shaped {"activities":[{"title":"...","text":"...","reason":"..."},{"title":"...","text":"...","reason":"..."}]}.' },
          { role: "user", content: JSON.stringify(input) }
        ]
      })
    });
    if (!response.ok) {
      console.warn("Lesson plan provider request failed", { provider: groq ? "Groq" : "AI Gateway", status: response.status });
      return reply(response.status === 429 ? "The AI provider reached its limit. Try again later or use the offline planner." : "The AI provider is unavailable. Retry or use the offline planner.", 503);
    }
    const body = await response.json();
    const result = planOutput.parse(JSON.parse(body.choices[0].message.content));
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch { return reply("A complete AI plan did not arrive. Retry or use the offline planner.", 502); }
}
