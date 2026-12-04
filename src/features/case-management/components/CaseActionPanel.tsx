import { useSessionState } from "@/app/providers/SessionProvider";
import { staffAction } from "@/entities/complaint/model/transitions";
import { type Complaint, type StaffAction } from "@/entities/complaint/model/types";
import { classes } from "@/shared/styles/classes";
import { Modal } from "@/shared/ui/Modal";
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  LockKeyhole,
  Plus,
  X,
} from "lucide-react";
import { useState } from "react";
export function CaseActionPanel({
  c,
  update,
}: {
  c: Complaint;
  update: (c: Complaint) => void;
}) {
  const { role } = useSessionState();
  const [mode, setMode] = useState<"review" | "request" | "status">(
    c.status === "Perlu dilengkapi" ? "status" : "review",
  );
  const [note, setNote] = useState("");
  const [qs, setQs] = useState([""]);
  const [status, setStatus] = useState<Complaint["status"] | "">("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirm, setConfirm] = useState(false);
  function perform() {
    try {
      if(mode === "status" && !status) throw Error("Pilih status baru.");
      const a: StaffAction =
        mode === "review"
          ? { kind: "review", note }
          : mode === "request"
            ? { kind: "request", questions: qs, note }
            : { kind: "status", status: status as Complaint["status"], note };
      const next = staffAction(c, a);
      if (next.audit?.[0])
        next.audit[0].actor =
          role === "supervisor" ? "Supervisor" : "Nadia · Petugas";
      update(next);
      setSuccess(
        mode === "request"
          ? "Permintaan terkirim ke pelacakan."
          : mode === "review"
            ? "Review dicatat. Catatan internal hanya tampil di workspace petugas."
            : "Status dan pesan publik diperbarui.",
      );
      setError("");
      setStatus("");
      setNote("");
      setConfirm(false);
    } catch (e) {
      setError((e as Error).message);
      setConfirm(false);
    }
  }
  function submit() {
    setSuccess("");
    if (mode === "status" && status === "Ditutup") {
      if (!note.trim()) {
        setError("Tuliskan alasan penutupan untuk pelapor.");
        return;
      }
      setConfirm(true);
    } else perform();
  }
  return (
    <>
      <aside className={classes("staff-action-panel")} aria-label="Panel tindakan aduan">
        <div className={classes("staff-action-title")}>
          <ClipboardList size={20} />
          <h2>Langkah berikutnya</h2>
        </div>
        {c.status === "Ditutup" ? (
          <div className={classes("staff-closed")}>
            <CheckCircle2 size={30} />
            <h3>Aduan ditutup</h3>
            <p>
              Alasan penutupan tersedia pada timeline. Pembukaan kembali memerlukan SOP
              dan belum tersedia di lingkungan ini.
            </p>
          </div>
        ) : (
          <>
            <label className={classes("staff-label")}>
              Tindakan
              <select
                aria-label="Tindakan"
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value as typeof mode);
                  setError("");
                  setSuccess("");
                  setNote("");
                }}
              >
                <option value="review" disabled={c.status === "Perlu dilengkapi"}>
                  Catat review aduan
                </option>
                <option value="request" disabled={c.status === "Perlu dilengkapi"}>
                  Minta kelengkapan
                </option>
                <option value="status">Perbarui status</option>
              </select>
            </label>
            {mode === "request" && (
              <div className={classes("staff-questions")}>
                <p>
                  Tanyakan hanya informasi yang diperlukan. Pelapor dapat menjawab “belum
                  diketahui”.
                </p>
                {qs.map((q, i) => (
                  <div key={i}>
                    <label className={classes("staff-label")}>
                      Pertanyaan {i + 1}
                      <textarea
                        value={q}
                        maxLength={500}
                        onChange={(e) =>
                          setQs(qs.map((v, j) => (i === j ? e.target.value : v)))
                        }
                        placeholder="Informasi apa yang perlu diperjelas?"
                      />
                    </label>
                    {qs.length > 1 && (
                      <button
                        className={classes("quiet")}
                        aria-label={"Hapus pertanyaan " + (i + 1)}
                        onClick={() => setQs(qs.filter((_, j) => i !== j))}
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>
                ))}
                <button disabled={qs.length >= 3} onClick={() => setQs([...qs, ""])}>
                  <Plus size={15} />
                  Tambah pertanyaan
                </button>
              </div>
            )}
            {mode === "status" && (
              <label className={classes("staff-label")}>
                Status sekarang: {c.status} → Pilih status baru
                <select
                  aria-label="Status berikutnya"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as Complaint["status"])}
                >
                  <option value="">Pilih status baru</option>
                  {["Sedang diperiksa", "Dalam tindak lanjut", "Ditutup"].map((s) => (
                    <option
                      key={s}
                      disabled={c.status === s || (c.status === "Diterima" && s !== "Sedang diperiksa")}
                    >
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className={classes("staff-label")}>
              {mode === "status" ? "Alasan perubahan (terlihat oleh pelapor)" : "Catatan internal review"}
              <textarea
                value={note}
                maxLength={2000}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  mode === "status"
                    ? "Jelaskan perubahan dan langkah berikutnya."
                    : "Catat pertimbangan dan hal yang masih perlu diperiksa."
                }
              />
            </label>
            <p className={classes("staff-action-hint")}>
              <LockKeyhole size={14} />
              {mode === "status"
                ? "Pesan ini tampil pada pelacakan. Hindari detail sensitif."
                : "Catatan hanya untuk petugas. " +
                  (mode === "request"
                    ? "Pertanyaan akan tampil kepada pelapor."
                    : "Pelapor hanya melihat bahwa review dimulai.")}
            </p>
            {error && (
              <p role="alert" className={classes("error")}>
                {error}
              </p>
            )}
            {c.status === "Perlu dilengkapi" && (
              <p className={classes("staff-action-hint")}>
                Permintaan masih menunggu jawaban pelapor. Perubahan status akan
                mengakhiri permintaan yang aktif.
              </p>
            )}
            <button
              className={classes("primary full")}
              disabled={c.status === "Perlu dilengkapi" && mode !== "status"}
              onClick={submit}
            >
              {mode === "review"
                ? "Simpan review"
                : mode === "request"
                  ? "Kirim permintaan"
                  : "Simpan status"}
              <ArrowUpRight size={16} />
            </button>
          </>
        )}
        {success && (
          <p className={classes("staff-success")} role="status">
            <CheckCircle2 size={16} />
            {success}
          </p>
        )}
      </aside>
      {confirm && (
        <Modal title="Tutup aduan ini?" close={() => setConfirm(false)}>
          <p>
            Alasan berikut akan tampil kepada pelapor. Tindakan ini mengakhiri alur
            penanganan.
          </p>
          <blockquote>{note}</blockquote>
          <div className={classes("actions")}>
            <button onClick={() => setConfirm(false)}>Kembali periksa</button>
            <button className={classes("primary")} onClick={perform}>
              Konfirmasi penutupan
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
