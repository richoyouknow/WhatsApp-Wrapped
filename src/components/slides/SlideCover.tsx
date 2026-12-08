'use client';

import { motion } from 'framer-motion';
import type { WrappedStats } from '@/lib/whatsapp-parser';

interface SlideCoverProps {
  data: WrappedStats;
  availableYears: string[];
  activeYearFilter: string;
  onSelectYear: (year: string) => void;
  onStart: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SlideCover({
  data,
  availableYears,
  activeYearFilter,
  onSelectYear,
  onStart,
}: SlideCoverProps) {
  return (
    <div className="flex min-h-full flex-col justify-between gap-4 py-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE }}
        className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[var(--paper)] pt-3.5"
      >
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--paper)]">
            Arsip Obrolan
          </span>
          <span className="rounded-[4px] border border-[var(--ink-border)] bg-[var(--ink-surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent)]">
            {data.isGroup ? `Grup (${data.participantCount} orang)` : 'Obrolan 1-on-1'}
          </span>
        </div>
        <span className="text-xs font-semibold text-[var(--muted-on-dark)]">
          {data.periodLabel}
        </span>
      </motion.div>

      <div className="space-y-3">
        <motion.p
          initial={{ opacity: 0, scale: 0.92, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.06 }}
          className="font-display text-[clamp(3.2rem,13vw,4.7rem)] font-black leading-[0.88] tracking-[-0.05em] text-[var(--accent)] m-0"
        >
          {data.yearDisplay}
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE, delay: 0.14 }}
          className="font-display text-[clamp(1.95rem,8vw,2.65rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--paper)] m-0"
        >
          WhatsApp Wrapped
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE, delay: 0.2 }}
          className="text-sm leading-relaxed text-[var(--muted-on-dark)] max-w-[35ch] m-0"
        >
          {data.isGroup
            ? `Rekap lengkap ${data.participantCount} anggota grup dari angka, pola waktu, hingga kebiasaan chat. Tanpa satu pun isi pesan ditampilkan.`
            : 'Cuma angka, kata paling sering muncul, pola waktu, dan emoji dari chat kalian. Tanpa satu pun isi pesan yang ditampilkan.'}
        </motion.p>

        {availableYears.length > 1 && (
          <motion.div
            data-export-ignore="true"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: EASE, delay: 0.26 }}
            className="flex flex-wrap gap-2 pt-1"
            role="group"
            aria-label="Pilih periode tahun"
          >
            {[...availableYears, 'ALL'].map((opt) => {
              const active = activeYearFilter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectYear(opt);
                  }}
                  aria-pressed={active}
                  className={`min-h-[44px] rounded-full px-3.5 text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-[var(--paper)] border-[var(--paper)] text-[var(--ink)]'
                      : 'bg-[var(--ink-surface)] border-[var(--ink-border)] text-[var(--paper)] hover:border-[var(--paper)]'
                  }`}
                >
                  {opt === 'ALL' ? 'Semua tahun' : `Tahun ${opt}`}
                </button>
              );
            })}
          </motion.div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 250, damping: 24, delay: 0.24 }}
        className="rounded-[14px] border border-[var(--ink-border)] bg-[var(--ink-surface)] p-4 flex flex-col gap-3.5"
      >
        <div className="grid grid-cols-3 gap-2.5 border-b border-dashed border-[var(--ink-border)] pb-3">
          <div className="col-span-3 sm:col-span-1">
            <p className="text-[11px] font-semibold text-[var(--muted-on-dark)] m-0 mb-0.5">
              {data.isGroup ? 'Top peserta' : 'Dua pihak'}
            </p>
            <p className="font-display text-sm font-bold text-[var(--paper)] m-0 [overflow-wrap:anywhere]">
              {data.p1} &amp; {data.p2}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[var(--muted-on-dark)] m-0 mb-0.5">
              Hari aktif
            </p>
            <p className="font-display text-sm font-bold tabular text-[var(--paper)] m-0">
              {data.activeDays.toLocaleString('id-ID')} hari
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[var(--muted-on-dark)] m-0 mb-0.5">
              Total pesan
            </p>
            <p className="font-display text-sm font-bold tabular text-[var(--accent)] m-0">
              {data.totalMessages.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        <motion.button
          data-export-ignore="true"
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.97 }}
          onClick={(e) => {
            e.stopPropagation();
            onStart();
          }}
          className="w-full min-h-[48px] rounded-full bg-[var(--accent)] text-[var(--ink)] font-extrabold text-[15px] px-5 transition-opacity hover:opacity-95"
        >
          Mulai Wrapped
        </motion.button>
        <p data-export-ignore="true" className="text-xs text-[var(--muted-on-dark)] text-center m-0">
          Tap kanan atau geser untuk lanjut ke 7 bab statistik
        </p>
      </motion.div>
    </div>
  );
}
