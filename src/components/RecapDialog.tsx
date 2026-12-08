'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { WhatsAppEmoji } from './WhatsAppEmoji';
import { downloadSummaryPng } from '@/lib/summary-canvas';
import type { WrappedStats } from '@/lib/whatsapp-parser';

interface RecapDialogProps {
  open: boolean;
  data: WrappedStats;
  onClose: () => void;
  onUploadAnother: () => void;
}

export function RecapDialog({ open, data, onClose, onUploadAnother }: RecapDialogProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pngMessage, setPngMessage] = useState(
    'Poster PNG ukuran Story (1080x1920), cuma berisi angka dan emoji.'
  );

  useEffect(() => {
    if (!open) return;
    setPngMessage('Poster PNG ukuran Story (1080x1920), cuma berisi angka dan emoji.');
    closeBtnRef.current?.focus();

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const ph = `${String(data.peakHour.hour).padStart(2, '0')}:00`;
  const topEmojiEntry = data.topEmojisOverall[0] ?? null;

  const handleDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    setPngMessage('Sedang menyiapkan poster ringkasan...');
    try {
      await downloadSummaryPng(data);
      setPngMessage('Poster ringkasan PNG berhasil diunduh ke perangkatmu.');
    } catch {
      setPngMessage('Gagal menyimpan gambar ringkasan. Coba ulangi.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="recap-dialog-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[rgba(10,9,8,0.8)] p-3"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="focus-dark no-scrollbar w-full max-w-[468px] max-h-[88dvh] overflow-y-auto rounded-[20px] border-2 border-[var(--ink)] bg-[var(--paper)] p-5 text-[var(--ink)] flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-3 border-b-2 border-[var(--ink)] pb-3">
              <h2 id="recap-dialog-title" className="font-display text-xl font-bold m-0">
                Ringkasan Angka {data.yearDisplay}
              </h2>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] rounded-full bg-[var(--ink)] px-4 text-sm font-bold text-[var(--paper)] hover:bg-[#2E2A26]"
              >
                Tutup
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mb-1">
                  Total pesan &amp; kata
                </p>
                <p className="font-display text-base font-bold tabular m-0">
                  {data.totalMessages.toLocaleString('id-ID')} pesan ({data.totalWords.toLocaleString('id-ID')} kata)
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mb-1">
                  Media, stiker &amp; link
                </p>
                <p className="font-display text-base font-bold tabular m-0">
                  {data.totalMedia} media, {data.totalLinks} link
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mb-1">
                  Jam &amp; hari teramai
                </p>
                <p className="font-display text-base font-bold tabular m-0">
                  {ph} ({data.peakWeekday.full})
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mb-1">
                  Tanggal rekor terbanyak
                </p>
                <p className="font-display text-base font-bold tabular m-0">
                  {data.peakDate.label} ({data.peakDate.count} psn)
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mb-1">
                  Starter &amp; balas tercepat
                </p>
                <p className="font-display text-base font-bold m-0 [overflow-wrap:anywhere]">
                  {data.starterLeader.sender} ({data.starterLeader.pctDays})
                  {data.responseStats.fastestReplier
                    ? ` | ${data.responseStats.fastestReplier.sender} (${data.responseStats.fastestReplier.label})`
                    : ''}
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mb-1">
                  Streak &amp; jeda terlama
                </p>
                <p className="font-display text-base font-bold tabular m-0">
                  {data.longestStreak.days} hari / {data.longestGap.shortLabel}
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mb-1">
                  Top emoji &amp; double-text
                </p>
                <p className="font-display text-base font-bold m-0 [overflow-wrap:anywhere] flex flex-wrap items-center gap-1.5">
                  {topEmojiEntry ? (
                    <span className="inline-flex items-center gap-1">
                      <WhatsAppEmoji emoji={topEmojiEntry[0]} size={18} />
                      <span>({topEmojiEntry[1]}x)</span>
                    </span>
                  ) : (
                    <span>0 emoji</span>
                  )}
                  <span>|</span>
                  <span>
                    {data.doubleText.leader} ({data.doubleText.leaderCount}x)
                  </span>
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
                <p className="text-xs font-bold text-[var(--muted-on-light)] m-0 mb-1">
                  Pesan terpanjang
                </p>
                <p className="font-display text-base font-bold tabular m-0 [overflow-wrap:anywhere]">
                  {data.longestMessage.wordCount} kata ({data.longestMessage.sender})
                </p>
              </div>
              <div className="sm:col-span-2 rounded-[14px] bg-[var(--ink)] p-3.5 text-[var(--paper)]">
                <p className="text-xs font-bold text-[var(--muted-on-dark)] m-0 mb-1">
                  Vonis akhir
                </p>
                <p className="font-display text-lg font-bold text-[var(--accent)] m-0 [overflow-wrap:anywhere]">
                  {data.bucin.verdictTitle} ({data.bucin.winnerScore} dari{' '}
                  {Math.max(data.bucin.totalIndicators, 1)} indikator)
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-dashed border-[var(--paper-border)] pt-3.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={isDownloading}
                onClick={handleDownload}
                className="w-full min-h-[48px] rounded-full bg-[var(--forest)] px-4 text-sm font-extrabold text-[var(--paper)] hover:bg-[var(--forest-deep)] disabled:opacity-60"
              >
                {isDownloading ? 'Menyimpan poster PNG...' : 'Simpan gambar ringkasan (PNG)'}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={onUploadAnother}
                className="w-full min-h-[48px] rounded-full border border-[var(--ink)] bg-[var(--paper-surface)] px-4 text-sm font-bold text-[var(--ink)] hover:bg-[#DFD4C3]"
              >
                Unggah file chat lain (.zip / .txt)
              </motion.button>
              <p className="text-xs text-center text-[var(--muted-on-light)] m-0" aria-live="polite">
                {pngMessage}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
