import { fresh } from "@/entities/complaint/model/draft";
import type { Complaint } from "@/entities/complaint/model/types";
export const DEMO_REFERENCE = "POLA-DEMO-2026";

export const DEMO_CODE = "CERITA-DEMO-2026";

export function fixture(): Complaint {
  return {
    reference: DEMO_REFERENCE,
    assignee: "Nadia",
    code: DEMO_CODE,
    draft: {
      ...fresh(),
      story:
        "SYN-001: Dina (nama fiktif) menyampaikan bahwa mantan suaminya datang ke rumah pada waktu yang tidak diingat dan mengirim pesan ancaman. Identitas pengirim belum diverifikasi.",
      name: "Dina (fiktif)",
      role: "Korban",
      time: "Belum ingat",
      location: "Belum disampaikan",
    },
    status: "Perlu dilengkapi",
    events: [
      {
        title: "Informasi tambahan diperlukan",
        date: "1 Desember 2026",
        detail: "Mohon lengkapi perkiraan waktu kejadian dan lokasi layanan.",
      },
      {
        title: "Aduan diterima",
        date: "1 Desember 2026",
        detail: "Aduan demo diterima untuk ditinjau.",
      },
    ],
  };
}

export function staffFixtures(): Complaint[] {
  return [
    {
      ...fixture(),
      reference: "POLA-DEMO-2026-B",
      code: "DEMO-B-2026",
      status: "Diterima",
      draft: {
        ...fresh(),
        story:
          "SYN-002 — Saksi fiktif menceritakan ejekan berulang di grup kelas. Waktu dan pihak yang terlibat belum lengkap.",
        role: "Saksi",
        time: "Belum diketahui",
      },
      events: [
        {
          title: "Aduan demo diterima",
          date: "3 Desember 2026",
          detail: "Menunggu review petugas demo.",
        },
      ],
    },
    {
      ...fixture(),
      reference: "POLA-DEMO-2026-C",
      code: "DEMO-C-2026",
      status: "Dalam tindak lanjut",
      draft: {
        ...fresh(),
        story:
          "SYN-003 — Pelapor fiktif menyampaikan komentar merendahkan di lingkungan kerja. Permintaan pendampingan sedang disimulasikan.",
        time: "Awal Desember 2026",
        role: "Korban",
      },
      events: [
        {
          title: "Tindak lanjut demo dicatat",
          date: "3 Desember 2026",
          detail: "Simulasi koordinasi internal, tanpa menghubungi pihak luar.",
        },
      ],
    },
  ];
}

export function extendedFixtures(): Complaint[] {
  const stories = [
    "Perundungan berulang di ruang belajar.",
    "Pesan digital yang membuat pelapor tidak nyaman.",
    "Komentar merendahkan di tempat kerja.",
    "Permintaan pendampingan setelah pertengkaran.",
    "Ejekan berulang di grup kelas.",
    "Informasi kejadian masih sangat terbatas.",
    "Keterangan waktu dari dua sumber berbeda.",
    "Laporan verbal telah ditinjau dan ditutup.",
    "Permintaan pendampingan yang belum ditugaskan.",
  ];
  return stories.map((story, i) => ({
    ...fixture(),
    reference: `POLA-SYN-${String(i + 4).padStart(3, "0")}`,
    code: `SYNTHETIC-${i + 4}`,
    tenantId: i === 6 ? "other-demo-tenant" : "demo",
    assignee: i === 8 ? "Belum ditugaskan" : i % 3 === 0 ? "Raka" : "Nadia",
    status: i === 7 ? "Ditutup" : i < 5 ? "Sedang diperiksa" : "Dalam tindak lanjut",
    draft: { ...fresh(), story: `SYN-${i + 4} — Contoh fiktif. ${story}`, role: "Saksi" },
    events: [
      {
        title: "Data sintetis tersedia",
        date: "3 Desember 2026",
        detail: "Fixture demonstrasi, bukan aduan nyata.",
      },
    ],
  }));
}
