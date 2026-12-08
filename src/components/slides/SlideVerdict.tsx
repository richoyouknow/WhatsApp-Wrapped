'use client';

import { motion } from 'framer-motion';
import { WhatsAppEmoji, WhatsAppEmojiText } from '@/components/WhatsAppEmoji';
import type { WrappedStats } from '@/lib/whatsapp-parser';

interface SlideVerdictProps {
  data: WrappedStats;
  onReplay: () => void;
  onOpenRecap: () => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SlideVerdict({ data, onReplay, onOpenRecap }: SlideVerdictProps) {
  const { bucin } = data;

  return (
    <div className="flex min-h-full flex-col justify-between gap-3.5 py-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE }}
      >
        <p className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--muted-on-dark)] m-0 mb-1">
          07 / Vonis Akhir
        </p>
        <h2 className="font-display text-[clamp(1.32rem,5vw,1.72rem)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--paper)] m-0">
          {bucin.verdictHeading}
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.06 }}
        className="border-y-2 border-[var(--accent)] py-3 flex flex-col gap-1"
      >
        <p className="font-display text-[clamp(1.8rem,8vw,2.6rem)] font-black leading-[0.98] tracking-[-0.03em] text-[var(--accent)] m-0 [overflow-wrap:anywhere]">
          {bucin.verdictTitle}
        </p>
        <p className="text-xs sm:text-sm leading-snug text-[var(--paper)] m-0">
          Unggul di {bucin.winnerScore} dari {Math.max(bucin.totalIndicators, 1)}{' '}
          indikator inisiatif, kecepatan balas, double-text, dan ekspresi.
        </p>
      </motion.div>

      {/* 2x2 Uniform Bento Stat Cards */}
      <div className="grid grid-cols-2 gap-[10px]" role="list" aria-label="4 indikator utama vonis">
        {bucin.reasons.slice(0, 4).map((item, idx) => (
          <motion.article
            key={`${item.label}-${idx}`}
            role="listitem"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.12 + idx * 0.05 }}
            className="h-full rounded-[14px] border border-[var(--ink-border)] bg-[var(--ink-surface)] p-3 flex flex-col justify-between gap-2"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--muted-on-dark)] m-0 leading-tight">
              {item.label}
            </p>
            <p className="font-display text-[clamp(1.25rem,5vw,1.55rem)] font-extrabold leading-none tabular text-[var(--terracotta-bright)] m-0">
              {item.metric}
            </p>
            <p className="text-[11px] leading-snug text-[var(--paper)] m-0 line-clamp-3">
              <WhatsAppEmojiText text={item.desc} size={14} />
            </p>
          </motion.article>
        ))}
      </div>

      {/* Verdict Defense Spotlight Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE, delay: 0.34 }}
        aria-label={`Pembelaan buat ${bucin.defenseName}`}
        style={{
          background:
            'linear-gradient(135deg, rgba(184, 241, 75, 0.14), rgba(255, 255, 255, 0.03))',
          border: '1px solid rgba(184, 241, 75, 0.35)',
        }}
        className="rounded-[16px] p-3.5 flex flex-col gap-1.5"
      >
        <p className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[var(--accent)] m-0 [overflow-wrap:anywhere] flex items-center gap-1.5">
          <WhatsAppEmoji emoji="⚖️" size={15} decorative />
          <span>PEMBELAAN BUAT {bucin.defenseName.toUpperCase()}</span>
        </p>
        <p className="text-xs leading-relaxed text-[var(--paper)] m-0">
          Kalah skor bukan berarti nggak usaha. Total{' '}
          <strong className="font-extrabold tabular text-[var(--paper)]">
            {bucin.defenseMessages.toLocaleString('id-ID')} pesan
          </strong>{' '}
          tetap terkirim, plus pemegang rekor sabar nunggu balasan hingga{' '}
          <strong className="font-extrabold tabular text-[var(--accent)]">
            {bucin.defenseMaxWait}
          </strong>
          , respek!{' '}
          <WhatsAppEmoji emoji="🫡" size={16} decorative />
        </p>
      </motion.section>

      {/* Interactive buttons hidden automatically during PNG slide export */}
      <motion.div
        data-export-ignore="true"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE, delay: 0.4 }}
        className="grid grid-cols-2 gap-2.5"
      >
        <motion.button
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.97 }}
          onClick={(e) => {
            e.stopPropagation();
            onReplay();
          }}
          className="min-h-[46px] rounded-full bg-[var(--accent)] text-[var(--ink)] font-extrabold text-sm px-4"
        >
          Putar ulang
        </motion.button>
        <motion.button
          type="button"
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.97 }}
          onClick={(e) => {
            e.stopPropagation();
            onOpenRecap();
          }}
          className="min-h-[46px] rounded-full border border-[var(--paper)] text-[var(--paper)] font-bold text-sm px-4 hover:bg-[rgba(245,239,230,0.12)]"
        >
          Simpan &amp; ringkasan
        </motion.button>
      </motion.div>
    </div>
  );
}
