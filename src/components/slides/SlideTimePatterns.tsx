'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import type { WrappedStats } from '@/lib/whatsapp-parser';

interface SlideTimePatternsProps {
  data: WrappedStats;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TIME_BANDS = [
  { id: 'dini', label: 'Dini hari', rangeLabel: '00:00 sampai 05:59', min: 0, max: 5 },
  { id: 'pagi', label: 'Pagi', rangeLabel: '06:00 sampai 11:59', min: 6, max: 11 },
  { id: 'siang', label: 'Siang', rangeLabel: '12:00 sampai 17:59', min: 12, max: 17 },
  { id: 'malam', label: 'Malam', rangeLabel: '18:00 sampai 23:59', min: 18, max: 23 },
];

export function SlideTimePatterns({ data }: SlideTimePatternsProps) {
  const defaultBand =
    TIME_BANDS.find((b) => data.peakHour.hour >= b.min && data.peakHour.hour <= b.max)?.id ??
    'siang';
  const [activeBandId, setActiveBandId] = useState<string>(defaultBand);

  const activeBand = TIME_BANDS.find((b) => b.id === activeBandId) ?? TIME_BANDS[2];
  let bandSum = 0;
  for (let h = activeBand.min; h <= activeBand.max; h++) {
    bandSum += data.hourCounts[h];
  }

  const ph = `${String(data.peakHour.hour).padStart(2, '0')}:00`;
  const periodWord =
    data.peakHour.hour < 5
      ? 'dini hari'
      : data.peakHour.hour < 12
        ? 'pagi'
        : data.peakHour.hour < 16
          ? 'siang'
          : data.peakHour.hour < 19
            ? 'sore'
            : 'malam';

  const maxHour = Math.max(...data.hourCounts, 1);
  const maxWeekday = Math.max(...data.weekdays.map((w) => w.count), 1);

  return (
    <div className="flex min-h-full flex-col justify-between gap-3.5 py-1">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE }}
      >
        <p className="text-xs font-bold tracking-[0.06em] uppercase text-[var(--ochre-ink)] m-0 mb-1">
          02 / Pola Waktu
        </p>
        <h2 className="font-display text-[clamp(1.38rem,5.4vw,1.8rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--ink)] m-0">
          Paling rame jam {data.peakHour.hour} {periodWord} di hari {data.peakWeekday.full}
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE, delay: 0.06 }}
        className="flex flex-wrap items-end justify-between gap-2"
      >
        <p className="font-display text-[clamp(2.8rem,12.5vw,4rem)] font-black leading-[0.88] tracking-[-0.04em] tabular text-[var(--ink)] m-0">
          {ph}
        </p>
        <span className="rounded-[4px] bg-[var(--ink)] px-2.5 py-1.5 text-xs font-bold tabular text-[var(--paper)]">
          {data.peakHour.count.toLocaleString('id-ID')} pesan ({data.peakHour.pct})
        </span>
      </motion.div>

      {/* 24-Hour Distribution Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE, delay: 0.12 }}
        className="rounded-[14px] border-2 border-[var(--ink)] bg-[var(--paper)] p-3 text-[var(--ink)] flex flex-col gap-2"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs font-bold">
          <span>Grafik aktivitas 24 jam</span>
          <span className="tabular text-[var(--forest-deep)]">
            {activeBand.rangeLabel}: {bandSum.toLocaleString('id-ID')} psn
          </span>
        </div>

        <div
          className="grid items-end gap-[2px] h-[64px] pt-1"
          style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
          role="img"
          aria-label={`Distribusi pesan 24 jam, puncak jam ${ph} sebanyak ${data.peakHour.count} pesan`}
        >
          {data.hourCounts.map((count, hour) => {
            const isPeak = hour === data.peakHour.hour;
            const inBand = hour >= activeBand.min && hour <= activeBand.max;
            const pctH = count === 0 ? 5 : Math.max(10, Math.round((count / maxHour) * 100));
            return (
              <div key={hour} aria-hidden="true" className="flex h-full flex-col justify-end">
                <motion.span
                  initial={{ height: '0%' }}
                  animate={{ height: `${pctH}%`, opacity: inBand ? 1 : 0.25 }}
                  transition={{
                    type: 'spring',
                    stiffness: 220,
                    damping: 24,
                    delay: 0.14 + hour * 0.01,
                  }}
                  className={`w-full rounded-t-[2px] ${
                    isPeak
                      ? 'bg-[var(--terracotta)]'
                      : inBand
                        ? 'bg-[var(--forest)]'
                        : 'bg-[var(--ink)]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <div className="flex justify-between text-[11px] font-bold tabular text-[var(--muted-on-light)]">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>23:00</span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 pt-0.5" role="group" aria-label="Pilih rentang waktu">
          {TIME_BANDS.map((band) => {
            const active = band.id === activeBandId;
            return (
              <button
                key={band.id}
                type="button"
                aria-pressed={active}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveBandId(band.id);
                }}
                className={`min-h-[44px] rounded-[4px] border text-[11px] font-bold px-1 transition-colors ${
                  active
                    ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--paper)]'
                    : 'bg-[var(--paper-surface)] border-[var(--paper-border)] text-[var(--ink)] hover:border-[var(--ink)]'
                }`}
              >
                {band.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* 7-Day Weekday Breakdown + Latest Night */}
      <div className="grid grid-cols-1 gap-2.5">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE, delay: 0.2 }}
          className="rounded-[14px] border border-[var(--ink)] bg-[var(--paper-surface)] p-3 text-[var(--ink)] flex flex-col gap-2"
        >
          <div className="flex items-baseline justify-between gap-2 text-xs font-bold">
            <span>Hari paling ramai</span>
            <span className="tabular text-[var(--terracotta-deep)]">
              {data.peakWeekday.full} ({data.peakWeekday.count} pesan, {data.peakWeekday.pct})
            </span>
          </div>

          <div className="grid grid-cols-7 items-end gap-1.5 h-[56px] pt-1">
            {data.weekdays.map((wd, idx) => {
              const barH = wd.count === 0 ? 4 : Math.max(8, Math.round((wd.count / maxWeekday) * 32));
              return (
                <div
                  key={wd.short}
                  className="flex h-full flex-col items-center justify-end gap-0.5"
                >
                  <span className="text-[10px] font-bold tabular text-[var(--ink)]">
                    {wd.count}
                  </span>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: barH }}
                    transition={{ type: 'spring', stiffness: 240, damping: 22, delay: 0.24 + idx * 0.03 }}
                    className={`w-full rounded-t-[3px] ${
                      wd.peak ? 'bg-[var(--terracotta)]' : 'bg-[var(--ink)]'
                    }`}
                  />
                  <span className="text-[10px] font-bold text-[var(--muted-on-light)]">
                    {wd.short}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: EASE, delay: 0.26 }}
          className="rounded-[14px] bg-[var(--ink)] px-3.5 py-3 text-[var(--paper)] flex items-center justify-between gap-3"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--muted-on-dark)] m-0">
              Chat paling malem
            </p>
            <p className="text-xs font-semibold text-[var(--paper)] m-0 mt-0.5 [overflow-wrap:anywhere]">
              {data.latestChat.sender}, {data.latestChat.date}
            </p>
          </div>
          <div className="text-right shrink-0">
            <p className="font-display text-2xl font-black leading-none tabular text-[var(--accent)] m-0">
              {data.latestChat.time}
            </p>
            <p className="text-[11px] text-[var(--muted-on-dark)] m-0 mt-0.5">
              {data.latestChat.lateNightCount === 0
                ? '0 pesan lewat 22:00'
                : `${data.latestChat.lateNightCount} chat begadang`}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
