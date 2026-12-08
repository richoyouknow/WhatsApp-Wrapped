'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type MouseEvent, type TouchEvent } from 'react';
import { exportSlideAsPng } from '@/lib/export-slide-image';
import { downloadSummaryPng } from '@/lib/summary-canvas';
import type { WrappedStats } from '@/lib/whatsapp-parser';
import { RecapDialog } from './RecapDialog';
import { SlideCover } from './slides/SlideCover';
import { SlideDynamicsStarter } from './slides/SlideDynamicsStarter';
import { SlideGeneralStats } from './slides/SlideGeneralStats';
import { SlideHabitsExpressions } from './slides/SlideHabitsExpressions';
import { SlidePeakCalendar } from './slides/SlidePeakCalendar';
import { SlideStreaksAndGaps } from './slides/SlideStreaksAndGaps';
import { SlideTimePatterns } from './slides/SlideTimePatterns';
import { SlideVerdict } from './slides/SlideVerdict';

interface StoryExperienceProps {
  data: WrappedStats;
  availableYears: string[];
  activeYearFilter: string;
  onSelectYear: (year: string) => void;
  onBackToUpload: () => void;
}

interface SlideMeta {
  id: number;
  num: string;
  slug: string;
  label: string;
  counter: string;
  theme: 'ink' | 'light' | 'ochre' | 'forest';
  exportBg: string;
  frameClass: string;
  stageBackdrop: string;
  lightChrome: boolean;
}

const SLIDES: SlideMeta[] = [
  {
    id: 0,
    num: '00',
    slug: 'sampul',
    label: 'Sampul',
    counter: 'Sampul',
    theme: 'ink',
    exportBg: '#141210',
    frameClass: 'bg-[var(--ink)] text-[var(--paper)]',
    stageBackdrop: '#0C0B0A',
    lightChrome: false,
  },
  {
    id: 1,
    num: '01',
    slug: 'statistik-umum',
    label: 'Statistik umum',
    counter: '1 dari 7',
    theme: 'light',
    exportBg: '#F5EFE6',
    frameClass: 'focus-dark bg-[var(--paper)] text-[var(--ink)]',
    stageBackdrop: '#191613',
    lightChrome: true,
  },
  {
    id: 2,
    num: '02',
    slug: 'pola-waktu',
    label: 'Pola jam & hari',
    counter: '2 dari 7',
    theme: 'ochre',
    exportBg: '#D99B26',
    frameClass: 'focus-dark bg-[var(--ochre)] text-[var(--ink)]',
    stageBackdrop: '#1B160D',
    lightChrome: true,
  },
  {
    id: 3,
    num: '03',
    slug: 'rekor-kalender',
    label: 'Rekor tanggal & bulan',
    counter: '3 dari 7',
    theme: 'light',
    exportBg: '#F5EFE6',
    frameClass: 'focus-dark bg-[var(--paper)] text-[var(--ink)]',
    stageBackdrop: '#181412',
    lightChrome: true,
  },
  {
    id: 4,
    num: '04',
    slug: 'dinamika-obrolan',
    label: 'Starter & kecepatan balas',
    counter: '4 dari 7',
    theme: 'ink',
    exportBg: '#141210',
    frameClass: 'bg-[var(--ink)] text-[var(--paper)]',
    stageBackdrop: '#130F0E',
    lightChrome: false,
  },
  {
    id: 5,
    num: '05',
    slug: 'streak-dan-jeda',
    label: 'Streak & jeda terlama',
    counter: '5 dari 7',
    theme: 'forest',
    exportBg: '#184E3B',
    frameClass: 'bg-[var(--forest)] text-[var(--paper)]',
    stageBackdrop: '#0D1914',
    lightChrome: false,
  },
  {
    id: 6,
    num: '06',
    slug: 'kebiasaan-ekspresi',
    label: 'Kata, emoji & double-text',
    counter: '6 dari 7',
    theme: 'light',
    exportBg: '#F5EFE6',
    frameClass: 'focus-dark bg-[var(--paper)] text-[var(--ink)]',
    stageBackdrop: '#171411',
    lightChrome: true,
  },
  {
    id: 7,
    num: '07',
    slug: 'vonis-akhir',
    label: 'Vonis akhir',
    counter: '7 dari 7',
    theme: 'ink',
    exportBg: '#141210',
    frameClass: 'bg-[var(--ink)] text-[var(--paper)]',
    stageBackdrop: '#0D0C0B',
    lightChrome: false,
  },
];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 44 : -44,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -44 : 44,
    opacity: 0,
    scale: 0.985,
  }),
};

export function StoryExperience({
  data,
  availableYears,
  activeYearFilter,
  onSelectYear,
  onBackToUpload,
}: StoryExperienceProps) {
  const reduced = useReducedMotion();
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [navMode, setNavMode] = useState<'tap' | 'scroll'>('tap');
  const [autoPlay, setAutoPlay] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingSummary, setIsExportingSummary] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const [desktopPngNote, setDesktopPngNote] = useState(
    'Unduh slide ini atau kartu ringkasan Story 1080x1920 tanpa tombol UI.'
  );

  const storyCardRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const snapSectionRefs = useRef<(HTMLElement | null)[]>([]);
  const touchStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const feedbackTimerRef = useRef<number | null>(null);

  const activeMeta = SLIDES[slideIndex];

  const showTransientFeedback = useCallback((message: string) => {
    setExportFeedback(message);
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setExportFeedback(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const goTo = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, nextIdx));
      if (navMode === 'scroll') {
        const targetEl = snapSectionRefs.current[clamped];
        if (targetEl) {
          targetEl.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            block: 'start',
          });
        }
        setSlideIndex(clamped);
        return;
      }

      setSlideIndex((prev) => {
        if (clamped !== prev) {
          setDirection(clamped > prev ? 1 : -1);
        }
        return clamped;
      });
      if (stageRef.current) {
        stageRef.current.scrollTop = 0;
      }
    },
    [navMode, reduced]
  );

  const goNext = useCallback(() => {
    if (slideIndex < SLIDES.length - 1) goTo(slideIndex + 1);
  }, [slideIndex, goTo]);

  const goPrev = useCallback(() => {
    if (slideIndex > 0) goTo(slideIndex - 1);
  }, [slideIndex, goTo]);

  /* Synchronize scroll-snap sections with active slide indicator */
  useEffect(() => {
    if (navMode !== 'scroll') return;
    const container = stageRef.current;
    if (!container) return;

    const targetStart = snapSectionRefs.current[slideIndex];
    if (targetStart) {
      targetStart.scrollIntoView({ behavior: 'auto', block: 'start' });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-snap-index'));
            if (!Number.isNaN(idx)) {
              setSlideIndex(idx);
            }
          }
        });
      },
      { root: container, threshold: 0.55 }
    );

    snapSectionRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navMode]);

  /* Autoplay timer (active only in tap mode) */
  useEffect(() => {
    if (navMode !== 'tap' || !autoPlay || reduced || recapOpen || isExporting) return;
    if (slideIndex >= SLIDES.length - 1) {
      setAutoPlay(false);
      return;
    }
    const timer = window.setTimeout(() => {
      goTo(slideIndex + 1);
    }, 7000);
    return () => window.clearTimeout(timer);
  }, [navMode, autoPlay, slideIndex, reduced, recapOpen, isExporting, goTo]);

  /* Keyboard navigation */
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (recapOpen) return;
      if (ev.target instanceof HTMLElement && ev.target.closest('input, textarea, select')) return;
      if (ev.key === 'ArrowRight' || (navMode === 'scroll' && ev.key === 'ArrowDown')) {
        ev.preventDefault();
        goNext();
      } else if (ev.key === 'ArrowLeft' || (navMode === 'scroll' && ev.key === 'ArrowUp')) {
        ev.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recapOpen, navMode, goNext, goPrev]);

  /* Tap left/right on story stage in tap mode */
  const handleStageClick = (ev: MouseEvent<HTMLElement>) => {
    if (navMode !== 'tap') return;
    const target = ev.target as HTMLElement;
    if (target.closest('button, a, input, label, select')) return;
    const rect = ev.currentTarget.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    if (x < rect.width * 0.34) goPrev();
    else goNext();
  };

  /* Swipe gestures on mobile in tap mode */
  const handleTouchStart = (ev: TouchEvent<HTMLElement>) => {
    if (navMode !== 'tap' || ev.touches.length !== 1) return;
    touchStart.current = { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
  };

  const handleTouchEnd = (ev: TouchEvent<HTMLElement>) => {
    if (navMode !== 'tap' || ev.changedTouches.length !== 1) return;
    const dx = ev.changedTouches[0].clientX - touchStart.current.x;
    const dy = ev.changedTouches[0].clientY - touchStart.current.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const toggleNavMode = () => {
    setAutoPlay(false);
    setNavMode((prev) => (prev === 'tap' ? 'scroll' : 'tap'));
  };

  const handleExportCurrentSlide = async () => {
    if (isExporting) return;
    const target =
      navMode === 'scroll' ? snapSectionRefs.current[slideIndex] : storyCardRef.current;
    if (!target) return;

    setAutoPlay(false);
    setIsExporting(true);
    const filename = `whatsapp-wrapped-slide-${activeMeta.num}-${activeMeta.slug}.png`;

    try {
      await exportSlideAsPng({
        element: target,
        filename,
        backgroundColor: activeMeta.exportBg,
        pixelRatio: 3,
      });
      showTransientFeedback(`Slide ${activeMeta.num} tersimpan (${filename})`);
      setDesktopPngNote(`Slide ${activeMeta.num} berhasil diunduh sebagai PNG tajam.`);
    } catch {
      showTransientFeedback('Gagal menyimpan slide. Coba ulangi beberapa detik lagi.');
      setDesktopPngNote('Gagal merender gambar slide. Silakan coba lagi.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDesktopSummaryPng = async () => {
    if (isExportingSummary) return;
    setIsExportingSummary(true);
    setDesktopPngNote('Sedang menyiapkan poster ringkasan 1080x1920...');
    try {
      await downloadSummaryPng(data);
      setDesktopPngNote('Poster ringkasan PNG 1080x1920 berhasil diunduh.');
    } catch {
      setDesktopPngNote('Gagal menyimpan poster ringkasan. Silakan coba lagi.');
    } finally {
      setIsExportingSummary(false);
    }
  };

  const getDesktopInsight = () => {
    switch (slideIndex) {
      case 0:
        return `${data.totalMessages.toLocaleString('id-ID')} pesan dan ${data.totalWords.toLocaleString('id-ID')} kata dalam ${data.activeDays} hari aktif siap ditelusuri.`;
      case 1:
        return `Total ${data.totalMessages.toLocaleString('id-ID')} pesan, ${data.totalMedia.toLocaleString('id-ID')} media, dan ${data.totalLinks.toLocaleString('id-ID')} link terdeteksi di arsip ini.`;
      case 2:
        return `Puncak jam aktif ada di ${String(data.peakHour.hour).padStart(2, '0')}:00 dan hari tersibuk adalah ${data.peakWeekday.full}.`;
      case 3:
        return `Tanggal ${data.peakDate.fullLabel} mencetak rekor ${data.peakDate.count} pesan dalam sehari.`;
      case 4:
        return `${data.starterLeader.sender} paling sering memulai chat harian (${data.starterLeader.pctDays}), dengan median balas ${data.responseStats.medianReplyMin} menit.`;
      case 5:
        return `Rekor streak terpanjang bertahan ${data.longestStreak.days} hari berturut-turut, sedangkan jeda terlama mencapai ${data.longestGap.shortLabel}.`;
      case 6:
        return `Pesan terpanjang mencapai ${data.longestMessage.wordCount} kata oleh ${data.longestMessage.sender}, dan double-text dipimpin ${data.doubleText.leader} (${data.doubleText.leaderCount}x).`;
      case 7:
        return `Vonis ${data.bucin.winner} dihitung murni dari 6 indikator angka tanpa menampilkan isi chat.`;
      default:
        return '';
    }
  };

  const renderSlideBody = (id: number) => {
    switch (id) {
      case 0:
        return (
          <SlideCover
            data={data}
            availableYears={availableYears}
            activeYearFilter={activeYearFilter}
            onSelectYear={onSelectYear}
            onStart={() => goTo(1)}
          />
        );
      case 1:
        return <SlideGeneralStats data={data} />;
      case 2:
        return <SlideTimePatterns data={data} />;
      case 3:
        return <SlidePeakCalendar data={data} />;
      case 4:
        return <SlideDynamicsStarter data={data} />;
      case 5:
        return <SlideStreaksAndGaps data={data} />;
      case 6:
        return <SlideHabitsExpressions data={data} />;
      case 7:
        return (
          <SlideVerdict
            data={data}
            onReplay={() => goTo(0)}
            onOpenRecap={() => {
              setAutoPlay(false);
              setRecapOpen(true);
            }}
          />
        );
      default:
        return null;
    }
  };

  const chromeBtnBase =
    'min-h-[44px] rounded-full px-3 text-xs font-bold border whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 transition-colors';

  const chromeBtnIdle = activeMeta.lightChrome
    ? 'border-[rgba(20,18,16,0.35)] text-[var(--ink)] hover:bg-[rgba(20,18,16,0.08)]'
    : 'border-[rgba(245,239,230,0.35)] text-[var(--paper)] hover:bg-[rgba(245,239,230,0.14)]';

  const chromeBtnActive = activeMeta.lightChrome
    ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--paper)]'
    : 'bg-[var(--accent)] border-[var(--accent)] text-[var(--ink)]';

  return (
    <motion.div
      key="story-experience"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, backgroundColor: activeMeta.stageBackdrop }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-[100dvh] w-full overflow-x-hidden flex flex-col sm:items-center sm:justify-center sm:p-5 lg:px-8 lg:py-6"
    >
      <div className="w-full flex-1 sm:flex-none lg:max-w-[1260px] flex flex-col lg:grid lg:grid-cols-[268px_minmax(0,1fr)_268px] lg:gap-7 lg:items-center">
        {/* LEFT COLUMN (Desktop >= 1024px): Chapter Navigator */}
        <aside
          className="hidden lg:flex flex-col gap-4 text-[var(--paper)] max-h-[calc(100dvh-48px)] overflow-y-auto no-scrollbar"
          aria-label="Daftar slide WhatsApp Wrapped"
        >
          <div className="space-y-1">
            <p className="font-display text-2xl font-bold leading-tight m-0">WhatsApp Wrapped</p>
            <p className="text-sm text-[var(--muted-on-dark)] m-0 leading-snug [overflow-wrap:anywhere]">
              {data.isGroup
                ? `${data.participantCount} peserta (${data.p1}, ${data.p2}, ...)`
                : `${data.p1} & ${data.p2}`}
              <span className="block text-xs mt-1">{data.periodLabel}</span>
            </p>
          </div>

          <nav aria-label="Navigasi bab cerita">
            <ol className="list-none m-0 p-0 flex flex-col gap-1">
              {SLIDES.map((s) => {
                const isCurrent = s.id === slideIndex;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => goTo(s.id)}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`relative w-full min-h-[44px] rounded-[12px] px-3 py-2 flex items-center gap-3 text-left text-sm transition-colors ${
                        isCurrent
                          ? 'text-[var(--paper)] font-bold'
                          : 'text-[var(--muted-on-dark)] font-medium hover:text-[var(--paper)] hover:bg-[rgba(245,239,230,0.06)]'
                      }`}
                    >
                      {isCurrent && (
                        <motion.span
                          layoutId="activeChapterRail"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-[12px] border border-[var(--accent)] bg-[var(--ink-surface)]"
                        />
                      )}
                      <span
                        className={`relative z-10 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] text-xs font-bold tabular ${
                          isCurrent
                            ? 'bg-[var(--accent)] text-[var(--ink)]'
                            : 'bg-[#2B2723] text-[var(--paper)]'
                        }`}
                      >
                        {s.num}
                      </span>
                      <span className="relative z-10 truncate">{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <button
            type="button"
            onClick={onBackToUpload}
            className="min-h-[44px] rounded-full border border-[var(--paper)] px-4 text-sm font-bold text-[var(--paper)] hover:bg-[rgba(245,239,230,0.12)] transition-colors shrink-0"
          >
            Ganti file chat lain
          </button>
        </aside>

        {/* CENTER STAGE: Phone Edge-to-Edge / Tablet & Desktop Framed Card (max 460px) */}
        <div className="flex-1 sm:flex-none w-full flex items-center justify-center sm:gap-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={goPrev}
            disabled={slideIndex === 0}
            aria-label="Slide sebelumnya"
            className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[rgba(245,239,230,0.35)] bg-[var(--ink-surface)] text-[var(--paper)] hover:border-[var(--paper)] disabled:opacity-30"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M12.5 4.5L7 10L12.5 15.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.button>

          {/* The Story Card (captured cleanly by html-to-image on slide export) */}
          <div
            ref={storyCardRef}
            className={`zine-grain relative flex-1 sm:flex-none w-full sm:max-w-[460px] lg:max-w-[460px] min-h-[100dvh] sm:min-h-0 sm:h-[min(860px,calc(100dvh-40px))] sm:rounded-[28px] sm:border sm:border-[var(--ink-border)] sm:shadow-[0_28px_72px_rgba(0,0,0,0.62)] flex flex-col overflow-hidden transition-colors duration-300 ${activeMeta.frameClass}`}
          >
            {/* Header: Progress Bar + Clean 2-Row Layout (no squeezed/wrapped counter) */}
            <header className="relative z-20 shrink-0 px-4 pt-[calc(12px+env(safe-area-inset-top,0px))] pb-2 flex flex-col gap-2">
              <div
                data-export-ignore="true"
                className="grid grid-cols-8 gap-1 w-full"
                aria-hidden="true"
              >
                {SLIDES.map((s) => {
                  const done = s.id < slideIndex;
                  const active = s.id === slideIndex;
                  const trackBg = activeMeta.lightChrome
                    ? 'bg-[rgba(20,18,16,0.2)]'
                    : 'bg-[rgba(245,239,230,0.24)]';
                  const fillBg = activeMeta.lightChrome ? 'bg-[var(--ink)]' : 'bg-[var(--paper)]';
                  return (
                    <div key={s.id} className={`h-1 rounded-full overflow-hidden ${trackBg}`}>
                      {done && <div className={`h-full w-full ${fillBg}`} />}
                      {active && (
                        <div
                          key={`${slideIndex}-${autoPlay}-${navMode}`}
                          className={`h-full w-full ${fillBg} ${
                            navMode === 'tap' && autoPlay && slideIndex < SLIDES.length - 1
                              ? 'progress-playing'
                              : ''
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Row 1: Brand Title Left + Unbreakable Slide Indicator Right (kept in exported PNG) */}
              <div className="flex items-center justify-between gap-3">
                <span className="font-display font-bold text-[15px] tracking-[-0.01em] whitespace-nowrap truncate">
                  Wrapped {data.yearDisplay}
                </span>
                <span
                  className={`text-xs font-bold tabular whitespace-nowrap shrink-0 ${
                    activeMeta.theme === 'light'
                      ? 'text-[var(--muted-on-light)]'
                      : activeMeta.theme === 'ochre'
                        ? 'text-[var(--ochre-ink)]'
                        : activeMeta.theme === 'forest'
                          ? 'text-[var(--forest-soft)]'
                          : 'text-[var(--muted-on-dark)]'
                  }`}
                  aria-live="polite"
                >
                  {activeMeta.counter}
                </span>
              </div>

              {/* Row 2: Action Controls (auto-hidden when exporting PNG) */}
              <div
                data-export-ignore="true"
                className="flex items-center justify-between gap-1.5 overflow-x-auto no-scrollbar"
              >
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-pressed={navMode === 'scroll'}
                    aria-label={
                      navMode === 'scroll'
                        ? 'Ganti ke mode tap slide'
                        : 'Ganti ke mode gulir vertikal'
                    }
                    onClick={toggleNavMode}
                    className={`${chromeBtnBase} ${navMode === 'scroll' ? chromeBtnActive : chromeBtnIdle}`}
                  >
                    {navMode === 'scroll' ? 'Tap' : 'Gulir'}
                  </button>

                  {navMode === 'tap' && (
                    <button
                      type="button"
                      aria-pressed={autoPlay}
                      aria-label={
                        autoPlay ? 'Jeda ganti slide otomatis' : 'Nyalakan ganti slide otomatis'
                      }
                      onClick={() => setAutoPlay((v) => !v)}
                      className={`${chromeBtnBase} ${autoPlay ? chromeBtnActive : chromeBtnIdle}`}
                    >
                      {autoPlay ? 'Jeda' : 'Auto'}
                    </button>
                  )}

                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => {
                      setAutoPlay(false);
                      setRecapOpen(true);
                    }}
                    className={`${chromeBtnBase} ${chromeBtnIdle}`}
                  >
                    Ringkasan
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleExportCurrentSlide}
                  disabled={isExporting}
                  aria-label={`Simpan slide ${activeMeta.num} sebagai gambar PNG`}
                  className={`${chromeBtnBase} ${
                    activeMeta.lightChrome
                      ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--paper)] hover:opacity-90'
                      : 'bg-[var(--accent)] border-[var(--accent)] text-[var(--ink)] hover:brightness-95'
                  }`}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <path
                      d="M8 2.25V10.25M8 10.25L4.75 7M8 10.25L11.25 7M2.75 12.75H13.25"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{isExporting ? 'Menyimpan...' : 'Simpan Slide'}</span>
                </button>
              </div>
            </header>

            {/* Transient Save Feedback Banner (ignored during export) */}
            <AnimatePresence>
              {exportFeedback && (
                <motion.div
                  data-export-ignore="true"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  role="status"
                  aria-live="polite"
                  className="mx-4 mb-1 rounded-[8px] bg-[var(--ink)] border border-[var(--accent)] px-3 py-2 text-xs font-bold text-[var(--accent)] text-center z-30"
                >
                  {exportFeedback}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stage: Tap Slide Mode OR Vertical Scroll-Snap Mode */}
            {navMode === 'tap' ? (
              <main
                ref={stageRef}
                onClick={handleStageClick}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                aria-label="Slide WhatsApp Wrapped"
                className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden no-scrollbar px-5 pt-2 pb-5 flex flex-col"
              >
                <AnimatePresence mode="wait" custom={direction} initial={false}>
                  <motion.section
                    key={`${slideIndex}-${activeYearFilter}`}
                    custom={direction}
                    variants={reduced ? undefined : slideVariants}
                    initial={reduced ? { opacity: 0 } : 'enter'}
                    animate={reduced ? { opacity: 1 } : 'center'}
                    exit={reduced ? { opacity: 0 } : 'exit'}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    aria-label={`Slide ${activeMeta.num}: ${activeMeta.label}`}
                    className="flex flex-1 flex-col min-h-full"
                  >
                    {renderSlideBody(slideIndex)}
                  </motion.section>
                </AnimatePresence>
              </main>
            ) : (
              <main
                ref={stageRef}
                aria-label="Slide WhatsApp Wrapped mode gulir vertikal"
                className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden no-scrollbar snap-y snap-mandatory scroll-smooth-safe flex flex-col"
              >
                {SLIDES.map((s) => (
                  <section
                    key={`${s.id}-${activeYearFilter}`}
                    ref={(el) => {
                      snapSectionRefs.current[s.id] = el;
                    }}
                    data-snap-index={s.id}
                    aria-label={`Slide ${s.num}: ${s.label}`}
                    className={`snap-start snap-always min-h-full shrink-0 px-5 py-4 flex flex-col ${s.frameClass}`}
                  >
                    {renderSlideBody(s.id)}
                  </section>
                ))}
              </main>
            )}

            {/* Bottom Controls (auto-hidden when exporting PNG) */}
            <footer
              data-export-ignore="true"
              className={`relative z-20 shrink-0 px-4 pt-2.5 pb-[calc(12px+env(safe-area-inset-bottom,0px))] flex items-center justify-between gap-2.5 border-t ${
                activeMeta.lightChrome
                  ? 'border-[rgba(20,18,16,0.16)]'
                  : 'border-[rgba(245,239,230,0.16)]'
              }`}
            >
              <button
                type="button"
                onClick={goPrev}
                disabled={slideIndex === 0}
                aria-label="Slide sebelumnya"
                className={`min-h-[44px] min-w-[88px] rounded-full px-4 text-sm font-bold border whitespace-nowrap shrink-0 transition-transform active:scale-95 disabled:opacity-40 ${
                  activeMeta.lightChrome
                    ? 'border-[rgba(20,18,16,0.45)] text-[var(--ink)] hover:bg-[rgba(20,18,16,0.08)]'
                    : 'border-[rgba(245,239,230,0.4)] text-[var(--paper)] hover:bg-[rgba(245,239,230,0.14)]'
                }`}
              >
                Balik
              </button>

              <p
                className={`text-xs font-semibold text-center m-0 ${
                  activeMeta.theme === 'light'
                    ? 'text-[var(--muted-on-light)]'
                    : activeMeta.theme === 'ochre'
                      ? 'text-[var(--ochre-ink)]'
                      : activeMeta.theme === 'forest'
                        ? 'text-[var(--forest-soft)]'
                        : 'text-[var(--muted-on-dark)]'
                }`}
              >
                {navMode === 'scroll'
                  ? 'Gulir ke bawah'
                  : slideIndex === SLIDES.length - 1
                    ? 'Semua angka selesai'
                    : 'Tap layar untuk lanjut'}
              </p>

              <button
                type="button"
                onClick={goNext}
                disabled={slideIndex === SLIDES.length - 1}
                aria-label="Slide berikutnya"
                className={`min-h-[44px] min-w-[88px] rounded-full px-4 text-sm font-bold whitespace-nowrap shrink-0 transition-transform active:scale-95 disabled:opacity-40 ${
                  activeMeta.lightChrome
                    ? 'bg-[var(--ink)] text-[var(--paper)] hover:opacity-90'
                    : 'bg-[var(--paper)] text-[var(--ink)] hover:opacity-90'
                }`}
              >
                {slideIndex === SLIDES.length - 1 ? 'Selesai' : 'Lanjut'}
              </button>
            </footer>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={goNext}
            disabled={slideIndex === SLIDES.length - 1}
            aria-label="Slide berikutnya"
            className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[rgba(245,239,230,0.35)] bg-[var(--ink-surface)] text-[var(--paper)] hover:border-[var(--paper)] disabled:opacity-30"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M7.5 4.5L13 10L7.5 15.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.button>
        </div>

        {/* RIGHT COLUMN (Desktop >= 1024px): Live Context & Export Panel */}
        <aside
          className="hidden lg:flex flex-col gap-4 text-[var(--paper)]"
          aria-label="Aksi cepat dan catatan bab"
        >
          <div className="rounded-[16px] border border-[var(--ink-border)] bg-[var(--ink-surface)] p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--accent)] m-0">
              Bab {activeMeta.num}
            </p>
            <p className="font-display text-lg font-bold text-[var(--paper)] m-0">
              {activeMeta.label}
            </p>
            <p className="text-xs leading-relaxed text-[var(--muted-on-dark)] m-0">
              {getDesktopInsight()}
            </p>
          </div>

          <div className="rounded-[16px] border border-[var(--ink-border)] bg-[var(--ink-surface)] p-4 flex flex-col gap-2.5">
            <p className="text-xs font-bold text-[var(--paper)] m-0">Bagikan hasil rekap</p>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleExportCurrentSlide}
              disabled={isExporting}
              className="w-full min-h-[44px] rounded-full bg-[var(--accent)] px-4 text-xs font-extrabold text-[var(--ink)] hover:brightness-95 inline-flex items-center justify-center gap-1.5"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 2.25V10.25M8 10.25L4.75 7M8 10.25L11.25 7M2.75 12.75H13.25"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{isExporting ? 'Menyimpan slide...' : `Simpan Slide ${activeMeta.num} (PNG)`}</span>
            </motion.button>
            <button
              type="button"
              disabled={isExportingSummary}
              onClick={handleDesktopSummaryPng}
              className="w-full min-h-[44px] rounded-full border border-[var(--paper)] bg-transparent px-4 text-xs font-bold text-[var(--paper)] hover:bg-[rgba(245,239,230,0.1)] disabled:opacity-50"
            >
              {isExportingSummary ? 'Menyimpan ringkasan...' : 'Simpan ringkasan (1080x1920)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setRecapOpen(true);
              }}
              className="w-full min-h-[44px] rounded-full border border-[var(--ink-border)] bg-[var(--ink)] px-4 text-xs font-bold text-[var(--paper)] hover:border-[var(--paper)]"
            >
              Lihat ringkasan angka
            </button>
            <p className="text-[11px] leading-relaxed text-[var(--muted-on-dark)] m-0" aria-live="polite">
              {desktopPngNote}
            </p>
          </div>

          <div className="border-t border-[var(--ink-border)] pt-3 text-xs text-[var(--muted-on-dark)] space-y-1">
            <p className="font-bold text-[var(--paper)] m-0">Pintasan keyboard</p>
            <p className="m-0">Panah kiri / kanan: pindah slide</p>
            <p className="m-0">Esc: tutup ringkasan angka</p>
          </div>
        </aside>
      </div>

      <RecapDialog
        open={recapOpen}
        data={data}
        onClose={() => setRecapOpen(false)}
        onUploadAnother={() => {
          setRecapOpen(false);
          onBackToUpload();
        }}
      />
    </motion.div>
  );
}
