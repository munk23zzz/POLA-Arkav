import type { Complaint, Draft, StaffAction } from "./types";
import { validate } from "./validation";
export function createComplaint(
  d: Draft,
  consent: boolean,
  transcript: boolean,
): Complaint {
  if (Object.keys(validate(d)).length) throw Error("Data minimum belum lengkap.");
  if (!consent) throw Error("Persetujuan diperlukan.");
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const code = Array.from(bytes, (x) => x.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return {
    reference: "POLA-DEMO-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
    code,
    assignee: "Nadia", // Routage deterministik untuk sesi demo lokal.
    draft: structuredClone({ ...d, messages: transcript ? d.messages : [] }),
    status: "Diterima",
    events: [
      {
        title: "Aduan demo diterima",
        date: new Date().toLocaleString("id-ID"),
        detail: "Pendaftaran demo berhasil. Belum dikirim ke lembaga atau petugas nyata.",
      },
    ],
  };
}

export function complete(c: Complaint, time: string, location: string): Complaint {
  if (c.status !== "Perlu dilengkapi") throw Error("Permintaan ini sudah tidak aktif.");
  if (!time.trim() || !location.trim())
    throw Error("Lengkapi kedua jawaban, atau jelaskan jika belum diketahui.");
  return {
    ...c,
    status: "Diterima",
    supplements: [
      ...(c.supplements || []),
      {
        time: time.trim(),
        location: location.trim(),
        date: new Date().toLocaleString("id-ID"),
      },
    ],
    events: [
      {
        title: "Pelengkapan diterima",
        date: new Date().toLocaleString("id-ID"),
        detail: `Tambahan diterima; menunggu review demo. Waktu: ${time.trim()}. Lokasi layanan: ${location.trim()}.`,
      },
      ...c.events,
    ],
  };
}

export function staffAction(c: Complaint, action: StaffAction): Complaint {
  if (!action.note.trim()) throw Error("Tuliskan alasan atau catatan tindakan.");
  if (c.status === "Ditutup")
    throw Error("Aduan telah ditutup; tindakan lanjutan tidak tersedia pada demo.");
  const date = new Date().toLocaleString("id-ID");
  let status: Complaint["status"] = c.status;
  let title = "Review petugas dicatat";
  let request = c.request;
  let publicDetail = "Review oleh petugas demo telah dimulai.";
  if (action.kind === "review") {
    if (c.status === "Perlu dilengkapi")
      throw Error("Tunggu pelengkapan atau ubah status melalui tindakan yang sesuai.");
    status = "Sedang diperiksa";
  } else if (action.kind === "request") {
    const qs = action.questions.map((q) => q.trim()).filter(Boolean);
    if (qs.length > 3) throw Error("Maksimal tiga pertanyaan per permintaan.");
    if (!qs.length) throw Error("Tambahkan minimal satu pertanyaan yang spesifik.");
    if (c.request && !c.request.answered && !c.request.cancelled)
      throw Error("Masih ada permintaan yang menunggu jawaban.");
    status = "Perlu dilengkapi";
    title = "Informasi tambahan diperlukan";
    request = { id: crypto.randomUUID(), questions: qs, answered: false };
    publicDetail = qs.join(" • ");
  } else {
    if (!["Sedang diperiksa", "Dalam tindak lanjut", "Ditutup"].includes(action.status))
      throw Error("Pilih status tindak lanjut yang tersedia.");
    if (c.status === "Diterima" && action.status !== "Sedang diperiksa")
      throw Error("Mulai review sebelum menindaklanjuti atau menutup aduan.");
    status = action.status;
    title = `Status diperbarui: ${status}`;
    publicDetail = action.note.trim();
    if (request && !request.answered) request = { ...request, cancelled: true };
  }
  return {
    ...c,
    status,
    request,
    events: [{ title, date, detail: publicDetail }, ...c.events],
    audit: [
      { title, date, actor: "Nadia · Petugas demo", note: action.note.trim() },
      ...(c.audit || []),
    ],
  };
}

export function answerRequest(c: Complaint, answers: string[]): Complaint {
  if (
    !c.request ||
    c.request.answered ||
    c.request.cancelled ||
    c.status !== "Perlu dilengkapi"
  )
    throw Error("Permintaan ini sudah tidak aktif.");
  if (answers.length !== c.request.questions.length || answers.some((a) => !a.trim()))
    throw Error("Jawab setiap pertanyaan, atau tuliskan jika belum diketahui.");
  const date = new Date().toLocaleString("id-ID");
  return {
    ...c,
    status: "Diterima",
    request: { ...c.request, answered: true },
    responses: [
      ...(c.responses || []),
      {
        requestId: c.request.id,
        questions: [...c.request.questions],
        answers: answers.map((a) => a.trim()),
        date,
      },
    ],
    events: [
      {
        title: "Pelengkapan diterima",
        date,
        detail: "Jawaban tambahan diterima dan menunggu review petugas demo.",
      },
      ...c.events,
    ],
    audit: [
      {
        title: "Pelengkapan diterima",
        date,
        actor: "Pelapor demo",
        note: "Jawaban ditambahkan; laporan awal tetap utuh.",
      },
      ...(c.audit || []),
    ],
  };
}
