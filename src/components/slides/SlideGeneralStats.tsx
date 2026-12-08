'use client';

import { motion } from 'framer-motion';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import { formatPct, type WrappedStats } from '@/lib/whatsapp-parser';

interface SlideGeneralStatsProps {
  data: WrappedStats;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SlideGeneralStats({ data }: SlideGeneralStatsProps) {
  const c1 = data.counts[data.p1];
  const c2 = data.counts[data.p2];
  const diff = Math.abs(c1 - c2);
  const diffPct = Math.abs(data.pct[data.p1] - data.pct[data.p2]);
  const leader = c1 >= c2 ? data.p1 : data.p2;

  return (
    <div className="flex min-h-full flex-col justify-between gap-4 py-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE }}
      >
        <p className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--muted-on-light)] m-0 mb-1">
          01 / Statistik Umum
        </p>
        <h2 className="font-display text-[clamp(1.38rem,5.4vw,1.8rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--ink)] m-0">
          {data.isGroup
            ? `${data.participantCount} peserta meramaikan grup ini`
            : diffPct <= 5
              ? 'Hampir imbang, selisih tipis banget'
              : `${leader} jauh lebih aktif mengirim pesan`}
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE, delay: 0.08 }}
        className="flex items-end justify-between gap-3 border-b-2 border-[var(--ink)] pb-3"
      >
        <div>
          <p className="font-display text-[clamp(3.1rem,14vw,4.5rem)] font-black leading-[0.88] tracking-[-0.04em] text-[var(--ink)] m-0">
            <AnimatedNumber value={data.totalMessages} duration={0.85} />
          </p>
          <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mt-1">
            total pesan terkirim
          </p>
        </div>
        <div className="text-right text-xs leading-snug text-[var(--muted-on-light)]">
          <strong className="block text-sm font-bold tabular text-[var(--ink)]">
            <AnimatedNumber value={data.totalWords} duration={0.9} suffix=" kata" />
          </strong>
          <span>{data.activeDays.toLocaleString('id-ID')} hari aktif</span>
        </div>
      </motion.div>

      {!data.isGroup ? (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE, delay: 0.16 }}
          className="flex flex-col gap-2"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm font-bold tabular">
            <span className="text-[var(--forest-deep)] [overflow-wrap:anywhere]">
              {data.p1}: {c1.toLocaleString('id-ID')} ({data.wordTotals[data.p1].toLocaleString('id-ID')} kata)
            </span>
            <span className="text-[var(--terracotta-deep)] [overflow-wrap:anywhere]">
              {data.p2}: {c2.toLocaleString('id-ID')} ({data.wordTotals[data.p2].toLocaleString('id-ID')} kata)
            </span>
          </div>

          <div
            className="flex h-8 w-full overflow-hidden rounded-[4px] border-2 border-[var(--ink)]"
            role="img"
            aria-label={`Perbandingan pesan ${data.p1} ${formatPct(data.pct[data.p1])} dan ${data.p2} ${formatPct(data.pct[data.p2])}`}
          >
            <motion.div
              initial={{ width: '50%' }}
              animate={{ width: `${data.pct[data.p1]}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24, delay: 0.24 }}
              className="flex items-center justify-center bg-[var(--forest)] text-xs font-extrabold tabular text-[var(--paper)]"
            >
              {data.pct[data.p1] >= 22 ? formatPct(data.pct[data.p1]) : ''}
            </motion.div>
            <motion.div
              initial={{ width: '50%' }}
              animate={{ width: `${data.pct[data.p2]}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24, delay: 0.24 }}
              className="flex items-center justify-center bg-[var(--terracotta)] text-xs font-extrabold tabular text-[var(--paper)]"
            >
              {data.pct[data.p2] >= 22 ? formatPct(data.pct[data.p2]) : ''}
            </motion.div>
          </div>

          <p className="text-sm leading-snug text-[var(--ink)] m-0">
            {diff === 0
              ? 'Jumlah pesan kalian benar-benar seri.'
              : `${leader} unggul ${diff.toLocaleString('id-ID')} pesan sepanjang periode ini.`}
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE, delay: 0.16 }}
          className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3.5 flex flex-col gap-2"
        >
          <p className="text-[11px] font-bold tracking-[0.04em] uppercase text-[var(--muted-on-light)] m-0">
            Peringkat pengirim terbanyak
          </p>
          <div className="flex flex-col gap-2">
            {data.senderShares.map((item, idx) => (
              <div key={item.sender} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-xs font-bold">
                  <span className="text-[var(--ink)] [overflow-wrap:anywhere]">
                    {idx + 1}. {item.sender}
                  </span>
                  <span className="tabular text-[var(--forest-deep)] whitespace-nowrap">
                    {item.count.toLocaleString('id-ID')} ({formatPct(item.pct)})
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-[4px] bg-[var(--paper)] border border-[var(--paper-border)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, item.pct)}%` }}
                    transition={{ type: 'spring', stiffness: 200, damping: 24, delay: 0.22 + idx * 0.05 }}
                    className={`h-full ${idx === 0 ? 'bg-[var(--forest)]' : idx === 1 ? 'bg-[var(--terracotta)]' : 'bg-[var(--ink)]'}`}
                  />
                </div>
              </div>
            ))}
          </div>
          {data.otherSendersCount > 0 && (
            <p className="text-[11px] font-semibold text-[var(--muted-on-light)] m-0 pt-0.5">
              +{data.otherSendersCount} peserta lainnya mengirim {data.otherSendersMessages.toLocaleString('id-ID')} pesan.
            </p>
          )}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE, delay: 0.24 }}
        className="grid grid-cols-3 gap-2"
      >
        <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.03em] text-[var(--muted-on-light)] m-0 mb-1">
            Media
          </p>
          <p className="font-display text-lg font-black tabular text-[var(--ink)] m-0">
            {data.totalMedia.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] font-semibold text-[var(--forest-deep)] m-0 mt-0.5">
            {data.totalStickers > 0
              ? `${data.totalStickers.toLocaleString('id-ID')} stiker`
              : `${data.mediaCounts[data.p2]} vs ${data.mediaCounts[data.p1]}`}
          </p>
        </div>

        <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.03em] text-[var(--muted-on-light)] m-0 mb-1">
            Link
          </p>
          <p className="font-display text-lg font-black tabular text-[var(--ink)] m-0">
            {data.totalLinks.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] font-semibold text-[var(--muted-on-light)] m-0 mt-0.5">
            tautan dibagi
          </p>
        </div>

        <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.03em] text-[var(--muted-on-light)] m-0 mb-1">
            Kata/Pesan
          </p>
          <p className="font-display text-lg font-black tabular text-[var(--terracotta-deep)] m-0">
            {data.avgWordsPerMessage}
          </p>
          <p className="text-[11px] font-semibold text-[var(--muted-on-light)] m-0 mt-0.5">
            rata-rata
          </p>
        </div>
      </motion.div>
    </div>
  );
}
