import { expect, test } from "@playwright/test";

test.describe("team financial documents", () => {
  test("creates, saves, finds, and downloads a partial payment receipt", async ({ page }) => {
    await page.goto("/dashboard/receipts");
    await expect(page.getByRole("heading", { name: "Receipts" })).toBeVisible();
    await page.getByLabel("Client / business name *").fill("Northstar Retail");
    await page.getByLabel("Invoice total").fill("100000");
    await page.getByLabel("Previously paid").fill("30000");
    await page.getByLabel("Amount received *").fill("40000");
    await expect(page.getByLabel("Remaining balance")).toHaveValue("30000");
    await page.getByLabel("Payment method").selectOption({ label: "Bank Transfer" });
    await page.getByLabel("Transaction ID / reference").fill("TX-RECEIPT-TEST");
    await page.getByLabel("Service description").fill("Website development payment covering discovery, responsive design, implementation, quality checks, and handover. ".repeat(24));
    await expect(page.locator(".sheet")).toContainText("PKR 40,000");
    await page.getByRole("button", { name: "Save receipt" }).click();
    await expect(page.locator("p[role=status]")).toContainText("saved securely");

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF" }).click();
    expect((await download).suggestedFilename()).toMatch(/CR-\d{4}-[A-F0-9-]+\.pdf/);

    await page.getByRole("button", { name: /Documents/ }).click();
    await expect(page.getByText("Northstar Retail")).toBeVisible();
    await page.getByRole("button", { name: "New receipt" }).click();
    await page.getByLabel("Client / business name *").fill("Acme Studio");
    await page.getByLabel("Amount received *").fill("100000");
    await expect(page.locator(".sheet")).toContainText("PKR 100,000");
    await page.getByRole("button", { name: "Save receipt" }).click();
    await expect(page.locator("p[role=status]")).toContainText("saved securely");
  });

  test("calculates an affiliate commission and requires payment data for Paid status", async ({ page }) => {
    await page.goto("/dashboard/payment-vouchers");
    await expect(page.getByRole("heading", { name: "Payment Vouchers" })).toBeVisible();
    await page.getByLabel("Payee name *").fill("John Affiliate");
    await page.getByLabel("Affiliate name").fill("John Affiliate");
    await page.getByLabel("Referred client").fill("Northstar Retail");
    await page.getByLabel("Eligible deal amount").fill("100000");
    await expect(page.getByLabel("Commission amount")).toHaveValue("20000");
    await expect(page.getByLabel("Final payable")).toHaveValue("20000");
    await page.getByLabel("Status").selectOption("Pending");
    await page.getByRole("button", { name: "Save voucher" }).click();
    await expect(page.locator("p[role=status]")).toContainText("saved securely");
    await page.getByLabel("Status").selectOption("Paid");
    await page.getByRole("button", { name: "Save voucher" }).click();
    await expect(page.locator("p[role=status]")).toContainText("payment date, method, amount paid, and paid by");

    await page.getByLabel("Amount paid").fill("20000");
    await page.getByLabel("Payment date").fill("2026-11-13");
    await page.getByLabel("Paid by").fill("Finance Team");
    await page.getByLabel("Transaction ID / transfer reference").fill("TX-VOUCHER-TEST");
    await page.getByRole("button", { name: "Save voucher" }).click();
    await expect(page.locator("p[role=status]")).toContainText("saved securely");

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF" }).click();
    expect((await download).suggestedFilename()).toMatch(/CPV-\d{4}-[A-F0-9-]+\.pdf/);
    await page.getByRole("button", { name: "Templates" }).click();
    await expect(page.getByText("Default Payment Voucher")).toBeVisible();
    await page.getByPlaceholder("e.g. Premium client receipt").fill("Accounting Review");
    await page.getByRole("button", { name: "Save template" }).click();
    await expect(page.getByText("Accounting Review", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Use template" }).last().click();
    await expect(page.getByText("Live document preview")).toBeVisible();
  });
});
