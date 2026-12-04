import { type Complaint } from "@/entities/complaint/model/types";
import { Badge } from "@/entities/complaint/ui/ComplaintStatusBadge";
import { classes } from "@/shared/styles/classes";
import { ArrowUpRight } from "lucide-react";
import { NavLink } from "react-router-dom";

export function CaseTable({ visible }: { visible: Complaint[] }) {
  return (
    <div className={classes("staff-table-wrap")}>
      <table>
        <thead>
          <tr>
            <th>Aduan</th>
            <th>Status</th>
            <th>Waktu masuk</th>
            <th>Penanggung jawab</th>
            <th>
              <span className={classes("sr-only")}>Aksi</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => (
            <tr key={r.reference}>
              <td>
                <strong>{r.reference}</strong>
                <p>{r.draft.story}</p>
              </td>
              <td>
                <Badge status={r.status} />
              </td>
              <td>
                {r.events.find(e => /^Aduan (demo )?diterima$/i.test(e.title))?.date ?? "Tidak tersedia"}
              </td>
              <td>
                {r.assignee || "Belum ditugaskan"}
              </td>
              <td>
                <NavLink
                  className={classes("staff-open")}
                  to={"/admin/aduan/" + r.reference}
                  aria-label={"Tinjau " + r.reference}
                >
                  Tinjau <ArrowUpRight size={15} />
                </NavLink>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
