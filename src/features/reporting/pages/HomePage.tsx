import { useState } from "react";
import { NavLink } from "react-router-dom";
import { FileText, MessageSquare, Search } from "lucide-react";
import styles from "./HomePage.module.css";
import { classes } from "@/shared/styles/classes";
export function Home({ start }: { start: (text: string) => void }) {
  const [story, setStory] = useState("");
  return (
    <div className={styles.portal}>
      <header>
        <h1>Sampaikan pengaduan</h1>
        <p>
          Ceritakan apa yang Anda ketahui, lalu periksa apa yang ingin Anda sertakan
          sebelum mengirim aduan.
        </p>
      </header>
      <div className={styles.columns}>
        <section className={styles.intake}>
          <h2>
            <MessageSquare aria-hidden="true" />
            Mulai dengan cerita
          </h2>
          <p>Percakapan dengan asisten simulasi belum menjadi aduan terdaftar.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              start(story.trim());
            }}
          >
            <label htmlFor="initial-story">Cerita awal Anda</label>
            <textarea
              id="initial-story"
              maxLength={4000}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Contoh fiktif: Saya melihat kejadian di ruang tunggu…"
            />
            <div className={styles.actions}>
              <button className={classes("primary")}>Mulai bercerita</button>
              <NavLink className={classes("button")} to="/user/lapor/formulir">
                <FileText size={16} />
                Isi formulir
              </NavLink>
            </div>
          </form>
          <button
            className={styles.example}
            onClick={() =>
              start(
                "Contoh fiktif SYN-001. Saya melihat perundungan di ruang tunggu dan belum ingat waktunya.",
              )
            }
          >
            Coba cerita demo
          </button>
        </section>
        <aside className={styles.process}>
          <h2>Proses pengaduan</h2>
          <ol>
            <li>
              <strong>Ceritakan kejadian</strong>
              <p>Waktu, tempat, dan foto boleh menyusul.</p>
            </li>
            <li>
              <strong>Periksa sumber</strong>
              <p>
                Koreksi cerita dan pilih lampiran atau transkrip yang ingin disertakan.
              </p>
            </li>
            <li>
              <strong>Ikuti keputusan</strong>
              <p>
                Setelah dikirim, gunakan nomor referensi dan kode akses untuk melihat
                pembaruan.
              </p>
            </li>
          </ol>
          <NavLink to="/user/riwayat">
            <Search size={16} />
            Lacak aduan
          </NavLink>
        </aside>
      </div>
      <footer>
        <strong>Batas layanan</strong>
        <p>
          Gunakan data fiktif saja. Demo lokal ini tidak meneruskan aduan ke lembaga,
          petugas manusia, atau layanan darurat.
        </p>
        <NavLink to="/user/cara-melapor">Baca cara melapor</NavLink>
      </footer>
    </div>
  );
}
