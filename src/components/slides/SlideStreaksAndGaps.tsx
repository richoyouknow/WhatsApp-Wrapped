'use client';

import { motion } from 'framer-motion';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import type { WrappedStats } from '@/lib/whatsapp-parser';

interface SlideStreaksAndGapsProps {
  data: WrappedStats;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SlideStreaksAndGaps({ data }: SlideStreaksAndGapsProps) {
  const s = data.longestStreak;
  const g = data.longestGap;

  return (
    <div className="flex min-h-full flex-col justify-between gap-3.5 py-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE }}
      >
        <p className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--forest-soft)] m-0 mb-1">
          05 / Streak &amp; Jeda Terlama
        </p>
        <h2 className="font-display text-[clamp(1.38rem,5.4vw,1.8rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--paper)] m-0">
          {s.days >= 3
            ? `Pernah nempel ${s.days} hari, pernah juga sepi ${g.shortLabel}`
            : 'Rekor berturut-turut dan jeda tanpa kabar'}
        </h2>
      </motion.div>

      {/* Top Half: Longest Daily Streak */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.44, ease: EASE, delay: 0.08 }}
        className="rounded-[16px] bg-[var(--paper)] p-4 text-[var(--ink)] flex flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--forest-deep)]">
            Rekor chat tanpa putus (Streak)
          </span>
          <span className="rounded-[4px] bg-[var(--forest)] px-2 py-0.5 text-[11px] font-bold tabular text-[var(--paper)]">
            {s.totalMessages.toLocaleString('id-ID')} pesan
          </span>
        </div>

        <div className="flex items-end justify-between gap-2">
          <p className="font-display text-[clamp(2.5rem,11vw,3.4rem)] font-black leading-[0.9] tracking-[-0.04em] text-[var(--ink)] m-0">
            <AnimatedNumber value={s.days} duration={0.75} suffix=" HARI" />
          </p>
          <p className="text-xs font-bold text-right text-[var(--muted-on-light)] m-0">
            {s.startDate === s.endDate ? s.startDate : `${s.startDate} sampai ${s.endDate}`}
          </p>
        </div>
      </motion.div>

      {/* Bottom Half: Longest Silence Gap */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 250, damping: 24, delay: 0.16 }}
        className="rounded-[16px] border border-[rgba(212,237,226,0.35)] bg-[var(--forest-deep)] p-4 flex flex-col gap-3"
      >
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--forest-soft)] m-0 mb-1">
            Jeda terlama tanpa komunikasi
          </p>
          <p className="font-display text-[clamp(2.3rem,10.5vw,3.2rem)] font-black leading-[0.92] tracking-[-0.03em] text-[var(--accent)] m-0">
            <AnimatedNumber value={g.mainValue} duration={0.8} suffix={` ${g.mainUnit}`} />
          </p>
          <p className="text-xs font-bold tabular text-[var(--paper)] m-0 mt-1">
            {g.exactLabel}
          </p>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-t border-[rgba(212,237,226,0.22)] pt-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-bold uppercase text-[var(--forest-soft)] [overflow-wrap:anywhere]">
              {g.waiter} kirim
            </span>
            <span className="font-display text-sm font-bold text-[var(--paper)]">
              {g.startDate}
            </span>
            <span className="text-xs tabular text-[var(--forest-soft)]">{g.startTime}</span>
          </div>

          <span className="rounded-[4px] bg-[var(--accent)] px-2 py-1 text-xs font-extrabold tabular text-[var(--ink)] whitespace-nowrap">
            {g.bridgeLabel}
          </span>

          <div className="flex flex-col gap-0.5 text-right min-w-0">
            <span className="text-[11px] font-bold uppercase text-[var(--forest-soft)] [overflow-wrap:anywhere]">
              {g.replier} balas
            </span>
            <span className="font-display text-sm font-bold text-[var(--paper)]">
              {g.endDate}
            </span>
            <span className="text-xs tabular text-[var(--forest-soft)]">{g.endTime}</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE, delay: 0.24 }}
        className="grid grid-cols-2 gap-2.5"
      >
        <div className="rounded-[14px] border border-[rgba(212,237,226,0.25)] bg-[rgba(20,18,16,0.28)] p-3">
          <p className="text-[11px] text-[var(--forest-soft)] m-0 mb-1 [overflow-wrap:anywhere]">
            Terlama {data.p1} nunggu
          </p>
          <p className="font-display text-base font-bold tabular text-[var(--paper)] m-0">
            {g.p1MaxWait}
          </p>
        </div>
        <div className="rounded-[14px] border border-[rgba(212,237,226,0.25)] bg-[rgba(20,18,16,0.28)] p-3">
          <p className="text-[11px] text-[var(--forest-soft)] m-0 mb-1 [overflow-wrap:anywhere]">
            Terlama {data.p2} nunggu
          </p>
          <p className="font-display text-base font-bold tabular text-[var(--paper)] m-0">
            {g.p2MaxWait}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
