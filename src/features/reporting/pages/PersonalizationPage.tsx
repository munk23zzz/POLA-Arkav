import { Bot, Flower2, HeartHandshake, Cat, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSessionState } from "@/app/providers/SessionProvider";
import { classes } from "@/shared/styles/classes";
import { Eyebrow } from "@/shared/ui/Eyebrow";

const personas = [
  {
    name: "Standar",
    Icon: HeartHandshake,
    note: "Ikon pendamping tanpa karakter.",
  },
  {
    name: "Ilustrasi",
    Icon: Flower2,
    note: "Gambar bunga bergaris sederhana.",
  },
  { name: "Robot", Icon: Bot, note: "Ikon robot." },
  { name: "Hewan", Icon: Cat, note: "Ikon kucing." },
];

export function PersonalizationPage() {
  const { persona, setPersona, reduceMotion, setReduceMotion } = useSessionState();
  const nav = useNavigate();
  return (
    <div className={classes("content-shell narrow")}>
      <Eyebrow>Cara bercerita</Eyebrow>
      <h1>Personalisasi</h1>
      <p className={classes("page-lead")}>
        Pilih tampilan yang terasa nyaman. Semua pilihan memakai asisten demo yang sama —
        bukan manusia, bukan tenaga profesional.
      </p>
      <div className={classes("persona-grid")}>
        {personas.map(({ name, Icon, note }) => (
          <button
            key={name}
            className={classes("persona-card")}
            aria-label={name}
            aria-pressed={persona === name}
            onClick={() => setPersona(name)}
          >
            <Icon aria-hidden="true" />
            <span>
              <strong>{name}</strong>
              <small>{persona === name ? "Dipilih · " + note : note}</small>
            </span>
          </button>
        ))}
      </div>
      <label className={classes("switch-row")}>
        <input
          type="checkbox"
          checked={reduceMotion}
          onChange={(e) => setReduceMotion(e.target.checked)}
        />
        Kurangi gerakan antarmuka
      </label>
      <p className={classes("article-note")}>
        Boleh melewati langkah ini. Cerita tetap milik Anda dan belum menjadi aduan
        sebelum Anda meninjau serta mengirimnya.
      </p>
      <div className={classes("actions")}>
        <button className={classes("primary")} onClick={() => nav("/user/chat")}>
          Lanjut bercerita <ArrowRight size={16} />
        </button>
        <button
          onClick={() => {
            setPersona("Standar");
            nav("/user/chat");
          }}
        >
          Lewati personalisasi
        </button>
      </div>
    </div>
  );
}
