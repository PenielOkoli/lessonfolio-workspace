# Lessonfolio

[Open Lessonfolio on Vercel](https://lessonfolio-workspace-o8rp.vercel.app)

On 1 December 2026, the production Groq planner generated two activities for JSS3 English. A teacher-reviewed activity appeared in the shared student edition. [Live verification](docs/verification.md#public-deployment)

A secondary-school teacher can prepare several lessons, ask for differentiated exercises, and publish exactly the activities and resources they have reviewed. Lessonfolio is the AI-Assisted Teacher Workspace, Frontend Advanced Project 5 in the FlexiSAF capstone.

[Presentation PDF](docs/Lessonfolio-presentation.pdf) · [Three-minute demo guide](docs/demo.md) · [Colour palette](docs/palette.md) · [Verification and AI-use reflection](docs/verification.md)

## Screenshots

| Screen | Desktop | Phone |
| --- | --- | --- |
| Teacher desk | [Open desktop view](Screenshots/desktop-desk.webp) | [Open mobile view](Screenshots/phone-desk.webp) |
| Published student edition | [Open desktop view](Screenshots/desktop-student.webp) | [Open mobile view](Screenshots/phone-student.webp) |

[AI activity review using a controlled response fixture](Screenshots/ai-review-fixture.webp)

## Try the classroom workflow

1. Open **My lessons**. Explore JSS2 Mathematics, JSS3 English Language and SS1 Chemistry, or create a lesson for any JSS1–SS3 class and subject.
2. In English, review the inference objective. Choose the class need, then **Generate AI plan**. Read the two pupil-facing activities and the reasons for choosing them. **Suggest activities** provides an explicit offline option.
3. Edit and approve one activity. Reject the other. Upload several TXT or Markdown exercises, then select the ones pupils should receive.
4. Choose **Publish student edition**, copy the student link and open it on another device. Pupils can expand the passage or download the full handout. Later draft edits leave that edition intact.
5. Use **Back up or restore notebooks** to move drafts, resources and published editions between browsers.

## Design decisions

- **Teacher approval is explicit.** Both planners create pending drafts. Editing approved activity text resets its review. Only approved activities and attached resources enter an edition.
- **Each lesson has its own workspace.** The notebook collection preserves the previous single-lesson format on upgrade. Class and subject belong to each notebook.
- **A student can open a link without an account.** The published edition travels in the URL fragment. It contains no draft, teacher rationale or rejected activity. Anyone holding it can read or forward it. Larger editions can be shared as a text handout.
- **Teacher work stays on the device.** The app detects storage failures and conflicting saves. Export a backup before clearing site data. Restoring a backup creates separate copies.
- **Hosted AI stays server-side.** The endpoint validates the allowed lesson fields and the structure of the returned activities. The UI explains which fields leave the device and handles provider outages. [Configuration and limits](docs/AI-setup.md)

## Run and test

Use Node.js 22 and npm. The app uses Next.js App Router, React, TypeScript, Zod and Playwright.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The offline planner works immediately. Configure a project-specific server credential or Vercel AI Gateway identity for hosted generation.

```sh
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:browser
```

The browser suite runs against the production build at desktop and phone sizes. Set `PLAYWRIGHT_CHROME` to use an installed Chromium executable or `PLAYWRIGHT_PORT` to use another port. [Continuous integration](https://github.com/PenielOkoli/lessonfolio-workspace/actions/workflows/check.yml)

## Project record

[Original product brief and learning milestones](docs/product.md) · [First code walkthrough](docs/first-session.md) · [Sample exercise for recording](docs/demo-exercise.txt)
