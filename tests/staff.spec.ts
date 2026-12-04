import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function route(page: any, path: string) {
  await page.evaluate((url: string) => {
    history.pushState({}, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, path);
}
async function reporter(page: any) {
  await route(page, "/user/riwayat");
  await page.getByLabel("Nomor referensi", { exact: true }).fill("POLA-DEMO-2026-B");
  await page.getByLabel("Kode pemulihan", { exact: true }).fill("DEMO-B-2026");
  await page.getByRole("button", { name: "Buka aduan", exact: true }).click();
}
const ref = "POLA-DEMO-2026-B";
async function enter(page: any) {
  await page.goto("/admin");
  await page.getByRole("button", { name: "Masuk sebagai petugas demo" }).click();
}
test("petugas ke pelapor: review, permintaan spesifik, jawaban, tindak lanjut dan tutup", async ({
  page,
}) => {
  await enter(page);
  await page.getByRole("link", { name: "Tinjau " + ref, exact: true }).click();
  await page
    .getByLabel("Catatan internal review", { exact: true })
    .fill(
      "Catatan internal RAHASIA-DEMO: periksa narasi tanpa menyimpulkan pihak bersalah.",
    );
  await page.getByRole("button", { name: "Simpan review", exact: true }).click();
  await expect(page.locator(".staff-case-heading")).toContainText("Sedang diperiksa");
  await page.getByLabel("Tindakan", { exact: true }).selectOption("request");
  await page
    .getByLabel("Pertanyaan 1", { exact: true })
    .fill("Kapan ejekan di grup terakhir terjadi?");
  await page
    .getByLabel("Catatan internal review", { exact: true })
    .fill("Butuh perkiraan waktu; boleh belum diketahui.");
  await page.getByRole("button", { name: "Kirim permintaan", exact: true }).click();
  await expect(page.locator(".staff-case-heading")).toContainText("Perlu dilengkapi");
  await reporter(page);
  await expect(
    page.getByText("Kapan ejekan di grup terakhir terjadi?", { exact: true }).first(),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText("RAHASIA-DEMO");
  await page.getByRole("button", { name: "Lengkapi aduan", exact: true }).click();
  await page
    .getByLabel("Kapan ejekan di grup terakhir terjadi?", { exact: true })
    .fill("Belum ingat waktu tepatnya, sekitar minggu lalu.");
  await page.getByRole("button", { name: "Tinjau tambahan" }).click();
  await page.getByRole("button", { name: "Kirim kelengkapan" }).click();
  await expect(
    page.getByRole("heading", { name: "Pelengkapan diterima", exact: true }),
  ).toBeVisible();
  await route(page, "/admin/aduan/" + ref);
  await expect(page.getByRole("link", { name: "Ringkasan", exact: true })).toBeVisible();
  await expect(
    page.getByText("Belum ingat waktu tepatnya, sekitar minggu lalu.", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Catatan internal review", { exact: true })
    .fill("Tambahan diterima, waktu tetap perkiraan.");
  await page.getByRole("button", { name: "Simpan review", exact: true }).click();
  await page.getByLabel("Tindakan", { exact: true }).selectOption("status");
  await page.getByLabel("Status berikutnya").selectOption("Dalam tindak lanjut");
  await page
    .getByLabel("Alasan perubahan (terlihat oleh pelapor)")
    .fill("Pendampingan sedang dikoordinasikan dalam simulasi.");
  await page.getByRole("button", { name: "Simpan status" }).click();
  await expect(page.locator(".staff-case-heading")).toContainText("Dalam tindak lanjut");
  await page.getByLabel("Status berikutnya").selectOption("Ditutup");
  await page
    .getByLabel("Alasan perubahan (terlihat oleh pelapor)")
    .fill("Simulasi penanganan selesai setelah review.");
  await page.getByRole("button", { name: "Simpan status" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Konfirmasi penutupan" }).click();
  await expect(page.locator(".staff-case-heading")).toContainText("Ditutup");
  await reporter(page);
  await expect(
    page.getByText("Simulasi penanganan selesai setelah review.", { exact: true }),
  ).toBeVisible();
});
test("antrean: cari, filter kosong, validasi, logout dan aksesibilitas", async ({
  page,
}) => {
  await enter(page);
  await page.getByLabel("Cari aduan").fill("tidak-ada");
  await expect(page.getByText("Tidak ada aduan yang cocok")).toBeVisible();
  await page.getByRole("button", { name: "Hapus filter" }).click();
  await page.getByLabel("Filter status").selectOption("Diterima");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await page.getByRole("link", { name: "Tinjau " + ref, exact: true }).click();
  await page.getByRole("button", { name: "Simpan review", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Tuliskan alasan");
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
  await page.getByRole("button", { name: "Akhiri sesi" }).click();
  await expect(
    page.getByRole("button", { name: "Masuk sebagai petugas demo" }),
  ).toBeVisible();
});
test("layout dashboard dan detail responsif", async ({ page }) => {
  await enter(page);
  for (const [width, height] of [
    [1280, 720],
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    if (width < 1024)
      await page.getByRole("button", { name: "Menu ruang kerja" }).click();
    await page.getByRole("link", { name: "Antrean aduan", exact: false }).click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
    if (width === 1440)
      await page.screenshot({ path: "docs/admin-dashboard.png", fullPage: true });
    await page.getByRole("link", { name: "Tinjau " + ref, exact: true }).click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Simpan review", exact: true })
      .scrollIntoViewIfNeeded();
    await expect(
      page.getByRole("button", { name: "Simpan review", exact: true }),
    ).toBeInViewport();
    if (width === 1440)
      await page.screenshot({ path: "docs/admin-detail.png", fullPage: true });
  }
});

test("URL dan shell admin terpisah dari portal user", async ({ page }) => {
  await page.goto("/user");
  await expect(page).toHaveTitle("POLA — Portal Pelapor");
  await expect(page.locator(".admin-header")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Petugas demo" })).toHaveCount(0);
  await page.goto("/admin");
  await expect(page).toHaveTitle("Antrean aduan · POLA Admin");
  await expect(page.locator(".admin-header")).toBeVisible();
  await expect(page.locator(".header")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Keluar Cepat", exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Cara melapor" })).toHaveCount(0);
  await page.goto("/petugas");
  await expect(page).toHaveURL(/\/admin$/);
});
