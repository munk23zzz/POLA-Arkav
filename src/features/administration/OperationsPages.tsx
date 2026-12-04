import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ClipboardCheck,
  ShieldCheck,
  Users,
  BookOpen,
  LockKeyhole,
} from "lucide-react";
import { useDemoStore } from "@/app/providers/DemoStoreProvider";
import { useSessionState } from "@/app/providers/SessionProvider";
import { useWorkspace } from "@/app/providers/WorkspaceProvider";
import { assignCase, visibleCases } from "@/entities/complaint/model/workspace";
import s from "./Workspace.module.css";
export function PageHeading({
  title,
  description,
}: {
  title: string;
  description: string;
  tag?: string;
}) {
  return (
    <header className={s.heading}>
      <div>
        <h1>{title}</h1>
        <p className={s.intro}>{description}</p>
      </div>
    </header>
  );
}
export function Forbidden() {
  return (
    <div className={s.page}>
      <div className={s.empty}>
        <LockKeyhole size={36} />
        <h1>Akses dibatasi untuk peran ini</h1>
        <p>Peran Anda tidak memiliki akses ke halaman ini.</p>
        <Link className={s.action} to="/admin">
          Kembali ke ruang kerja
        </Link>
      </div>
    </div>
  );
}
export function AssignmentPage() {
  const { reports: allReports, setReports } = useDemoStore();
  const reports = visibleCases("supervisor", allReports);
  const { role } = useSessionState();
  const [selected, setSelected] = useState(reports[0]?.reference ?? "");
  const [owner, setOwner] = useState("Nadia");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  if (role !== "supervisor") return <Forbidden />;
  return (
    <div className={s.page}>
      <PageHeading
        title="Penugasan"
        description="Atur penanggung jawab setiap aduan. Perubahan penugasan tercatat dan memengaruhi antrean petugas dalam sesi ini."
      />
      <div className={s.grid}>
        <section className={s.panel}>
          <h2>Penugasan aduan</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              try {
                const current = reports.find((c) => c.reference === selected);
                if (!current) throw Error("Aduan tidak tersedia.");
                const next = assignCase(current, role, owner, reason);
                setReports((rs) => rs.map((c) => (c.reference === selected ? next : c)));
                setMessage("Penugasan tersimpan. Antrean petugas telah diperbarui.");
                setReason("");
              } catch (err) {
                setMessage((err as Error).message);
              }
            }}
          >
            <label>
              Aduan
              <select
                aria-label="Aduan"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                {reports.map((c) => (
                  <option key={c.reference}>{c.reference}</option>
                ))}
              </select>
            </label>
            <label>
              Penanggung jawab
              <select
                aria-label="Penanggung jawab"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              >
                {["Nadia", "Raka", "Belum ditugaskan"].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Alasan penugasan
              <textarea
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Jelaskan kebutuhan penanganan dan pertimbangan penugasan."
              />
            </label>
            <p className={s.note}>
              Petugas Nadia hanya melihat kasus yang ditugaskan kepadanya. Ini simulasi
              akses frontend, bukan otorisasi backend.
            </p>
            <button className={s.primary}>Simpan penugasan</button>
            {message && (
              <p role="status" className={s.success}>
                {message}
              </p>
            )}
          </form>
        </section>
        <aside className={s.panel}>
          <h2>
            <Users size={20} /> Kapasitas tim
          </h2>
          {["Nadia", "Raka", "Belum ditugaskan"].map((n) => (
            <div className={s.row} key={n}>
              <span>
                {n}
                <small>
                  {n === "Belum ditugaskan"
                    ? "Memerlukan penanggung jawab"
                    : "Unit pendampingan"}
                </small>
              </span>
              <strong>
                {
                  reports.filter(
                    (c) => (c.assignee || "Belum ditugaskan") === n && c.status !== "Ditutup",
                  ).length
                }{" "}
                aktif
              </strong>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
export function AuditPage() {
  const { reports } = useDemoStore();
  const { role } = useSessionState();
  const { audit } = useWorkspace();
  const [query, setQuery] = useState("");
  const rows = [
    ...visibleCases(role, reports).filter(c => role !== "petugas" || c.assignee === "Nadia").flatMap((c) =>
      (c.audit ?? []).map((a) => ({ ...a, reference: c.reference })),
    ),
    ... (role === "teknis" ? audit.filter(a => ["Status akun diubah","Konfigurasi disimpan"].includes(a.title)).map(a => ({title:a.title,date:a.date,reference:"Administrasi",actor:"Admin teknis",note:""})) : []),
    ...(role === "supervisor"
      ? audit.map((a) => ({ ...a, reference: "Workspace", actor: "Supervisor" }))
      : []),
  ].filter((a) =>
    `${a.title} ${a.note} ${a.reference}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className={s.page}>
      <PageHeading
        title={role === "teknis" ? "Jejak administratif" : "Jejak aktivitas"}
        description="Tinjau siapa melakukan apa dan alasan di baliknya. Catatan internal ini tidak tampil di portal pelapor."
      />
      <label>
        Cari aktivitas
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Referensi, tindakan, atau alasan"
        />
      </label>
      {rows.length ? (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Waktu / aktor</th>
                <th>Objek</th>
                <th>Tindakan dan alasan</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a, i) => (
                <tr key={i}>
                  <td>
                    {a.date}
                    <br />
                    {a.actor}
                  </td>
                  <td>{a.reference}</td>
                  <td>
                    <strong>{a.title}</strong>
                    <br />
                    {a.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={s.empty}>
          <ClipboardCheck size={30} />
          <h2>Belum ada aktivitas yang cocok</h2>
          <p>Simpan review atau ubah penugasan untuk melihat jejak tindakan di sini.</p>
        </div>
      )}
    </div>
  );
}
export function EscalationPage() {
  const { reports } = useDemoStore();
  const { role } = useSessionState();
  if (role !== "supervisor") return <Forbidden />;
  const rows = visibleCases(role, reports).filter(
    (c) => c.status === "Perlu dilengkapi" || c.assignee === "Belum ditugaskan",
  );
  return (
    <div className={s.page}>
      <PageHeading
        title="Perlu perhatian"
        description="Daftar kebutuhan operasional untuk ditinjau supervisor. Bukan klasifikasi risiko otomatis atau layanan darurat."
      />
      <div className={s.panel}>
        {rows.length ? (
          rows.map((c) => (
            <div className={s.row} key={c.reference}>
              <div>
                <strong>{c.reference}</strong>
                <small>
                  {c.assignee === "Belum ditugaskan"
                    ? "Belum memiliki penanggung jawab"
                    : "Menunggu kelengkapan; tinjau kebutuhan pendampingan"}
                </small>
              </div>
              <Link className={s.action} to={"/admin/aduan/" + c.reference}>
                Tinjau aduan <ArrowUpRight size={16} />
              </Link>
            </div>
          ))
        ) : (
          <p>Tidak ada kebutuhan review pada filter ini.</p>
        )}
      </div>
    </div>
  );
}
export function SopPage() {
  const [query, setQuery] = useState("");
  const docs = [
    [
      "Penerimaan cerita",
      "Dengarkan tanpa menghakimi. Pisahkan hal yang diketahui dan belum diketahui.",
    ],
    [
      "Pemeriksaan bukti",
      "Periksa sumber dan versi. Keberadaan berkas tidak membuktikan kebenaran isinya.",
    ],
    [
      "Permintaan kelengkapan",
      "Ajukan satu sampai tiga pertanyaan spesifik. Izinkan jawaban belum tahu.",
    ],
    [
      "Penutupan aduan",
      "Petugas menyampaikan alasan publik dan mengonfirmasi penutupan.",
    ],
  ];
  return (
    <div className={s.page}>
      <PageHeading
        title="Pedoman &amp; SOP"
        description="Katalog prosedur layanan. Bagian bertanda draft masih menunggu validasi pengelola."
      />
      <label>
        Cari pedoman
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Penerimaan, bukti, atau kelengkapan"
        />
      </label>
      {docs
        .filter((d) => d.join(" ").toLowerCase().includes(query.toLowerCase()))
        .map(([title, text]) => (
          <details className={s.panel} key={title}>
            <summary>
              <BookOpen size={17} />
              <span className={s.sopText}>
                <strong>{title}</strong>
                <small>{text}</small>
              </span>
              <span className={s.badge}>Draft v1</span>
            </summary>
            <small>
              Sumber: rancangan berdasarkan alur proposal V4. Memerlukan
              validasi pengelola.
            </small>
          </details>
        ))}
    </div>
  );
}
export function AccountsPage() {
  const { role } = useSessionState();
  const { accounts, setAccounts, log } = useWorkspace();
  if (role !== "teknis") return <Forbidden />;
  return (
    <div className={s.page}>
      <PageHeading
        title="Pengguna"
        description="Akun pada lingkungan ini. Menonaktifkan akun di sini tidak mengakhiri sesi yang sedang aktif."
      />
      <section className={s.panel}>
        {accounts.map((a) => (
          <div className={s.row} key={a.name}>
            <div className={s.avatar}>{a.name[0]}</div>
            <div style={{ flex: 1 }}>
              <strong>{a.name}</strong>
              <small>
                {a.active ? a.role : `${a.role} · ditangguhkan`}
              </small>
            </div>
            <button
              onClick={() => {
                setAccounts((xs) =>
                  xs.map((x) => (x.name === a.name ? { ...x, active: !x.active } : x)),
                );
                log("Status akun diubah", a.name);
              }}
            >
              {a.active ? "Nonaktifkan" : "Aktifkan"}
            </button>
          </div>
        ))}
      </section>
      <p className={s.note}>
        Admin teknis tidak mendapat akses cerita, bukti, maupun identitas pelapor. Pemilih
        peran adalah alat presentasi, bukan login produksi.
      </p>
    </div>
  );
}
export function SettingsPage() {
  const { role } = useSessionState();
  const w = useWorkspace();
  const [hours, setHours] = useState(w.hours);
  const [p2, setP2] = useState(w.p2);
  const [saved, setSaved] = useState(false);
  if (role !== "teknis") return <Forbidden />;
  return (
    <div className={s.page}>
      <PageHeading
        title="Pengaturan"
        description="Konfigurasi ruang kerja. Perubahan berlaku selama sesi ini dan belum tersimpan permanen."
      />
      <form
        className={s.panel}
        onSubmit={(e) => {
          e.preventDefault();
          w.setHours(hours);
          w.setP2(p2);
          w.log("Konfigurasi disimpan", "Jam simulasi dan flag P2 diperbarui");
          setSaved(true);
        }}
      >
        <h2>Unit pendampingan</h2>
        <label>
          Jam operasional
          <input
            required
            value={hours}
            onChange={(e) => {
              setHours(e.target.value);
              setSaved(false);
            }}
          />
        </label>
        <label style={{ display: "flex", alignItems: "center" }}>
          <input
            type="checkbox"
            checked={p2}
            onChange={(e) => {
              setP2(e.target.checked);
              setSaved(false);
            }}
          />
          Aktifkan modul intelijen dan temuan (P2)
        </label>
        <p className={s.note}>
          Tidak ada penyimpanan permanen atau koneksi AI. Retensi produksi dan kebijakan
          pengelola belum ditetapkan.
        </p>
        <button className={s.primary}>Simpan konfigurasi</button>
        {saved && (
          <p role="status" className={s.success}>
            Konfigurasi tersimpan untuk sesi ini.
          </p>
        )}
      </form>
      <section className={s.panel}>
        <h2>Lingkungan</h2>
        <div className={s.envList}>
          <div>
            <span>Mode data</span>
            <span>Sintetis</span>
          </div>
          <div>
            <span>Backend</span>
            <span>Tidak terhubung</span>
          </div>
          <div>
            <span>Retensi</span>
            <span>Belum ditetapkan</span>
          </div>
          <div>
            <span>Versi</span>
            <span>POLA Frontend V4</span>
          </div>
        </div>
      </section>
    </div>
  );
}
