import { useState } from "react";
import { useSessionState } from "@/app/providers/SessionProvider";
import { roleNames, type DemoRole } from "@/entities/complaint/model/workspace";
import styles from "@/features/administration/Workspace.module.css";
import { type Complaint } from "@/entities/complaint/model/types";
import { classes } from "@/shared/styles/classes";
import { ClipboardList, LockKeyhole, ShieldCheck } from "lucide-react";
import { NavLink } from "react-router-dom";

const staffName: Record<DemoRole, { name: string; initials: string }> = {
  petugas: { name: "Nadia Anindita", initials: "NA" },
  supervisor: { name: "Rina Kusuma", initials: "RK" },
  teknis: { name: "Bima Santoso", initials: "BS" },
};
export function StaffSidebar({
  reports,
  leave,
}: {
  reports: Complaint[];
  leave: () => void;
}) {
  const [open, setOpen] = useState(false);
  const { role } = useSessionState();
  return (
    <aside
      className={classes("staff-sidebar")}
      aria-label="Ruang kerja petugas"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          (e.currentTarget.querySelector("button") as HTMLButtonElement | null)?.focus();
        }
      }}
    >
      <div className={classes("staff-workspace-name")}>
        <ShieldCheck size={20} />
        <span>
          Ruang kerja<small>Unit pendampingan</small>
        </span>
      </div>
      <button
        className={classes("staff-navigation-toggle")}
        aria-expanded={open}
        aria-controls="staff-navigation"
        onClick={() => setOpen(!open)}
      >
        Menu ruang kerja
      </button>
      <nav
        id="staff-navigation"
        aria-label="Navigasi ruang kerja"
        className={classes(open ? "staff-navigation expanded" : "staff-navigation")}
        onClick={() => setOpen(false)}
      >
        {role !== "teknis" && (
          <NavLink to="/admin" end>
            <ClipboardList size={18} />
            Antrean aduan
            <span>{reports.filter((r) => r.status !== "Ditutup").length}</span>
          </NavLink>
        )}
        {(role === "teknis"
          ? [
              ["pengguna", "Pengguna"],
              ["pengaturan", "Pengaturan"],
              ["audit","Jejak administratif"],
            ]
          : [
              ...(role === "supervisor"
                ? [
                    ["penugasan", "Penugasan"],
                    ["eskalasi", "Perlu perhatian"],
                    ["intelijen", "Intelijen agregat"],
                    ["temuan", "Review temuan"],
                  ]
                : []),
              ["audit", "Jejak aktivitas"],
              ["sop", "Pedoman & SOP"],
            ]
        ).map(([path, label]) => (
          <NavLink key={path} to={"/admin/" + path}>
            <ClipboardList size={17} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className={classes("staff-person")}>
        <span>{staffName[role].initials}</span>
        <div>
          <strong>{staffName[role].name}</strong>
          <small>{roleNames[role]}</small>
        </div>
      </div>
      <button onClick={leave}>Akhiri sesi</button>
      <small className={classes("staff-build-note")}>Data sintetis · bukan layanan produksi</small>
    </aside>
  );
}
