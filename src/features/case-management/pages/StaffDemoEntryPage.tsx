import { useSessionState } from "@/app/providers/SessionProvider";
import { roleNames, type DemoRole } from "@/entities/complaint/model/workspace";
import { useNavigate } from "react-router-dom";
import { classes } from "@/shared/styles/classes";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
export function StaffDemoEntryPage({ enter }: { enter: () => void }) {
  const { role, setRole } = useSessionState();
  const nav = useNavigate();
  return (
    <div className={classes("staff-entry")}>
      <span className={classes("staff-entry-icon")}>
        <ShieldCheck size={32} />
      </span>
      <p>Workspace petugas · Demo</p>
      <h1>Masuk ke ruang kerja</h1>
      <p>
        Jelajahi antrean, periksa cerita, dan simulasikan tindak lanjut. Seluruh data
        fiktif dan hanya tersimpan selama sesi ini.
      </p>

      <label style={{ display: "grid", gap: 8, margin: "20px 0" }}>
        Pilih peran demo
        <select
          style={{ padding: 12, borderRadius: 8 }}
          value={role}
          onChange={(e) => setRole(e.target.value as DemoRole)}
        >
          {Object.entries(roleNames).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <button
        className={classes("primary")}
        onClick={() => {
          enter();
          if (role === "teknis") nav("/admin/pengguna");
        }}
      >
        Masuk sebagai {role === "petugas" ? "petugas" : roleNames[role].toLowerCase()}{" "}
        demo <ArrowUpRight size={17} />
      </button>
      <small>
        Ini simulasi peran, bukan autentikasi produksi. Refresh atau tab baru mereset data
        demo; perubahan tidak tersinkron antar-tab.
      </small>
    </div>
  );
}
