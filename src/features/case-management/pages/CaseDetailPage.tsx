import {CaseAnalysis,FollowUpPage} from "./CaseAnalysisPage";
import {FindingsPage} from "@/features/intelligence/IntelligencePages";
import { useParams } from "react-router-dom";
import ui from "@/features/administration/Workspace.module.css";
import { type Complaint } from "@/entities/complaint/model/types";
import { Badge } from "@/entities/complaint/ui/ComplaintStatusBadge";
import { classes } from "@/shared/styles/classes";
import { AlertCircle, ArrowLeft, CheckCircle2, CircleDot, Clock3, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useSessionState } from "@/app/providers/SessionProvider";
import { AuditTimeline } from "../components/AuditTimeline";
import { CaseActionPanel } from "../components/CaseActionPanel";
import { CaseNarrative } from "../components/CaseNarrative";
import { EvidencePanel } from "../components/EvidencePanel";
import { SupplementPanel } from "../components/SupplementPanel";
export function CaseDetail({
  c,
  update,
}: {
  c: Complaint;
  update: (c: Complaint) => void;
}) {
  const { role } = useSessionState();
  const { section } = useParams();
  return (
    <div className={classes("staff-detail")}>
      <NavLink className={classes("staff-back")} to="/admin">
        <ArrowLeft size={16} />
        Kembali ke antrean
      </NavLink>
      <header className={classes("staff-case-heading")}>
        <div>
          <p>Detail aduan</p>
          <h1>{c.reference}</h1>
          <span className={classes("staff-case-excerpt")}>{c.draft.story.length > 140 ? c.draft.story.slice(0,137) + "…" : c.draft.story}</span>
          <span>Penanggung jawab: {c.assignee || "Belum ditugaskan"}</span>
        </div>
        <span className={classes("staff-status-line")}>
          {c.status === "Perlu dilengkapi" ? (
            <TriangleAlert size={15} />
          ) : c.status === "Ditutup" ? (
            <CheckCircle2 size={15} />
          ) : c.status === "Diterima" ? (
            <Clock3 size={15} />
          ) : (
            <CircleDot size={15} />
          )}
          <Badge status={c.status} />
        </span>
      </header>
      <nav className={ui.caseTabs} aria-label="Alur pemeriksaan">
        {[["", "Ringkasan"],["bukti","Bukti"],["analisis","Analisis"],["tindak-lanjut","Tindak lanjut"],["riwayat","Riwayat"]].map(([path,label]) => <NavLink key={label} end to={`/admin/aduan/${c.reference}${path ? '/'+path : ''}`}>{label}</NavLink>)}
      </nav>
      {section === 'analisis' ? <><CaseAnalysis c={c}/>{role === 'supervisor' && c.reference === 'POLA-DEMO-2026' && <NavLink to="/admin/temuan">Review temuan terkait</NavLink>}</> : section === 'temuan' && role === 'supervisor' && c.reference === 'POLA-DEMO-2026' ? <FindingsPage/> : section === 'tindak-lanjut' ? <FollowUpPage c={c}/> : <div className={classes("staff-detail-grid")}><div className={classes("staff-document")}>
      {section === 'bukti' ? <EvidencePanel c={c}/> : section === 'riwayat' ? <AuditTimeline c={c}/> : !section ? <><CaseNarrative c={c}/><SupplementPanel c={c}/></> : <p>Bagian tidak tersedia.</p>}
      </div><CaseActionPanel c={c} update={update}/></div>}
    </div>
  );
}
