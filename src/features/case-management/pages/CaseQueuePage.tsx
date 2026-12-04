import { useSessionState } from "@/app/providers/SessionProvider";
import { visibleCases } from "@/entities/complaint/model/workspace";
import {
  AssignmentPage,
  AuditPage,
  EscalationPage,
  SopPage,
  AccountsPage,
  SettingsPage,
  Forbidden,
} from "@/features/administration/OperationsPages";
import {
  IntelligencePage,
  FindingsPage,
} from "@/features/intelligence/IntelligencePages";
import { CaseAnalysis, FollowUpPage } from "./CaseAnalysisPage";
import { useLocation } from "react-router-dom";
import ui from "@/features/administration/Workspace.module.css";
import { type Complaint } from "@/entities/complaint/model/types";
import { classes } from "@/shared/styles/classes";
import { Clock, Inbox, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CaseTable } from "../components/CaseTable";
import { QueueFilters } from "../components/QueueFilters";
import { QueueSummary } from "../components/QueueSummary";
import { StaffSidebar } from "../components/StaffSidebar";
import { CaseDetail } from "./CaseDetailPage";
import { StaffDemoEntryPage } from "./StaffDemoEntryPage";
type Props = {
  reports: Complaint[];
  update: (c: Complaint) => void;
  enabled: boolean;
  enter: () => void;
  leave: () => void;
};
const statuses: Complaint["status"][] = [
  "Diterima",
  "Sedang diperiksa",
  "Perlu dilengkapi",
  "Dalam tindak lanjut",
  "Ditutup",
];
export function Staff(props: Props) {
  const nav = useNavigate();
  const { role } = useSessionState();
  const location = useLocation();
  const scoped = visibleCases(role, props.reports).filter(c => role !== "petugas" || c.assignee === "Nadia");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("reference");
  const { reference } = useParams();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Semua");
  const c = scoped.find((r) => r.reference === reference);
  if (!props.enabled) return <StaffDemoEntryPage enter={props.enter} />;
  const visible = scoped.filter(
    (r) =>
      (filter === "Semua" || r.status === filter) &&
      `${r.reference} ${r.draft.story}`.toLowerCase().includes(query.toLowerCase()),
  );
  const extension = location.pathname.split("/")[2];
  const suffix = location.pathname.split("/")[4];
  const panels: Record<string, React.ReactNode> = {
    penugasan: <AssignmentPage />,
    audit: <AuditPage />,
    eskalasi: <EscalationPage />,
    sop: <SopPage />,
    pengguna: <AccountsPage />,
    pengaturan: <SettingsPage />,
    intelijen: <IntelligencePage />,
    temuan: <FindingsPage />,
  };
  const ordered = [...visible].sort((a, b) =>
    sort === "status"
      ? a.status.localeCompare(b.status)
      : a.reference.localeCompare(b.reference),
  );
  const safePage = Math.min(page, Math.max(1, Math.ceil(ordered.length / 6)));
  return (
    <div className={classes("staff-shell")}>
      <StaffSidebar reports={scoped} leave={props.leave} />
      <div className={classes("staff-main")}>
        <div className={classes("staff-topbar")}>
          <span>
            Ruang kerja /{" "}
            {reference
              ? "Detail aduan"
              : ({
                  penugasan: "Penugasan",
                  audit: "Jejak aktivitas",
                  eskalasi: "Perlu perhatian",
                  sop: "Pedoman & SOP",
                  pengguna: "Pengguna",
                  pengaturan: "Pengaturan",
                  intelijen: "Intelijen agregat",
                  temuan: "Review temuan",
                }[extension ?? ""] ?? "Antrean aduan")}
          </span>
        </div>
        {role === "teknis" && extension && !["pengguna","pengaturan","audit","masuk"].includes(extension) ? <Forbidden /> : panels[extension] ??
          (role === "teknis" ? (
            reference ? (
              <Forbidden />
            ) : (
              <AccountsPage />
            )
          ) : reference ? (
            c ? (
              <CaseDetail key={c.reference} c={c} update={props.update} />
            ) : (
              <div className={classes("staff-empty")}>
                <h1>Aduan tidak tersedia</h1>
                <p>Data sementara hilang saat halaman dimuat ulang.</p>
                <button onClick={() => nav("/admin")}>Kembali ke antrean</button>
              </div>
            )
          ) : (
            <>
              <header className={classes("staff-title")}>
                <div>
                  <h1>Antrean aduan</h1>
                  <span>
                    {scoped.length} aduan dalam {role === "petugas" ? "penugasan Anda" : "unit Anda"}.
                  </span>
                </div>
              </header>
              <QueueSummary reports={scoped} filter={filter} setFilter={setFilter} />
              <section className={classes("staff-queue")}>
                <div className={classes("staff-queue-heading")}>
                  <div>
                    <h2>Daftar aduan</h2>
                    <p>Cari berdasarkan referensi atau isi ringkasan.</p>
                  </div>
                  <span role="status" aria-live="polite" aria-atomic="true">
                    {visible.length} hasil ·{" "}
                    {visible.filter((r) => r.status !== "Ditutup").length} aktif ·{" "}
                    {visible.filter((r) => r.status === "Ditutup").length} ditutup
                  </span>
                </div>
                <QueueFilters
                  query={query}
                  setQuery={setQuery}
                  filter={filter}
                  setFilter={setFilter}
                />
                {visible.length ? (
                  <>
                    <CaseTable
                      visible={ordered.slice((safePage - 1) * 6, safePage * 6)}
                    />
                    <div className={ui.controls} style={{ padding: "0 24px" }}>
                      <button
                        disabled={safePage <= 1}
                        onClick={() => setPage(safePage - 1)}
                      >
                        Sebelumnya
                      </button>
                      <span>
                        Halaman {safePage} / {Math.max(1, Math.ceil(ordered.length / 6))}
                      </span>
                      <button
                        disabled={safePage * 6 >= ordered.length}
                        onClick={() => setPage(safePage + 1)}
                      >
                        Berikutnya
                      </button>
                      <label>
                        Urutkan{" "}
                        <select value={sort} onChange={(e) => setSort(e.target.value)}>
                          <option value="reference">Referensi</option>
                          <option value="status">Status</option>
                        </select>
                      </label>
                    </div>
                  </>
                ) : (
                  <div className={classes("staff-empty")}>
                    <Inbox size={30} />
                    <h3>Tidak ada aduan yang cocok</h3>
                    <p>Coba kata kunci atau status lain.</p>
                    <button
                      onClick={() => {
                        setFilter("Semua");
                        setQuery("");
                      }}
                    >
                      Hapus filter
                    </button>
                  </div>
                )}
              </section>
              <div className={classes("staff-endnote")}>
                <ShieldCheck size={17} />
                <span>
                  AI membantu menyusun informasi. Penilaian dan tindak lanjut tetap
                  memerlukan review petugas.
                </span>
              </div>
            </>
          ))}
      </div>
    </div>
  );
}
