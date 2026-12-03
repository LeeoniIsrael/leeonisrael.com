import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const viewport of [
  { width: 1440, height: 960 },
  { width: 390, height: 844 },
]) {
  test(`portfolio to Statecheck recovery at ${viewport.width}px`, async ({
    page,
    baseURL,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");
    await page.getByRole("link", { name: "Explore my work" }).click();
    const card = page.locator('[data-showcase="statecheck"]');
    const capture = card.getByRole("img", { name: /profile is preserved/i });
    await capture.scrollIntoViewIfNeeded();
    await expect
      .poll(() => capture.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBe(1440);
    await expect(
      card.getByRole("heading", { name: "Statecheck" }),
    ).toBeVisible();
    await card.getByRole("button", { name: /enlarge/i }).click();
    await expect(page.locator(".inspection-media img")).toBeVisible();
    await page
      .getByRole("button", { name: "Close project details", exact: true })
      .click();

    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(card.getByRole("button", { name: /enlarge/i })).toBeFocused();
    const launch = card.getByRole("link", { name: "Try it free" });
    await expect(launch).toHaveAttribute("href", "/statecheck/");
    await page.keyboard.press("Shift+Tab");
    await expect(launch).toBeFocused();
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await launch.press("Enter");
    await expect(
      page.getByText("Browser simulation", { exact: true }),
    ).toBeVisible();
    expect(new URL(page.url()).origin).toBe(new URL(baseURL!).origin);
    expect(new URL(page.url()).pathname).toMatch(/^\/statecheck\/?$/);
    await page.evaluate(() => document.fonts.ready);
    expect(
      requests.every((url) => new URL(url).origin === new URL(baseURL!).origin),
    ).toBe(true);

    const profile = page.getByLabel("Sample profile");
    const signup = page.getByRole("button", { name: "Make the demo fail" });
    await expect(page.getByText(/No real account is created/)).toBeInViewport();
    await expect(signup).toBeInViewport({ ratio: 1 });
    await expect(profile).toHaveValue("robin");
    await expect(
      page.getByRole("radio", { name: /Server rejection/ }),
    ).toBeChecked();
    await profile.selectOption("micah");
    await signup.press("Enter");
    const retry = page.getByRole("button", { name: "Retry signup" });
    await expect(retry).toBeFocused();
    await expect(page.getByText("2 fields to re-enter", { exact: true })).toBeVisible();
    await expect(page.getByText("0 fields to re-enter", { exact: true })).toBeVisible();
    await expect(page.locator(".compare-case.kept small")).toHaveText("Micah Reed · micah@example.invalid");
    await expect(profile).toHaveValue("micah");
    await expect(profile).toHaveAccessibleDescription(
      "Sample email: micah@example.invalid",
    );
    await expect(page.getByText("Sim 409", { exact: true })).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(result.violations).toEqual([]);
    await retry.press("Enter");
    await expect(
      page.getByText("Micah Reed’s demo workspace is ready."),
    ).toBeVisible();
    await expect(page.getByText("Sim 201", { exact: true })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("link", { name: "Use this check on your form" }).click();
    await expect(page.getByRole("heading", { name: "One failure. Zero retyping." })).toBeFocused();
    await page.getByText("View test and adaptation guide").click();
    await expect(page.getByLabel("Test source")).toContainText("expect(attempts).toEqual([draft, draft])");
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download .spec.ts" }).click()]);
    expect(download.suggestedFilename()).toBe("signup-recovery.spec.ts");
    expect(errors).toEqual([]);
  });
}
