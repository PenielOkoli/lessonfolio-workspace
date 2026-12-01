import { expect, test } from "@playwright/test";

test("a new subject gets its own exercises, AI review and portable student edition", async ({ page, browser }, info) => {
  await page.goto("/");
  await page.getByRole("button", { name: "New lesson" }).click();
  await page.getByRole("combobox", { name: "Class", exact: true }).selectOption("SS2");
  await page.getByLabel("Subject", { exact: true }).fill("Geography");
  await page.getByLabel("New lesson title").fill("Reading contours");
  await page.getByRole("button", { name: "Create lesson" }).click();
  await page.getByLabel("Learning objective").fill("Distinguish steep and gentle slopes using contour spacing.");
  await page.getByLabel("Import exercise files").setInputFiles(["Map sketch", "Slope check"].map(name => ({
    name: name + ".txt", mimeType: "text/plain", buffer: Buffer.from("Sketch two slopes. Label " + name + ".")
  })));
  await page.getByRole("checkbox", { name: /Map sketch/ }).check();
  const fixture = { activities: [
    { title: "Compare two slopes", text: "Sketch two sets of contours and explain which slope is steeper.", reason: "Makes the spacing rule visible." },
    { title: "Private challenge", text: "Draw a third slope and justify its spacing.", reason: "Checks transfer." }
  ] };
  await page.route("**/api/plan", route => route.fulfill({ json: fixture }));
  await page.getByRole("button", { name: "Generate AI plan" }).click();
  const activity = page.getByRole("article").filter({ hasText: "Compare two slopes" });
  await activity.getByRole("button", { name: "Approve", exact: true }).click();
  await page.screenshot({ path: info.outputPath("review.png"), fullPage: true });
  await page.getByRole("button", { name: "Publish student edition" }).click();
  await page.getByRole("button", { name: "Copy student link" }).click();
  const link = await page.getByLabel("Student link", { exact: true }).inputValue();
  const pupil = await browser.newPage();
  try {
    await pupil.goto(link);
    await expect(pupil.getByRole("heading", { name: "Reading contours" })).toBeVisible();
    await expect(pupil.getByText("Map sketch", { exact: true })).toBeVisible();
    await expect(pupil.getByText("Private challenge")).toHaveCount(0);
    await expect(pupil.getByText("Slope check", { exact: true })).toHaveCount(0);
    await expect(pupil.getByRole("button", { name: "Teacher desk" })).toHaveCount(0);
  } finally { await pupil.close(); }
  await page.getByRole("button", { name: "Return to teacher desk" }).click();
  await page.reload();
  await expect(page.getByLabel("Lesson title", { exact: true })).toHaveValue("Reading contours");
  await page.getByLabel(/My lessons/).selectOption("mixtures");
  await expect(page.getByRole("checkbox", { name: /Map sketch/ })).toHaveCount(0);
});

test("a notebook backup restores separate copies and invalid files preserve the collection", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Back up or restore notebooks").click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download backup" }).click();
  const backup = await (await download).path();
  await page.getByLabel("Restore backup").setInputFiles(backup!);
  await expect(page.getByText("3 lesson copies restored.")).toBeVisible();
  await expect(page.getByRole("combobox", { name: /My lessons/ }).locator("option")).toHaveCount(6);
  await page.getByLabel("Restore backup").setInputFiles({ name: "wrong.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByText(/Choose a valid Lessonfolio backup/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("combobox", { name: /My lessons/ }).locator("option")).toHaveCount(6);
});
