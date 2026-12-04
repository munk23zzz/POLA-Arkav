import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const [width, height] of [
  [1280, 720],
  [1440, 900],
  [1920, 1080],
]) {
  test(`desktop ${width}x${height}: beranda, formulir dan pelacakan utuh`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const noOverflow = async () => {
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBe(true);
      expect(
        await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight),
      ).toBe(true);
    };
    // Halaman pelacakan boleh menggulir vertikal (timeline v3 lebih rinci);
    // yang dikunci adalah tidak ada luapan horizontal.
    const noHorizontal = async () => {
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      ).toBe(true);
    };
    const inside = async (locator: any) => {
      await locator.scrollIntoViewIfNeeded();
      const r = await locator.boundingBox();
      expect(r).not.toBeNull();
      expect(r!.x).toBeGreaterThanOrEqual(0);
      expect(r!.y).toBeGreaterThanOrEqual(0);
      expect(r!.x + r!.width).toBeLessThanOrEqual(width + 1);
      expect(r!.y + r!.height).toBeLessThanOrEqual(height + 1);
    };
    await page.goto("/");
    // Beranda adalah halaman pemasaran: boleh menggulir vertikal sejak
    // desain v3 (hero + proses + batasan + footer). Yang dikunci hanya
    // tidak ada luapan horizontal dan CTA utama berada di dalam lebar layar.
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
    for (const name of ["Mulai bercerita", "Lacak aduan"]) {
      const cta = page.getByRole(name === "Lacak aduan" ? "link" : "button", { name, exact: true });
      await expect(cta).toBeVisible();
      const r = await cta.boundingBox();
      expect(r).not.toBeNull();
      expect(r!.x).toBeGreaterThanOrEqual(0);
      expect(r!.x + r!.width).toBeLessThanOrEqual(width + 1);
    }
    await page.screenshot({ path: `docs/desktop-home-${width}.png` });
    await page.goto("/user/lapor/formulir");
    await noOverflow();
    await inside(page.getByLabel("Cerita kejadian", { exact: true }));
    await inside(page.getByRole("button", { name: "Lanjut", exact: true }));
    await page.screenshot({ path: `docs/desktop-form-${width}.png` });
    await page
      .getByLabel("Cerita kejadian", { exact: true })
      .fill("Kejadian fiktif untuk pengujian layout.");
    await page.getByRole("button", { name: "Lanjut", exact: true }).click();
    await inside(page.getByLabel("Nama pelapor", { exact: true }));
    await inside(page.getByRole("button", { name: "Lanjut", exact: true }));
    await page.goto("/user/riwayat");
    await noHorizontal();
    await inside(page.getByRole("button", { name: "Buka aduan", exact: true }));
    await page.locator(".demo-access summary").click();
    await page.getByRole("button", { name: "Isi kredensial demo" }).click();
    await page.getByRole("button", { name: "Buka aduan", exact: true }).click();
    await expect(page.getByText("Perlu dilengkapi", { exact: true })).toBeVisible();
    await noHorizontal();
    await inside(page.getByRole("button", { name: "Lengkapi aduan", exact: true }));
    await page.screenshot({ path: `docs/desktop-tracking-${width}.png` });
    await inside(page.getByRole("tab", { name: "Percakapan", exact: true }));
    await page.getByRole("tab", { name: "Percakapan", exact: true }).click();
    await expect(
      page.getByText("Aduan ini tidak menyertakan transkrip percakapan."),
    ).toBeVisible();
    await noHorizontal();
    if (width === 1440) {
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    }
  });
}
