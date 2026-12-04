import { useSessionState } from "@/app/providers/SessionProvider";
import { Bot, Cat, Flower2, HeartHandshake } from "lucide-react";
import { questions } from "@/demo/conversation-script";
import { type Draft } from "@/entities/complaint/model/types";
import { Upload } from "@/features/reporting/components/EvidenceUpload";
import { classes } from "@/shared/styles/classes";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ImagePlus,
  MessageCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
export function Chat({
  draft,
  setDraft,
  end,
}: {
  draft: Draft;
  setDraft: (d: Draft) => void;
  end: () => void;
}) {
  const nav = useNavigate();
  const { persona } = useSessionState();
  const PersonaIcon =
    persona === "Robot"
      ? Bot
      : persona === "Hewan"
        ? Cat
        : persona === "Ilustrasi"
          ? Flower2
          : HeartHandshake;
  const [text, setText] = useState("");
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState(false);
  const [simulate, setSimulate] = useState(false);
  /* Waktu kirim disimpan per indeks pesan; hanya pesan sesi ini yang punya
     cap waktu, pesan yang diwarisi dari beranda tidak dikarang. */
  const [times, setTimes] = useState<Record<number, string>>({});
  const clock = () =>
    new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const [showLatest, setShowLatest] = useState(false);
  useEffect(() => {
    if (follow.current && scrollRef.current)
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [draft.messages, busy]);
  const [step, setStep] = useState(
    draft.messages.filter((m) => m.role === "user").length - 1,
  );
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  function send(value = text) {
    if (!value.trim() || busy) return;
    follow.current = true;
    const v = value.trim();
    setText("");
    setFail(false);
    const next = {
      ...draft,
      source: "chat" as const,
      messages: [...draft.messages, { role: "user" as const, text: v }],
    };
    if (!draft.story) next.story = v;
    else if (step >= 4) next.story = draft.story + "\n\n" + v;
    else if (step === 1) {
      if (["Korban", "Pendamping", "Keluarga", "Saksi"].includes(v)) next.role = v;
      else if (v !== "Lewati pertanyaan") next.story = draft.story + "\n\n" + v;
    } else if (step === 2) next.time = v;
    else if (step === 3) next.location = v;
    if (
      draft.story &&
      step === 0 &&
      !["Ya, aman", "Tidak yakin", "Lewati pertanyaan"].includes(v)
    )
      next.story = draft.story + "\n\n" + v;
    if (v === "Lewati pertanyaan") {
      if (step === 2) next.time = "Belum diketahui";
      if (step === 3) next.location = "Belum diketahui";
    }
    const sentAt = clock();
    setTimes((t) => ({ ...t, [next.messages.length - 1]: sentAt }));
    setDraft(next);
    setBusy(true);
    timer.current = setTimeout(() => {
      setBusy(false);
      if (simulate) {
        setFail(true);
        setSimulate(false);
        return;
      }
      const nextStep = step + 1;
      let reply =
        questions[nextStep] ||
        "Terima kasih. Anda dapat memeriksa cerita pada tinjauan. Identitas bersifat opsional dalam demo. Ringkasan ini dapat Anda perbaiki sebelum mengirim.";
      if ((step === 0 && v !== "Ya, aman") || /ancam|tidak aman|takut/i.test(v))
        reply =
          "Anda boleh berhenti kapan saja atau menggunakan Keluar Cepat. POLA demo bukan layanan darurat. " +
          (questions[nextStep] || "Anda dapat meninjau cerita jika ingin melanjutkan.");
      setTimes((t) => ({ ...t, [next.messages.length]: clock() }));
      setDraft({
        ...next,
        messages: [...next.messages, { role: "assistant", text: reply }],
      });
      setStep(nextStep);
    }, 450);
  }
  const chips =
    step <= 0
      ? ["Ya, aman", "Tidak yakin"]
      : step === 1
        ? ["Korban", "Pendamping", "Keluarga", "Saksi"]
        : step === 2
          ? ["Belum ingat", "Sekitar minggu lalu"]
          : step === 3
            ? ["Belum ingin menjelaskan"]
            : [];
  return (
    <div className={classes("content-shell chat-layout")}>
      <aside className={classes("chat-rail")}>
        <div className={classes("chat-sidebar-title")}>Percakapan</div>
        <div className={classes("current-chat")}>
          <MessageCircle size={17} />
          Cerita sementara
          <span />
        </div>
        <p className={classes("chat-sidebar-note")}>
          Percakapan ini belum menjadi aduan terdaftar.
        </p>
        <button
          className={classes("text-button")}
          onClick={() => nav("/user/personalisasi")}
        >
          Ubah teman visual
        </button>
        <div className={classes("chat-sidebar-spacer")} />
        <button className={classes("text-button")} onClick={() => nav("/user/bantuan")}>
          Tentang percakapan ini <ArrowUpRight size={15} />
        </button>
        <button className={classes("text-button end-session")} onClick={end}>
          Akhiri sesi
        </button>
        <details className={classes("demo-controls")}>
          <summary>Kontrol demo</summary>
          <label>
            <input
              type="checkbox"
              checked={simulate}
              onChange={(e) => setSimulate(e.target.checked)}
            />
            Simulasikan respons gagal
          </label>
        </details>
      </aside>
      <section className={classes("chat-panel")}>
        <h1 className={classes("sr-only")}>Percakapan dengan asisten POLA</h1>
        <div className={classes("chat-heading")}>
          <span className={classes("ai-avatar")}>
            <PersonaIcon size={21} />
          </span>
          <div>
            <strong>Asisten AI POLA · {persona}</strong>
            <small>Simulasi percakapan · Bukan petugas manusia</small>
          </div>
          <div className={classes("chat-header-controls")}>
            <span className={classes("pill")}>Sementara</span>
            <button
              disabled={!draft.story.trim() || busy}
              onClick={() => nav("/user/lapor/tinjau")}
              title={!draft.story.trim() ? "Ceritakan dulu sebelum meninjau" : undefined}
            >
              Tinjau aduan <ArrowRight size={16} />
            </button>
          </div>
        </div>
        <div className={classes("chat-notice")}>
          {busy
            ? "Menunggu respons simulasi…"
            : !draft.story.trim()
              ? "Tulis dan kirim satu pesan untuk membuka tinjauan aduan."
              : "Kirim pesan belum mendaftarkan aduan. Anda dapat meninjau sebelum mengirim."}
        </div>
        <div
          ref={scrollRef}
          onScroll={() => {
            const el = scrollRef.current;
            if (el) {
              follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 90;
              setShowLatest(!follow.current);
            }
          }}
          className={classes("messages")}
          role="log"
          aria-label="Percakapan sementara"
          aria-live="polite"
          aria-relevant="additions"
        >
          {draft.messages.length === 0 && (
            <div className={classes("message-row")}>
              <span className={classes("message-avatar")} aria-hidden="true">
                <PersonaIcon size={16} />
              </span>
              <div className={classes("message assistant")}>
                <div className={classes("message-meta")}>
                  <small>Asisten AI POLA · simulasi</small>
                </div>
                <p>
                  Anda dapat mulai dengan hal yang ingin Anda sampaikan. Saya membantu
                  merapikan informasi, dan Anda menentukan langkah berikutnya.
                </p>
              </div>
            </div>
          )}
          {draft.messages.map((m, i) => (
            <div key={i} className={classes("message-row " + m.role)}>
              {m.role === "assistant" && (
                <span className={classes("message-avatar")} aria-hidden="true">
                  <PersonaIcon size={16} />
                </span>
              )}
              <div className={classes("message " + m.role)}>
                <div className={classes("message-meta")}>
                  <small>{m.role === "user" ? "Anda" : "Asisten AI POLA"}</small>
                  {times[i] && (
                    <time className={classes("message-time")}>{times[i]}</time>
                  )}
                </div>
                <p>{m.text}</p>
              </div>
            </div>
          ))}
          {busy && (
            <div className={classes("processing")} role="status">
              Menyiapkan respons demo…
            </div>
          )}
          {fail && (
            <div className={classes("notice error")} role="alert">
              Respons belum tersedia. Cerita Anda tetap ada pada sesi ini.
              <button
                onClick={() => {
                  setFail(false);
                  const nextStep = step + 1;
                  setStep(nextStep);
                  setTimes((t) => ({ ...t, [draft.messages.length]: clock() }));
                  setDraft({
                    ...draft,
                    messages: [
                      ...draft.messages,
                      {
                        role: "assistant",
                        text:
                          questions[nextStep] ||
                          "Anda dapat melanjutkan ke tinjauan dan memperbaiki ringkasan.",
                      },
                    ],
                  });
                }}
              >
                Coba lagi
              </button>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className={classes("chat-input-area")}>
          {showLatest && (
            <button
              className={classes("quiet")}
              onClick={() => {
                if (scrollRef.current)
                  scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                follow.current = true;
                setShowLatest(false);
              }}
            >
              Pesan terbaru ↓
            </button>
          )}
          <div className={classes("suggestions")}>
            {!busy &&
              !fail &&
              step >= 0 &&
              [...chips, ...(step >= 0 && step < 4 ? ["Lewati pertanyaan"] : [])].map(
                (c) => (
                  <button key={c} onClick={() => send(c)}>
                    {c}
                  </button>
                ),
              )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <label className={classes("sr-only")} htmlFor="chat-message">
              Pesan Anda
            </label>
            <textarea
              id="chat-message"
              aria-describedby="chat-composer-hint"
              maxLength={4000}
              placeholder="Tulis pesan Anda…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <p id="chat-composer-hint" className={classes("composer-hint")} role="status">
              {busy ? "Tunggu balasan sebelum mengirim lagi." : !text.trim()
                ? "Tulis pesan dulu untuk mengirim."
                : <><span className={classes("keyboard-hint")}>Enter kirim · Shift + Enter baris baru</span><span className={classes("touch-hint")}>Ketuk Kirim pesan saat siap.</span></>}
            </p>
            <div className={classes("composer-actions")}>
              <button type="button" aria-expanded={attachmentsOpen} aria-controls="chat-attachments"
                onClick={() => setAttachmentsOpen(!attachmentsOpen)}>
                <ImagePlus size={17} /> Lampiran foto{draft.photos.length > 0 && ` (${draft.photos.length})`}
              </button>
              <button type="submit" className={classes("primary")} disabled={!text.trim() || busy}>
                Kirim pesan <ArrowUp size={17} />
              </button>
            </div>
            <div id="chat-attachments" className={classes("attachment-tray")} hidden={!attachmentsOpen}>
              <Upload draft={draft} setDraft={setDraft} />
            </div>
          </form>
          <p className={classes("composer-note")}>
            Simulasi percakapan. Periksa isi sebelum mengirim.
          </p>
          <div className={classes("mobile-chat-actions")}>
            <button onClick={() => nav("/user/lapor/formulir")}>
              Lanjut lewat formulir
            </button>
            <button onClick={end}>Akhiri sesi</button>
          </div>
        </div>
      </section>
    </div>
  );
}
