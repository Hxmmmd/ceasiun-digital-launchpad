import { expect, test, type Page } from "@playwright/test";

function collectPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("Failed to load resource")) {
      errors.push(message.text());
    }
  });
  return errors;
}

test.describe("quotation workspace", () => {
  test("service fields follow the selected type and the quotation exports to PDF", async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.goto("/dashboard/quotation");

    await expect(page.locator(".quote-workspace")).toBeVisible();
    await expect(page.getByText("LIVE PREVIEW:")).toBeVisible();
    await expect(page.locator(".quote-paper")).toContainText("QUOTATION");

    await page.getByRole("button", { name: /Project Details/ }).click();
    await page.getByLabel("Service or project type").first().selectOption({ label: "AI Chatbot" });

    await expect(page.getByText("Chatbot channels", { exact: true })).toBeVisible();
    await expect(page.getByText("Knowledge source", { exact: true })).toBeHidden();
    await expect(page.getByText("Number of workflows", { exact: true })).toBeHidden();
    await page.getByText("Optional technical details").click();
    await expect(page.getByText("Knowledge source", { exact: true })).toBeVisible();

    await page.getByLabel("Service or project type").first().selectOption({ label: "AI Workflow Automation" });
    await expect(page.getByText("Chatbot channels", { exact: true })).toBeHidden();
    await expect(page.getByText("Number of workflows", { exact: true })).toBeVisible();

    await expect(page.locator(".quote-paper")).toContainText("PKR 156,750");
    await expect(page.locator(".quote-paper")).toContainText("AI & Automation");

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Generate PDF" }).first().click();
    expect((await download).suggestedFilename()).toMatch(/\.pdf$/i);
    expect(errors, `browser errors: ${errors.join("\n")}`).toEqual([]);
  });

  test("New Quotation and Reset Form are available in the action menu", async ({ page }) => {
    await page.goto("/dashboard/quotation");
    await expect(page.locator(".quote-number")).toHaveText(/^#CQT-\d+-AM-\d{2}$/);
    await page.getByLabel("Full name").fill("Sir Shehzad");
    await expect(page.locator(".quote-number")).toHaveText(/^#CQT-\d+-SS-\d{2}$/);
    const quotationNumber = await page.locator(".quote-number").innerText();

    await page.getByRole("button", { name: "More quotation actions" }).click();
    await page.getByRole("button", { name: "New Quotation" }).click();
    await expect(page.locator(".quote-number")).not.toHaveText(quotationNumber);

    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: "More quotation actions" }).click();
    await page.getByRole("button", { name: "Reset Form" }).click();
    await expect(page.getByRole("button", { name: "From & To" })).toHaveAttribute("aria-current", "step");
  });
});
