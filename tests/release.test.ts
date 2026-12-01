import assert from "node:assert/strict";
import test from "node:test";
import { openBooks, starterBooks } from "../lib/notebooks";
import { publishLesson } from "../lib/lesson";
import { encodeHandout, decodeHandout } from "../lib/edition";
import { POST } from "../app/api/plan/route";
import { planOutput } from "../lib/plan";
import { suggestActivities } from "../lib/suggestions";

test("migrates the old notebook with its existing edition and keeps class drafts independent", () => {
  const legacy = publishLesson(starterBooks()[0].workspace);
  legacy.draft.title = "My edited topic";
  const books = openBooks(null, JSON.stringify(legacy));
  assert.deepEqual(books[0].workspace, legacy);
  assert.equal(new Set(books.map(book => book.grade)).size, 3);
  assert.deepEqual(openBooks(JSON.stringify(books), null), books);
  assert.throws(() => openBooks("[]", null));
});
test("student links round trip Unicode, exclude pending work and reject oversized handouts", () => {
  const book = starterBooks()[1];
  book.workspace.draft.activities = [{ title: "Teacher note", text: "private", decision: "pending", id: "1" }];
  const edition = publishLesson(book.workspace).edition!;
  const handout = { classroom: "JSS3 English", edition };
  assert.deepEqual(decodeHandout(encodeHandout(handout)), handout);
  assert.ok(!JSON.stringify(handout).includes("private"));
  assert.throws(() => encodeHandout({ ...handout, edition: { ...edition, instructions: "a".repeat(6001) } }));
  assert.throws(() => decodeHandout("broken"));
});
test("offline examples vary by objective and support level", () => {
  const books = starterBooks();
  const drafts = books.map(b => suggestActivities(b.workspace.draft.objective, "guided")[0]);
  assert.match(drafts[0].text, /bars/); assert.match(drafts[1].text, /Ada/); assert.match(drafts[2].text, /sand/);
  assert.match(suggestActivities(books[2].workspace.draft.objective, "extension")[0].text, /pebbles/);
});
const origin = "http://localhost";
const input = { grade: "JSS3", subject: "English", title: "Inference", objective: "Find two details", need: "guided" };
const options = { method: "POST", headers: { origin, "content-type": "application/json" } };
test("AI route rejects cross-origin requests, oversized bodies and unapproved input fields", async () => {
  const post = (body: string, from = origin) => POST(new Request(origin + "/api/plan", { ...options, headers: { ...options.headers, origin: from }, body }));
  assert.equal((await post(JSON.stringify(input), "https://elsewhere.example")).status, 403);
  assert.equal((await post("x".repeat(8193))).status, 413);
  assert.equal((await post(JSON.stringify({ ...input, pupils: [] }))).status, 400);
});
test("AI response is validated before display and a provider failure leaves the draft intact", async t => {
  t.mock.method(globalThis, "fetch");
  const old = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "unit-test-fixture";
  t.after(() => { if (old === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = old; });
  const sample = { activities: [
    { title: "Read", text: "Underline two details in the passage.", reason: "Makes evidence visible." },
    { title: "Explain", text: "Explain how one detail supports an inference.", reason: "Checks the link between clue and claim." }
  ] };
  const run = () => POST(new Request(origin + "/api/plan", { ...options, body: JSON.stringify(input) }));
  const mock = fetch as unknown as { mock: { mockImplementation(fn: typeof fetch): void } };
  mock.mock.mockImplementation(async () => Response.json({ choices: [{ message: { content: JSON.stringify(sample) } }] }));
  assert.deepEqual(planOutput.parse(await (await run()).json()), sample);
  mock.mock.mockImplementation(async () => Response.json({ choices: [] }));
  assert.equal((await run()).status, 502);
});
