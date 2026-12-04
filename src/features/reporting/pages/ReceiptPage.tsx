import { type Complaint } from "@/entities/complaint/model/types";
import { classes } from "@/shared/styles/classes";
import { Eyebrow } from "@/shared/ui/Eyebrow";
import { ArrowRight, CheckCheck, Copy, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
export function Receipt({
  report,
  notify,
}: {
  report: Complaint;
  notify: (s: string) => void;
}) {
  const [show, setShow] = useState(false);
  const nav = useNavigate();
  async function copy() {
    try {
      await navigator.clipboard.writeText(report.reference);
      notify("Nomor referensi disalin.");
    } catch {
      notify("Belum dapat menyalin. Tampilkan kode dan salin secara manual.");
    }
  }
  return (
    <div className={classes("receipt content-shell")}>
      <span className={classes("success-icon")}>
        <CheckCheck size={32} />
      </span>
      <Eyebrow>Pengiriman demo berhasil</Eyebrow>
      <h1>Aduan Anda telah diterima.</h1>
      <p>
        Terima kasih sudah menyusun cerita Anda.
        <br />
        Simpan informasi berikut untuk membuka aduan kembali pada sesi demo ini.
      </p>
      <div className={classes("credential-card")}>
        <label>
          Nomor referensi<strong>{report.reference}</strong>
        </label>
        <hr />
        <label>
          Kode pemulihan
          <div className={classes("code-row")}>
            <code>{show ? report.code : "•••• •••• •••• ••••"}</code>
            <button
              className={classes("icon")}
              aria-label={show ? "Sembunyikan kode" : "Tampilkan kode"}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </label>
        <button className={classes("full")} onClick={copy}>
          <Copy size={16} />
          Salin nomor referensi
        </button>
      </div>
      <div className={classes("soft-note")}>
        <LockKeyhole size={18} />
        <span>
          Nomor referensi mengenali aduan, tetapi tidak membuka detail sendiri. Catat kode
          pemulihan secara terpisah di tempat yang hanya dapat Anda akses.
        </span>
      </div>
      <button
        className={classes("primary")}
        onClick={() => nav("/user/aduan/" + report.reference)}
      >
        Lihat status aduan <ArrowRight size={17} />
      </button>
      <p className={classes("demo-caption")}>
        Data fiktif. Belum diteruskan ke lembaga atau petugas nyata.
      </p>
    </div>
  );
}
