import { useState } from "react";
import { Link } from "react-router-dom";
import type { Complaint } from "@/entities/complaint/model/types";
import { useWorkspace } from "@/app/providers/WorkspaceProvider";
import { PageHeading } from "@/features/administration/OperationsPages";
import s from "@/features/administration/Workspace.module.css";
export function CaseAnalysis({ c }: { c: Complaint }) {
  const [job, setJob] = useState("Belum dijalankan");
  const [fail, setFail] = useState(false);
  return (
    <div className={s.page}>
      <PageHeading
        title="Analisis kasus"
        description={`${c.reference} · Ekstraksi sederhana dari data lingkungan ini, selalu membutuhkan pemeriksaan manusia.`}
      />
      <div className={s.grid}>
        <section className={s.panel}>
          <h2>Narasi sumber</h2>
          <blockquote>{c.draft.story}</blockquote>
          <span className={s.source}>
            N-001 v1 · Keterangan pelapor, belum diverifikasi
          </span>
          <div className={s.controls}>
            <button
              className={s.primary}
              onClick={() =>
                setJob(
                  fail
                    ? "Gagal: penyedia tidak tersedia. Narasi tetap utuh."
                    : "Perlu review manusia",
                )
              }
            >
              {job.startsWith("Gagal") ? "Coba lagi" : "Susun analisis"}
            </button>
          </div>
          <details><summary>Alat simulasi</summary><label style={{ display: "flex", alignItems: "center" }}>
            <input
              type="checkbox"
              checked={fail}
              onChange={(e) => setFail(e.target.checked)}
            />
            Simulasikan penyedia gagal
          </label></details>
          <p role="status">{job}</p>
          {job === "Perlu review manusia" && (
            <>
              <h3>Informasi yang tersedia</h3>
              <dl>
                <dt>Perkiraan waktu</dt>
                <dd>{c.draft.time || "Belum diketahui"}</dd>
                <dt>Lokasi umum</dt>
                <dd>{c.draft.location || "Belum diketahui"}</dd>
                <dt>Peran pelapor</dt>
                <dd>{c.draft.role || "Belum disampaikan"}</dd>
              </dl>
              <p className={s.note}>
                Ringkasan menyalin field yang tersedia. Tidak ada inferensi identitas,
                diagnosis, skor kredibilitas, atau waktu kejadian.
              </p>
            </>
          )}
        </section>
        <aside className={s.panel}>
          <h2>Tujuh tanggung jawab</h2>
          <ol className={s.steps}>
            {[
              "Orchestrator — mengatur alur",
              "Safety — meninjau kebutuhan bantuan",
              "Completeness — informasi belum tersedia",
              "Case Analysis — menyusun konteks",
              "RCA — hipotesis agregat",
              "Findings — klaim tertaut sumber",
              "Verification — memeriksa dukungan",
            ].map((a) => (
              <li key={a}>
                <span>{a}</span>
              </li>
            ))}
          </ol>
          <p className={s.source}>
            Diagram tanggung jawab proposal. Agen AI tidak dijalankan pada frontend ini.
          </p>
        </aside>
      </div>
      <Link className={s.action} to={"/admin/aduan/" + c.reference}>
        Kembali ke aduan
      </Link>
    </div>
  );
}
export function FollowUpPage({ c }: { c: Complaint }) {
  const w = useWorkspace();
  const [owner, setOwner] = useState("Nadia");
  const [due, setDue] = useState("");
  const [note, setNote] = useState("");
  const rows = w.followUps.filter((f) => f.reference === c.reference);
  return (
    <div className={s.page}>
      <PageHeading
        title="Tindak lanjut"
        description={`${c.reference} · Catatan tindak lanjut internal. Tidak mengirim pesan atau rujukan ke pihak luar.`}
      />
      <div className={s.grid}>
        <form
          className={s.panel}
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            w.setFollowUps((fs) => [
              ...fs,
              {
                id: crypto.randomUUID(),
                reference: c.reference,
                owner,
                due,
                note: note.trim(),
                done: false,
              },
            ]);
            w.log("Tindak lanjut dicatat", c.reference);
            setNote("");
          }}
        >
          <h2>Rencanakan tindak lanjut</h2>
          <div className={s.follow}>
            <label>
              Penanggung jawab
              <select value={owner} onChange={(e) => setOwner(e.target.value)}>
                <option>Nadia</option>
                <option>Raka</option>
                <option>Unit rujukan fiktif</option>
              </select>
            </label>
            <label>
              Tenggat (opsional)
              <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
            </label>
          </div>
          <label>
            Tindakan dan tujuan
            <textarea required value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <button className={s.primary}>Tambahkan tindak lanjut</button>
        </form>
        <section className={s.panel}>
          <h2>Langkah yang tercatat</h2>
          {rows.length ? (
            rows.map((f) => (
              <div key={f.id} className={s.row}>
                <div>
                  <strong>{f.note}</strong>
                  <small>
                    {f.owner} · {f.due || "Tanpa tenggat"}
                  </small>
                  <small>{f.done ? "Selesai dicatat" : "Belum selesai"}</small>
                </div>
                <button
                  disabled={f.done}
                  onClick={() => {
                    w.setFollowUps((fs) =>
                      fs.map((x) => (x.id === f.id ? { ...x, done: true } : x)),
                    );
                    w.log("Tindak lanjut selesai", `${c.reference}: ${f.note}`);
                  }}
                >
                  {f.done ? "Selesai" : "Tandai selesai"}
                </button>
              </div>
            ))
          ) : (
            <p>Belum ada tindak lanjut. Tambahkan langkah pertama di formulir.</p>
          )}
        </section>
      </div>
      <Link className={s.action} to={"/admin/aduan/" + c.reference}>
        Kembali ke detail dan status
      </Link>
    </div>
  );
}
