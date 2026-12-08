'use client';

import { motion } from 'framer-motion';
import { WhatsAppEmoji } from '@/components/WhatsAppEmoji';
import type { WrappedStats } from '@/lib/whatsapp-parser';

interface SlideHabitsExpressionsProps {
  data: WrappedStats;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SlideHabitsExpressions({ data }: SlideHabitsExpressionsProps) {
  const e1 = data.emojiTotals[data.p1] || 0;
  const e2 = data.emojiTotals[data.p2] || 0;
  const people = [
    {
      name: data.p2,
      headClass: 'bg-[var(--terracotta)]',
      words: (data.words[data.p2] || []).slice(0, 5),
      emojis: (data.emojis[data.p2] || []).slice(0, 5),
      wordTotal: data.wordTotals[data.p2] || 0,
      emojiTotal: e2,
    },
    {
      name: data.p1,
      headClass: 'bg-[var(--forest)]',
      words: (data.words[data.p1] || []).slice(0, 5),
      emojis: (data.emojis[data.p1] || []).slice(0, 5),
      wordTotal: data.wordTotals[data.p1] || 0,
      emojiTotal: e1,
    },
  ];

  return (
    <div className="flex min-h-full flex-col justify-between gap-3.5 py-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE }}
      >
        <p className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--muted-on-light)] m-0 mb-1">
          06 / Kebiasaan &amp; Ekspresi
        </p>
        <h2 className="font-display text-[clamp(1.38rem,5.4vw,1.8rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--ink)] m-0">
          {(e1 === 0 || e2 === 0) && e1 + e2 > 0
            ? 'Yang satu penuh emoji, yang satu polos total'
            : 'Kata andalan, Top 5 emoji, dan gaya ngetik'}
        </h2>
      </motion.div>

      <div className="flex flex-col gap-2.5">
        {people.map((person, pIdx) => (
          <motion.article
            key={person.name}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 250, damping: 24, delay: 0.08 + pIdx * 0.1 }}
            className="overflow-hidden rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)]"
          >
            <div className={`${person.headClass} flex items-center justify-between gap-2 px-3 py-2 text-[var(--paper)]`}>
              <h3 className="font-display text-base font-bold m-0 [overflow-wrap:anywhere]">
                {person.name}
              </h3>
              <span className="text-xs font-bold tabular whitespace-nowrap">
                {person.wordTotal.toLocaleString('id-ID')} kata, {person.emojiTotal.toLocaleString('id-ID')} emoji
              </span>
            </div>

            <div className="p-3 flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline gap-1.5" aria-label={`Kata favorit ${person.name}`}>
                {person.words.length > 0 ? (
                  person.words.map(([word, count], idx) => (
                    <span
                      key={word}
                      className={`inline-flex items-baseline gap-1 rounded-[4px] border px-2 py-0.5 font-bold ${
                        idx === 0
                          ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--paper)] text-sm'
                          : 'bg-[var(--paper)] border-[var(--paper-border)] text-[var(--ink)] text-xs'
                      }`}
                    >
                      {word}
                      <span
                        className={`text-[11px] font-semibold tabular ${
                          idx === 0 ? 'text-[var(--accent)]' : 'text-[var(--muted-on-light)]'
                        }`}
                      >
                        {count}x
                      </span>
                    </span>
                  ))
                ) : (
                  <span className="rounded-[4px] border border-[var(--paper-border)] bg-[var(--paper)] px-2 py-0.5 text-xs font-bold text-[var(--ink)]">
                    Belum cukup kata teks
                  </span>
                )}
              </div>

              <div className="border-t border-dashed border-[var(--paper-border)] pt-2">
                {person.emojis.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5" aria-label={`Top 5 emoji ${person.name}`}>
                    {person.emojis.map(([em, count]) => (
                      <span
                        key={em}
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--paper-border)] bg-[var(--paper)] px-2 py-1 text-xs font-extrabold tabular text-[var(--ink)]"
                      >
                        <WhatsAppEmoji emoji={em} size={20} />
                        {count}x
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-semibold text-[var(--forest-deep)] m-0">
                    0 emoji (tanpa satu pun emoji sepanjang periode ini)
                  </p>
                )}
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Bottom Habits Strip: Longest Message & Double-Texting */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE, delay: 0.24 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
      >
        <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.03em] text-[var(--muted-on-light)] m-0 mb-1">
            Rekor pesan terpanjang
          </p>
          <p className="font-display text-xl font-black tabular text-[var(--ink)] m-0">
            {data.longestMessage.wordCount.toLocaleString('id-ID')} kata
          </p>
          <p className="text-[11px] font-semibold text-[var(--forest-deep)] m-0 mt-0.5 [overflow-wrap:anywhere]">
            {data.longestMessage.sender} ({data.longestMessage.charCount} karakter, {data.longestMessage.date})
          </p>
        </div>

        <div className="rounded-[14px] border border-[var(--paper-border)] bg-[var(--paper-surface)] p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.03em] text-[var(--muted-on-light)] m-0 mb-1">
            Sering double-text
          </p>
          <p className="font-display text-xl font-black tabular text-[var(--terracotta-deep)] m-0 [overflow-wrap:anywhere]">
            {data.doubleText.leader} ({data.doubleText.leaderCount}x)
          </p>
          <p className="text-[11px] font-semibold text-[var(--muted-on-light)] m-0 mt-0.5">
            Rekor {data.doubleText.leaderMaxBurst} pesan beruntun (total {data.doubleText.totalInstances}x)
          </p>
        </div>
      </motion.div>
    </div>
  );
}
