# Release verification

Tested on 1 December 2026 with the production Next.js build, Node 22 and Chrome. All classroom examples are synthetic.

| Check | Observed result |
| --- | --- |
| TypeScript and Next.js production build | Passed. The release builds the teacher desk, standalone student reader and server AI route. |
| Unit and API suite | 10 passed. Covers teacher decisions, immutable editions, old-notebook migration, portable links, differentiated offline examples, request validation and upstream response handling. |
| Browser suite | 10 passed, five at 1280 × 850 and five at 390 × 844. |
| Multi-class preparation | Created an SS2 Geography lesson and imported two distinct exercises in one selection. Switching to Chemistry kept that notebook separate. |
| Approval and distribution | Edited and approved an activity, rejected another, published, then changed the draft. The old student edition retained its approved wording after reload. A fresh browser context opened the shared edition without teacher controls. |
| Backup and recovery | Exported three notebooks, restored three separate copies, rejected an invalid file and recovered all six on reload. |
| Provider evidence | API tests substitute a controlled upstream response. The browser also uses a labelled test fixture for the hosted-plan flow. These checks do not establish live model availability or teaching quality. |

## Public deployment

Vercel deployed GitHub main commit `21be68fa4a6d221a96827405de589a2a0ca8edf0` on 1 December 2026. [Open the live workspace](https://lessonfolio-workspace-o8rp.vercel.app).

On the public JSS3 English lesson, the offline planner produced two draft activities. Approving one, rejecting the other and publishing yielded a separate student link displaying the approved exercise and the attached passage. The initial hosted-model request returned a provider-unavailable message.

After configuring the project’s Production Groq secret and switching the route to `openai/gpt-oss-120b`, application commit `8df9500b622ba6d58688f462e44f0680824cb05d` deployed successfully. On the public teacher desk, Generate AI plan returned two pending activities, “Guided Inference Exercise” and “Partner Discussion Challenge”, with teaching rationales. The first draft used a hypothetical broken vase. During review, its example was replaced with Amaka checking her folded speech, a detail in the attached passage. The reviewer approved the revision and rejected the partner activity. A separate tab opened student edition 2, displayed the exact revised prompt and omitted the rejected activity. This live check complements the deterministic API and browser fixtures.

## Example outputs

| Input | Observed output | Source |
| --- | --- | --- |
| Mathematics, equivalent fractions, guided practice | Draw two equal bars. Shade 1/2 of one and 3/6 of the other. | Offline planner, unit-tested |
| English, inference, guided practice | Read this line: Ada rehearsed her greeting twice before knocking. Underline one clue and use it to infer a feeling. | Offline planner, unit-tested |
| Chemistry, separation, extension | How would you separate a mixture of pebbles, sand and water? Justify each step and predict what remains. | Offline planner, unit-tested |
| Geography, contour spacing, guided practice | Sketch two sets of contours and explain which slope is steeper. | Browser fixture for the AI review and sharing flow |

## AI-use reflection and limits

Tochukwu selected the secondary-school scope, requested multi-class exercise uploads and prioritized teacher review for the demo. Codex implemented the release changes, authored the automated checks and prepared the technical evidence. A learner-recorded demo and personal reflection should describe what the learner actually reviewed. No classroom pilot or pupil outcome has been measured.

The single-teacher edition saves drafts locally and supports explicit backups. It has no cloud account sync or central student-record store. Shared snapshots have no revocation or authenticity signature. Public links are suitable for classroom materials that may be forwarded. Short links carry up to 6 KB of UTF-8 edition data; use the downloadable handout for larger editions. The server limits request size, output length and calls per running instance. A school-wide hosted service would need account-level quotas and a durable shared limiter.
