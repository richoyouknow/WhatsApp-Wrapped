'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import type { WrappedStats } from '@/lib/whatsapp-parser';

interface SlideDynamicsStarterProps {
  data: WrappedStats;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SlideDynamicsStarter({ data }: SlideDynamicsStarterProps) {
  const f1 = data.firstByDay[data.p1] || 0;
  const f2 = data.firstByDay[data.p2] || 0;
  const starter = data.starterLeader;
  const other = starter.sender === data.p2 ? data.p1 : data.p2;
  const otherDays = data.firstByDay[other] || 0;

  const daysToRender = data.dayStarters.slice(-24);
  const [selectedIdx, setSelectedIdx] = useState<number>(daysToRender.length - 1);
  const activeDay = daysToRender[selectedIdx] ?? daysToRender[daysToRender.length - 1];

  const i1 = data.p1.charAt(0).toUpperCase();
  const i2 = data.p2.charAt(0).toUpperCase();
  const badge1 = i1 === i2 ? '1' : i1;
  const badge2 = i1 === i2 ? '2' : i2;

  const r1 = data.responseStats.bySender[data.p1];
  const r2 = data.responseStats.bySender[data.p2];

  return (
    <div className="flex min-h-full flex-col justify-between gap-3.5 py-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE }}
      >
        <p className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--muted-on-dark)] m-0 mb-1">
          04 / Dinamika Obrolan
        </p>
        <h2 className="font-display text-[clamp(1.38rem,5.4vw,1.8rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--paper)] m-0">
          {f1 === f2
            ? 'Sama-sama sering memulai obrolan'
            : `${starter.sender} paling rajin buka chat duluan`}
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE, delay: 0.08 }}
      >
        <div className="flex flex-wrap items-baseline gap-3">
          <p className="font-display text-[clamp(3rem,13vw,4.1rem)] font-black leading-[0.9] tracking-[-0.04em] text-[var(--terracotta-light)] m-0">
            <AnimatedNumber value={starter.firstDays} duration={0.75} />
          </p>
          <span className="font-display text-xl font-medium text-[var(--muted-on-dark)]">vs</span>
          <p className="font-display text-[clamp(1.9rem,8.5vw,2.5rem)] font-black leading-[0.9] tracking-[-0.03em] text-[var(--paper)] m-0">
            <AnimatedNumber value={otherDays} duration={0.65} />
          </p>
          <span className="text-xs font-bold text-[var(--accent)]">
            ({starter.pctDays} hari)
          </span>
        </div>
        <p className="text-xs leading-snug text-[var(--muted-on-dark)] mt-1.5 mb-0">
          Buka obrolan setelah jeda 4+ jam: <strong className="text-[var(--paper)]">{data.p2} {data.convStarters4h[data.p2]}x</strong> vs{' '}
          <strong className="text-[var(--paper)]">{data.p1} {data.convStarters4h[data.p1]}x</strong>.
        </p>
      </motion.div>

      {/* Average Response Time Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE, delay: 0.14 }}
        className="rounded-[14px] border border-[var(--ink-border)] bg-[var(--ink-surface)] p-3.5 flex flex-col gap-2.5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-bold text-[var(--paper)]">
            Rata-rata kecepatan membalas
          </span>
          {data.responseStats.fastestReplier && (
            <span className="rounded-[4px] bg-[var(--accent)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--ink)]">
              Tercepat: {data.responseStats.fastestReplier.sender}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[8px] border border-[var(--ink-border)] bg-[var(--ink)] p-2.5">
            <p className="text-[11px] font-semibold text-[var(--muted-on-dark)] m-0 mb-0.5 [overflow-wrap:anywhere]">
              {data.p2}
            </p>
            <p className="font-display text-lg font-bold tabular text-[var(--terracotta-bright)] m-0">
              {r2?.label ?? '-'}
            </p>
          </div>
          <div className="rounded-[8px] border border-[var(--ink-border)] bg-[var(--ink)] p-2.5">
            <p className="text-[11px] font-semibold text-[var(--muted-on-dark)] m-0 mb-0.5 [overflow-wrap:anywhere]">
              {data.p1}
            </p>
            <p className="font-display text-lg font-bold tabular text-[var(--paper)] m-0">
              {r1?.label ?? '-'}
            </p>
          </div>
        </div>

        <p className="text-[11px] text-[var(--muted-on-dark)] m-0">
          Median seluruh balasan: <strong className="text-[var(--paper)]">{data.responseStats.medianReplyMin} menit</strong> ({data.responseStats.fastReplyPct}% dibalas di bawah 5 menit).
        </p>
      </motion.div>

      {/* Interactive Daily Starter Grid */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE, delay: 0.2 }}
        className="rounded-[14px] border border-[var(--ink-border)] bg-[var(--ink-surface)] p-3 flex flex-col gap-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-[var(--paper)] m-0">
            {data.dayStarters.length > 24
              ? '24 hari aktif terakhir (tap kotak)'
              : `Peta ${data.dayStarters.length} hari aktif (tap kotak)`}
          </h3>
          <div className="flex items-center gap-2.5 text-[11px] font-semibold text-[var(--muted-on-dark)]">
            <span className="inline-flex items-center gap-1">
              <span aria-hidden="true" className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] bg-[var(--terracotta)] text-[10px] font-extrabold text-[var(--paper)]">
                {badge2}
              </span>
              {data.p2}
            </span>
            <span className="inline-flex items-center gap-1">
              <span aria-hidden="true" className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border border-[var(--accent)] bg-[var(--ink)] text-[10px] font-extrabold text-[var(--accent)]">
                {badge1}
              </span>
              {data.p1}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Peta pembuka chat harian">
          {daysToRender.map((day, idx) => {
            const isP2 = day.sender === data.p2;
            const selected = idx === selectedIdx;
            const cellBadge = isP2 ? badge2 : day.sender === data.p1 ? badge1 : day.sender.charAt(0).toUpperCase();
            return (
              <motion.button
                key={`${day.date}-${idx}`}
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIdx(idx);
                }}
                aria-label={`${day.date}: ${day.sender} chat duluan, total ${day.count} pesan`}
                aria-pressed={selected}
                className={`min-h-[44px] rounded-[4px] text-xs font-extrabold flex items-center justify-center transition-transform ${
                  isP2
                    ? 'bg-[var(--terracotta)] text-[var(--paper)]'
                    : day.sender === data.p1
                      ? 'bg-[var(--ink)] text-[var(--accent)] border-2 border-[var(--accent)]'
                      : 'bg-[#2B2723] text-[var(--paper)] border border-[var(--ink-border)]'
                } ${selected ? 'ring-2 ring-[var(--paper)] ring-offset-1 ring-offset-[var(--ink-surface)] scale-[1.04]' : ''}`}
              >
                {cellBadge}
              </motion.button>
            );
          })}
        </div>

        {activeDay && (
          <div
            className="flex items-center justify-between gap-2 rounded-[4px] border border-[var(--ink-border)] bg-[var(--ink)] px-2.5 py-1.5 text-xs tabular text-[var(--paper)]"
            aria-live="polite"
          >
            <span className="[overflow-wrap:anywhere]">
              <strong>{activeDay.date}</strong>: {activeDay.sender} duluan
            </span>
            <span className="font-bold text-[var(--accent)] whitespace-nowrap">{activeDay.count} pesan</span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
