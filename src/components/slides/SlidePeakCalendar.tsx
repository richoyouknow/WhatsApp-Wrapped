'use client';

import { motion } from 'framer-motion';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import type { WrappedStats } from '@/lib/whatsapp-parser';

interface SlidePeakCalendarProps {
  data: WrappedStats;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SlidePeakCalendar({ data }: SlidePeakCalendarProps) {
  const maxMonth = Math.max(...data.months.map((m) => m.count), 1);

  return (
    <div className="flex min-h-full flex-col justify-between gap-4 py-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE }}
      >
        <p className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--muted-on-light)] m-0 mb-1">
          03 / Rekor Kalender
        </p>
        <h2 className="font-display text-[clamp(1.38rem,5.4vw,1.8rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--ink)] m-0">
          Satu hari yang paling nggak berhenti ngetik
        </h2>
      </motion.div>

      {/* Peak Date Spotlight */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 250, damping: 24, delay: 0.08 }}
        className="rounded-[16px] bg-[var(--ink)] p-4 text-[var(--paper)] flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--muted-on-dark)]">
            Tanggal rekor terbanyak
          </span>
          <span className="rounded-[4px] bg-[var(--accent)] px-2 py-0.5 text-[11px] font-extrabold tabular text-[var(--ink)]">
            {data.peakDate.ratioVsAvg} rata-rata harian
          </span>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-[clamp(2.9rem,13vw,4.1rem)] font-black leading-[0.88] tracking-[-0.04em] text-[var(--accent)] m-0">
              <AnimatedNumber value={data.peakDate.count} duration={0.8} />
            </p>
            <p className="text-xs font-semibold text-[var(--muted-on-dark)] m-0 mt-1">
              pesan dalam satu hari
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-lg font-bold text-[var(--paper)] m-0">
              {data.peakDate.fullLabel}
            </p>
            <p className="text-xs text-[var(--muted-on-dark)] m-0 mt-0.5 [overflow-wrap:anywhere]">
              Paling aktif: {data.peakDate.topSender}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Monthly Bar Chart (up to 12 active months) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE, delay: 0.16 }}
        className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3.5 flex flex-col gap-2.5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs font-bold">
          <span className="text-[var(--ink)]">Rekor per bulan</span>
          <span className="text-[var(--forest-deep)]">{data.peakMonthLabel}</span>
        </div>

        <div
          className="grid items-end gap-1.5 h-[96px] pt-2"
          style={{ gridTemplateColumns: `repeat(${data.months.length}, minmax(0, 1fr))` }}
        >
          {data.months.map((m, idx) => {
            const h = Math.max(10, Math.round((m.count / maxMonth) * 56));
            return (
              <div
                key={`${m.label}-${idx}`}
                className="flex h-full flex-col items-center justify-end gap-1 min-w-0"
              >
                <span className="text-[10px] font-bold tabular text-[var(--ink)]">
                  {m.count}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: h }}
                  transition={{
                    type: 'spring',
                    stiffness: 220,
                    damping: 22,
                    delay: 0.22 + idx * 0.04,
                  }}
                  className={`w-full rounded-t-[4px] ${
                    m.peak ? 'bg-[var(--terracotta)]' : 'bg-[var(--ink)]'
                  }`}
                />
                <span className="text-[10px] font-semibold text-[var(--muted-on-light)]">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE, delay: 0.24 }}
        className="grid grid-cols-2 gap-2.5"
      >
        <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.03em] text-[var(--muted-on-light)] m-0 mb-1">
            Rata-rata hari aktif
          </p>
          <p className="font-display text-lg font-black tabular text-[var(--forest-deep)] m-0">
            {data.avgMessagesPerActiveDay} pesan/hari
          </p>
        </div>

        <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.03em] text-[var(--muted-on-light)] m-0 mb-1">
            Bulan tercatat
          </p>
          <p className="font-display text-lg font-black tabular text-[var(--ink)] m-0">
            {data.months.length} bulan aktif
          </p>
        </div>
      </motion.div>
    </div>
  );
}
