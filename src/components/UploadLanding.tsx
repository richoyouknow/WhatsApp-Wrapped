'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState, type ChangeEvent, type DragEvent } from 'react';

export interface UploadStatus {
  type: 'loading' | 'empty' | 'error';
  message: string;
}

interface UploadLandingProps {
  status: UploadStatus | null;
  onSelectFile: (file: File) => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CHAPTERS = [
  { num: '01', title: 'Total pesan, kata, media, stiker & link' },
  { num: '02', title: 'Jam paling aktif & hari teramai seminggu' },
  { num: '03', title: 'Tanggal & bulan dengan rekor pesan terbanyak' },
  { num: '04', title: 'Conversation starter & kecepatan membalas' },
  { num: '05', title: 'Rekor streak tanpa putus & jeda terlama' },
  { num: '06', title: 'Kata unik, Top 5 emoji, pesan terpanjang & double-text' },
];

export function UploadLanding({ status, onSelectFile }: UploadLandingProps) {
  const [osTab, setOsTab] = useState<'android' | 'ios'>('android');
  const [dragOver, setDragOver] = useState(false);

  const handleChange = (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (file) onSelectFile(file);
    ev.target.value = '';
  };

  const handleDrop = (ev: DragEvent<HTMLDivElement>) => {
    ev.preventDefault();
    setDragOver(false);
    const file = ev.dataTransfer.files?.[0];
    if (file) onSelectFile(file);
  };

  return (
    <motion.div
      key="upload-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.32, ease: EASE }}
      className="zine-grain min-h-[100dvh] w-full flex flex-col bg-[var(--ink)] text-[var(--paper)]"
    >
      {/* Top Masthead */}
      <header className="relative z-10 w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-[calc(18px+env(safe-area-inset-top,0px))] pb-4 flex items-center justify-between gap-3 border-b border-[var(--ink-border)]">
        <p className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--paper)] m-0">
          WhatsApp Wrapped
        </p>
      </header>

      {/* Main Split Stage */}
      <main className="relative z-10 flex-1 w-full max-w-[1160px] mx-auto px-5 sm:px-8 py-8 sm:py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-12 items-start lg:items-center">
        {/* Left: Editorial Hero + Interactive Dropzone */}
        <div className="flex flex-col gap-6 min-w-0">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="font-display text-[clamp(2.75rem,10.5vw,4.9rem)] font-black leading-[1.1] tracking-[-0.04em] text-[var(--paper)] mt-0 mb-[20px]"
            >
              WhatsApp
              <span className="block text-[var(--accent)]">Wrapped</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.08 }}
              className="text-base sm:text-[17px] leading-relaxed text-[var(--muted-on-dark)] max-w-[48ch] m-0"
            >
              Unggah file export chat WhatsApp (.zip atau .txt) untuk obrolan pribadi maupun grup,
              langsung jadi 7 bab statistik ala Spotify Wrapped. Diproses lokal di HP atau desktop
              tanpa menampilkan satu pun isi kalimat chat.
            </motion.p>
          </div>

          {/* Interactive Dropzone */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{
              opacity: 1,
              y: dragOver ? -3 : 0,
              scale: dragOver ? 1.01 : 1,
            }}
            transition={{ type: 'spring', stiffness: 280, damping: 24, delay: 0.14 }}
            onDragEnter={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setDragOver(false);
            }}
            onDrop={handleDrop}
            className={`relative rounded-[16px] border-2 border-dashed p-5 sm:p-6 flex flex-col gap-4 transition-colors ${
              dragOver
                ? 'border-[var(--accent)] bg-[var(--ink-elevated)]'
                : 'border-[var(--paper)] bg-[var(--ink-surface)]'
            }`}
          >
            <div className="space-y-1.5">
              <label
                htmlFor="main-chat-file"
                className="font-display text-xl sm:text-2xl font-bold text-[var(--paper)] block"
              >
                Pilih atau tarik file export chat ke sini
              </label>
              <p className="text-sm leading-relaxed text-[var(--muted-on-dark)] m-0">
                Mendukung file <strong className="text-[var(--paper)]">.zip</strong> mentah dari
                WhatsApp (Android &amp; iPhone) maupun file{' '}
                <strong className="text-[var(--paper)]">.txt</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                id="main-chat-file"
                type="file"
                accept=".zip,.txt,text/plain,application/zip,application/x-zip-compressed"
                onChange={handleChange}
                className="sr-only peer"
              />
              <label
                htmlFor="main-chat-file"
                className="min-h-[48px] rounded-full bg-[var(--accent)] px-6 py-3 text-[15px] font-extrabold text-[var(--ink)] inline-flex items-center justify-center transition-transform active:scale-[0.97] hover:brightness-95 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--paper)]"
              >
                Pilih file .zip atau .txt
              </label>
              <span className="text-xs font-semibold text-[var(--muted-on-dark)]">
                Diproses langsung di memori perangkatmu
              </span>
            </div>

            <AnimatePresence mode="wait">
              {status && (
                <motion.div
                  key={`${status.type}-${status.message}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  role="status"
                  aria-live="polite"
                  className={`rounded-[6px] border px-4 py-3 text-sm leading-relaxed ${
                    status.type === 'loading'
                      ? 'border-[var(--accent)] bg-[var(--ink)] text-[var(--paper)]'
                      : status.type === 'empty'
                        ? 'border-[var(--ochre)] bg-[var(--ochre)] text-[var(--ink)] font-semibold'
                        : 'border-[var(--terracotta-deep)] bg-[var(--terracotta)] text-[var(--paper)]'
                  }`}
                >
                  {status.message}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* 6 Highlight Metrics Index */}
          <motion.ol
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE, delay: 0.22 }}
            aria-label="Ringkasan statistik yang akan dibuat"
            className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5"
          >
            {CHAPTERS.map((ch) => (
              <li
                key={ch.num}
                className="flex items-baseline gap-2.5 border-t border-[var(--ink-border)] pt-2.5 text-sm text-[var(--muted-on-dark)]"
              >
                <span className="font-display font-bold tabular text-[var(--accent)]">
                  {ch.num}
                </span>
                <span>{ch.title}</span>
              </li>
            ))}
          </motion.ol>
        </div>

        {/* Right: Tactile Warm-Paper Zine Guide Card */}
        <motion.aside
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 240, damping: 24, delay: 0.18 }}
          aria-label="Cara export chat dari WhatsApp"
          className="focus-dark rounded-[18px] bg-[var(--paper)] text-[var(--ink)] p-6 sm:p-7 flex flex-col gap-5 shadow-[0_24px_64px_rgba(0,0,0,0.45)]"
        >
          <div className="border-b-2 border-[var(--ink)] pb-3.5">
            <p className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--muted-on-light)] m-0 mb-1">
              Panduan 30 detik
            </p>
            <h2 className="font-display text-2xl font-bold leading-tight text-[var(--ink)] m-0">
              Cara ambil file export dari WhatsApp
            </h2>
          </div>

          <div
            className="grid grid-cols-2 gap-1.5 rounded-[8px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-1"
            role="tablist"
            aria-label="Pilih jenis HP"
          >
            {(['android', 'ios'] as const).map((tab) => {
              const selected = osTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  id={`tab-${tab}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab}`}
                  onClick={() => setOsTab(tab)}
                  className="relative min-h-[44px] rounded-[6px] text-sm font-bold flex items-center justify-center"
                >
                  {selected && (
                    <motion.span
                      layoutId="osTabPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-[6px] bg-[var(--ink)]"
                    />
                  )}
                  <span
                    className={`relative z-10 transition-colors ${
                      selected ? 'text-[var(--paper)]' : 'text-[var(--ink)]'
                    }`}
                  >
                    {tab === 'android' ? 'Android' : 'iPhone (iOS)'}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {osTab === 'android' ? (
              <motion.ol
                key="panel-android"
                id="panel-android"
                role="tabpanel"
                aria-labelledby="tab-android"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="m-0 pl-5 flex flex-col gap-2.5 text-[15px] leading-relaxed text-[var(--ink)]"
              >
                <li>Buka ruang chat yang mau direkap di WhatsApp.</li>
                <li>
                  Ketuk titik tiga di pojok kanan atas, pilih <strong>Lainnya</strong> lalu{' '}
                  <strong>Ekspor chat</strong>.
                </li>
                <li>
                  Pilih <strong>Tanpa media</strong> supaya file ringan dan cepat diproses.
                </li>
                <li>
                  Simpan file <strong>.zip</strong> atau <strong>.txt</strong> ke HP, lalu pilih
                  lewat tombol di sebelah.
                </li>
              </motion.ol>
            ) : (
              <motion.ol
                key="panel-ios"
                id="panel-ios"
                role="tabpanel"
                aria-labelledby="tab-ios"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="m-0 pl-5 flex flex-col gap-2.5 text-[15px] leading-relaxed text-[var(--ink)]"
              >
                <li>Buka ruang chat yang mau direkap, lalu ketuk nama kontak di bagian atas.</li>
                <li>
                  Gulir ke bawah dan pilih <strong>Ekspor Chat</strong>.
                </li>
                <li>
                  Pilih <strong>Tanpa Media</strong> lalu ketuk <strong>Simpan ke File</strong>.
                </li>
                <li>
                  Pilih file <strong>.zip</strong> yang baru tersimpan lewat tombol di halaman ini.
                </li>
              </motion.ol>
            )}
          </AnimatePresence>

          <div className="rounded-[8px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-4 text-xs leading-relaxed text-[var(--muted-on-light)]">
            <strong className="block text-sm text-[var(--ink)] mb-1">
              Jaminan privasi penuh
            </strong>
            Browser hanya menghitung timestamp, nama pengirim, frekuensi kata tunggal, dan emoji.
            Kalimat obrolan tidak disimpan, tidak dikirim ke server mana pun, dan tidak ditampilkan
            di layar.
          </div>
        </motion.aside>
      </main>

      <footer className="relative z-10 w-full max-w-[1160px] mx-auto px-5 sm:px-8 pt-4 pb-[calc(18px+env(safe-area-inset-bottom,0px))] border-t border-[var(--ink-border)] flex flex-wrap justify-between gap-2 text-xs text-[var(--muted-on-dark)]">
        <span>WhatsApp Wrapped (Client-Side)</span>
        <span>Privasi terjaga, berjalan 100% di perangkatmu</span>
      </footer>
    </motion.div>
  );
}
