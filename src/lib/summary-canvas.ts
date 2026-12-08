import { loadWhatsAppEmojiImage } from './whatsapp-emoji';
import { formatPct, type WrappedStats } from './whatsapp-parser';

function traceRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

const CANVAS_EMOJI_RE =
  /((?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[#*0-9]\uFE0F?\u20E3)|(?:\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]?(?:\u200D\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]?)*))/gu;

function extractEmojisFromStrings(texts: string[]): string[] {
  const found = new Set<string>();
  for (const t of texts) {
    if (!t) continue;
    const matches = t.match(CANVAS_EMOJI_RE);
    if (matches) {
      for (const m of matches) found.add(m);
    }
  }
  return Array.from(found);
}

function fitTextFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: number,
  family: string
): { font: string; size: number } {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  return { font: ctx.font, size };
}

function splitRichParts(text: string): { value: string; isEmoji: boolean }[] {
  const parts = text.split(CANVAS_EMOJI_RE);
  const out: { value: string; isEmoji: boolean }[] = [];
  for (let idx = 0; idx < parts.length; idx++) {
    const part = parts[idx];
    if (!part) continue;
    out.push({ value: part, isEmoji: idx % 2 === 1 });
  }
  return out;
}

function measureRichText(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
  fontSize: number
): number {
  ctx.font = font;
  const emojiSize = Math.round(fontSize * 0.92);
  let width = 0;
  for (const part of splitRichParts(text)) {
    if (part.isEmoji) {
      width += emojiSize + 2;
    } else {
      width += ctx.measureText(part.value).width;
    }
  }
  return width;
}

function fitRichTextFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: number,
  family: string
): { font: string; size: number } {
  let size = startSize;
  while (size > minSize) {
    const font = `${weight} ${size}px ${family}`;
    if (measureRichText(ctx, text, font, size) <= maxWidth) {
      ctx.font = font;
      return { font, size };
    }
    size -= 2;
  }
  const font = `${weight} ${size}px ${family}`;
  ctx.font = font;
  return { font, size };
}

function drawRichText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  fontSize: number,
  color: string,
  emojiMap: Map<string, HTMLImageElement | null>
): void {
  ctx.font = font;
  ctx.fillStyle = color;
  const emojiSize = Math.round(fontSize * 0.92);
  const emojiTop = Math.round(y - fontSize * 0.78);
  let cursorX = x;

  for (const part of splitRichParts(text)) {
    if (part.isEmoji) {
      drawEmojiOrFallback(
        ctx,
        part.value,
        emojiMap.get(part.value) ?? null,
        cursorX + 1,
        emojiTop,
        emojiSize
      );
      cursorX += emojiSize + 2;
    } else {
      ctx.fillStyle = color;
      ctx.fillText(part.value, cursorX, y);
      cursorX += ctx.measureText(part.value).width;
    }
  }
}

function drawEmojiOrFallback(
  ctx: CanvasRenderingContext2D,
  emoji: string,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  size: number
): void {
  if (img) {
    ctx.drawImage(img, x, y, size, size);
    return;
  }
  ctx.save();
  ctx.font = `${Math.round(size * 0.85)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  ctx.textBaseline = 'top';
  ctx.fillText(emoji, x, y + 2);
  ctx.restore();
}

function drawSubtleGrain(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(245, 239, 230, 0.032)';
  /* Deterministic editorial print stipple (fast, crisp, zero randomness flicker) */
  for (let y = 18; y < height; y += 36) {
    for (let x = (y % 72 === 0 ? 18 : 36); x < width; x += 48) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.restore();
}

function triggerCanvasDownload(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 2500);
        resolve();
        return;
      }
      const link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL('image/png');
      link.click();
      resolve();
    }, 'image/png');
  });
}

export async function downloadSummaryPng(d: WrappedStats): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      /* Continue with fallback fonts */
    }
  }

  /* Preload WhatsApp/Apple-style PNG emojis (including any inside contact names) */
  const topEmojis = d.topEmojisOverall.slice(0, 5);
  const embeddedEmojis = extractEmojisFromStrings([
    d.p1,
    d.p2,
    d.starterLeader.sender,
    d.doubleText.leader,
    d.bucin.verdictTitle,
    d.bucin.defenseName,
    ...d.senderShares.map((s) => s.sender),
  ]);
  const emojisToLoad = Array.from(
    new Set([...topEmojis.map(([em]) => em), ...embeddedEmojis, '⚖️', '🫡'])
  );
  const loadedEntries = await Promise.all(
    emojisToLoad.map(async (em) => [em, await loadWhatsAppEmojiImage(em)] as const)
  );
  const emojiImages = new Map<string, HTMLImageElement | null>(loadedEntries);

  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const DISPLAY = 'Fraunces, Georgia, serif';
  const SANS = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

  /* ============================================================
     1. EDITORIAL POSTER CANVAS BACKGROUND
     ============================================================ */
  ctx.fillStyle = '#141210';
  ctx.fillRect(0, 0, W, H);
  drawSubtleGrain(ctx, W, H);

  /* Decorative architectural corner ribbon in top-right (Forest + Chartreuse line) */
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(W - 260, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, 240);
  ctx.closePath();
  ctx.fillStyle = '#184E3B';
  ctx.fill();
  ctx.restore();

  /* ============================================================
     2. TOP MASTHEAD (Clean, without 1-on-1 tag)
     ============================================================ */
  const padX = 64;
  const contentW = W - padX * 2; // 952

  ctx.fillStyle = '#C7F25A';
  traceRoundRect(ctx, padX, 74, 88, 8, 4);
  ctx.fill();

  ctx.fillStyle = '#C2B9AE';
  ctx.font = `800 26px ${SANS}`;
  ctx.fillText(`WHATSAPP WRAPPED ${d.yearDisplay}`, padX, 134);

  /* Active days pill on top right */
  const daysPillText = `${d.activeDays} HARI AKTIF`;
  ctx.font = `800 22px ${SANS}`;
  const daysPillW = Math.round(ctx.measureText(daysPillText).width + 44);
  traceRoundRect(ctx, W - padX - daysPillW, 96, daysPillW, 50, 25);
  ctx.fillStyle = '#C7F25A';
  ctx.fill();
  ctx.fillStyle = '#141210';
  ctx.fillText(daysPillText, W - padX - daysPillW + 22, 129);

  /* Hero Couple / Group Title */
  const titleText = d.isGroup
    ? `${d.p1}, ${d.p2} & ${d.participantCount - 2} lain`
    : `${d.p1} & ${d.p2}`;
  const titleFont = fitRichTextFont(ctx, titleText, contentW, 82, 42, 900, DISPLAY);
  drawRichText(ctx, titleText, padX, 232, titleFont.font, titleFont.size, '#F5EFE6', emojiImages);

  ctx.fillStyle = '#C2B9AE';
  fitTextFont(ctx, d.periodLabel, contentW, 26, 18, 600, SANS);
  ctx.fillText(d.periodLabel, padX, 282);

  /* ============================================================
     3. HERO WARM PAPER CUTOUT SLAB: VOLUME + TUG-OF-WAR BAR
     ============================================================ */
  const heroY = 326;
  const heroH = 352;
  traceRoundRect(ctx, padX, heroY, contentW, heroH, 34);
  ctx.fillStyle = '#F5EFE6';
  ctx.fill();

  /* Top row inside paper slab */
  ctx.fillStyle = '#4A453F';
  ctx.font = `800 22px ${SANS}`;
  ctx.fillText('TOTAL OBROLAN', padX + 44, heroY + 56);

  /* Left column (strictly bounded to max 416px so it never touches right metrics) */
  const leftZoneX = padX + 42;
  const leftZoneMaxW = 416;
  const totalStr = d.totalMessages.toLocaleString('id-ID');
  let numSize = 118;
  let numWidth = 0;
  let pesanWidth = 0;
  while (numSize > 56) {
    ctx.font = `900 ${numSize}px ${DISPLAY}`;
    numWidth = ctx.measureText(totalStr).width;
    ctx.font = `700 26px ${SANS}`;
    pesanWidth = ctx.measureText('pesan').width;
    if (numWidth + 14 + pesanWidth <= leftZoneMaxW) break;
    numSize -= 2;
  }

  ctx.fillStyle = '#141210';
  ctx.font = `900 ${numSize}px ${DISPLAY}`;
  ctx.fillText(totalStr, leftZoneX, heroY + 172);

  ctx.fillStyle = '#4A453F';
  ctx.font = `700 26px ${SANS}`;
  ctx.fillText('pesan', leftZoneX + numWidth + 14, heroY + 170);

  /* Right metrics stack inside paper slab (strictly bounded to 412px, guaranteed 36px+ gutter) */
  const rightColX = padX + contentW - 44;
  const rightZoneMaxW = 412;
  const wordsSummary = `${d.totalWords.toLocaleString('id-ID')} kata`;
  const metaSummary = `${d.totalMedia.toLocaleString('id-ID')} media  •  ${d.totalLinks.toLocaleString('id-ID')} link  •  ${d.avgWordsPerMessage} kata/psn`;

  ctx.textAlign = 'right';
  ctx.fillStyle = '#144232';
  fitTextFont(ctx, wordsSummary, rightZoneMaxW, 44, 24, 900, DISPLAY);
  ctx.fillText(wordsSummary, rightColX, heroY + 116);

  ctx.fillStyle = '#4A453F';
  fitTextFont(ctx, metaSummary, rightZoneMaxW, 22, 15, 700, SANS);
  ctx.fillText(metaSummary, rightColX, heroY + 168);
  ctx.textAlign = 'left';

  /* Divider line */
  ctx.strokeStyle = '#CFC3B2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX + 44, heroY + 206);
  ctx.lineTo(padX + contentW - 44, heroY + 206);
  ctx.stroke();

  /* Proportion bar (1-on-1 Tug-of-War OR Group Top 3) */
  const barX = padX + 44;
  const barW = contentW - 88;
  const barY = heroY + 266;
  const barH = 52;

  if (!d.isGroup) {
    const p1Pct = d.pct[d.p1];
    const p2Pct = d.pct[d.p2];
    const p1W = Math.max(120, Math.min(barW - 120, Math.round((p1Pct / 100) * barW)));
    const p2W = barW - p1W;

    /* Labels above bar with emoji PNG support and clean max-width separation */
    const p1Label = `${d.p1} (${d.counts[d.p1].toLocaleString('id-ID')})`;
    const p2Label = `${d.p2} (${d.counts[d.p2].toLocaleString('id-ID')})`;
    const labelHalfMaxW = Math.floor((barW - 24) / 2);

    const p1Font = fitRichTextFont(ctx, p1Label, labelHalfMaxW, 24, 15, 800, SANS);
    drawRichText(ctx, p1Label, barX, barY - 16, p1Font.font, p1Font.size, '#144232', emojiImages);

    const p2Font = fitRichTextFont(ctx, p2Label, labelHalfMaxW, 24, 15, 800, SANS);
    const p2LabelW = measureRichText(ctx, p2Label, p2Font.font, p2Font.size);
    drawRichText(
      ctx,
      p2Label,
      barX + barW - p2LabelW,
      barY - 16,
      p2Font.font,
      p2Font.size,
      '#A3301E',
      emojiImages
    );

    /* Clipped rounded bar */
    ctx.save();
    traceRoundRect(ctx, barX, barY, barW, barH, 16);
    ctx.clip();

    ctx.fillStyle = '#184E3B';
    ctx.fillRect(barX, barY, p1W, barH);
    ctx.fillStyle = '#B83B28';
    ctx.fillRect(barX + p1W, barY, p2W, barH);

    /* Crisp separator notch */
    ctx.fillStyle = '#F5EFE6';
    ctx.fillRect(barX + p1W - 2, barY, 4, barH);

    ctx.fillStyle = '#F5EFE6';
    ctx.font = `800 24px ${SANS}`;
    ctx.textAlign = 'center';
    if (p1W >= 130) ctx.fillText(formatPct(p1Pct), barX + p1W / 2, barY + 34);
    if (p2W >= 130) ctx.fillText(formatPct(p2Pct), barX + p1W + p2W / 2, barY + 34);
    ctx.textAlign = 'left';
    ctx.restore();
  } else {
    const top3 = d.senderShares.slice(0, 3);
    const colors = ['#184E3B', '#B83B28', '#141210'];
    const labelsText = top3
      .map((s, idx) => `${idx + 1}. ${s.sender} (${formatPct(s.pct)})`)
      .join('   •   ');
    ctx.fillStyle = '#141210';
    ctx.font = `800 22px ${SANS}`;
    ctx.fillText(labelsText, barX, barY - 16, barW);

    ctx.save();
    traceRoundRect(ctx, barX, barY, barW, barH, 16);
    ctx.clip();
    let curX = barX;
    top3.forEach((s, idx) => {
      const segW = Math.max(40, Math.round((s.pct / 100) * barW));
      ctx.fillStyle = colors[idx];
      ctx.fillRect(curX, barY, segW, barH);
      curX += segW;
    });
    if (curX < barX + barW) {
      ctx.fillStyle = '#CFC3B2';
      ctx.fillRect(curX, barY, barX + barW - curX, barH);
    }
    ctx.restore();
  }

  /* ============================================================
     4. ASYMMETRIC 2-COLUMN EDITORIAL STAGE
        Left: Tall Sunlit Ochre Card + Real 24-Hour Bar Histogram
        Right: Stacked Deep Forest (Streak/Gap) + Ink Surface (Style)
     ============================================================ */
  const stageY = 706;
  const stageH = 492;
  const colGap = 24;
  const leftW = 476;
  const rightW = contentW - leftW - colGap; // 452
  const rightX = padX + leftW + colGap;

  /* LEFT: Sunlit Ochre Time Pattern Card */
  traceRoundRect(ctx, padX, stageY, leftW, stageH, 32);
  ctx.fillStyle = '#D99B26';
  ctx.fill();

  ctx.fillStyle = '#2B1F09';
  ctx.font = `800 22px ${SANS}`;
  ctx.fillText('POLA WAKTU', padX + 36, stageY + 54);

  const ph = `${String(d.peakHour.hour).padStart(2, '0')}:00`;
  const peakPill = `${d.peakHour.count.toLocaleString('id-ID')} psn (${d.peakHour.pct})`;
  const pillFit = fitTextFont(ctx, peakPill, 210, 20, 15, 800, SANS);
  const ppW = Math.round(ctx.measureText(peakPill).width + 26);
  const ochreInnerW = leftW - 68; // 408
  const maxPhW = Math.max(120, ochreInnerW - ppW - 18);

  fitTextFont(ctx, ph, maxPhW, 78, 42, 900, DISPLAY);
  ctx.fillStyle = '#141210';
  ctx.fillText(ph, padX + 34, stageY + 142);

  /* Peak hour pill aligned right with guaranteed 18px clearance from time text */
  const ppX = padX + leftW - 34 - ppW;
  traceRoundRect(ctx, ppX, stageY + 98, ppW, 42, 10);
  ctx.fillStyle = '#141210';
  ctx.fill();
  ctx.fillStyle = '#F5EFE6';
  ctx.font = pillFit.font;
  ctx.fillText(peakPill, ppX + 13, stageY + 126);

  /* Drawn 24-Hour Histogram Box inside Ochre Card */
  const histX = padX + 32;
  const histY = stageY + 174;
  const histW = leftW - 64;
  const histH = 148;
  traceRoundRect(ctx, histX, histY, histW, histH, 18);
  ctx.fillStyle = '#F5EFE6';
  ctx.fill();

  const maxHr = Math.max(...d.hourCounts, 1);
  const barGap = 4;
  const innerHistW = histW - 36;
  const singleBarW = (innerHistW - barGap * 23) / 24;
  const barsBottom = histY + histH - 36;
  const maxBarPx = 86;

  d.hourCounts.forEach((cnt, hr) => {
    const bh = cnt === 0 ? 5 : Math.max(10, Math.round((cnt / maxHr) * maxBarPx));
    const bx = histX + 18 + hr * (singleBarW + barGap);
    ctx.fillStyle = hr === d.peakHour.hour ? '#B83B28' : '#141210';
    traceRoundRect(ctx, bx, barsBottom - bh, singleBarW, bh, 3);
    ctx.fill();
  });

  ctx.fillStyle = '#4A453F';
  ctx.font = `700 17px ${SANS}`;
  ctx.fillText('00:00', histX + 18, histY + histH - 12);
  ctx.textAlign = 'center';
  ctx.fillText('12:00', histX + histW / 2, histY + histH - 12);
  ctx.textAlign = 'right';
  ctx.fillText('23:00', histX + histW - 18, histY + histH - 12);
  ctx.textAlign = 'left';

  /* Bottom 3 Mini Facts inside Ochre Card */
  const subY = stageY + 362;
  ctx.fillStyle = '#2B1F09';
  ctx.font = `800 18px ${SANS}`;
  ctx.fillText('HARI TERAMAI', padX + 36, subY);
  ctx.fillText('PALING MALEM', padX + 250, subY);

  ctx.fillStyle = '#141210';
  fitTextFont(ctx, d.peakWeekday.full, 194, 34, 22, 900, DISPLAY);
  ctx.fillText(d.peakWeekday.full, padX + 36, subY + 42);
  fitTextFont(ctx, d.latestChat.time, 184, 34, 22, 900, DISPLAY);
  ctx.fillText(d.latestChat.time, padX + 250, subY + 42);

  /* Peak date pill strip at very bottom of Ochre card */
  const peakDateStrip = `REKOR: ${d.peakDate.label.toUpperCase()} (${d.peakDate.count.toLocaleString('id-ID')} PESAN)`;
  traceRoundRect(ctx, padX + 32, stageY + stageH - 64, leftW - 64, 42, 12);
  ctx.fillStyle = '#141210';
  ctx.fill();
  ctx.fillStyle = '#C7F25A';
  fitTextFont(ctx, peakDateStrip, leftW - 96, 20, 14, 800, SANS);
  ctx.fillText(peakDateStrip, padX + 48, stageY + stageH - 36);

  /* RIGHT TOP: Deep Forest Streak & Gap Card */
  const topRightH = 236;
  traceRoundRect(ctx, rightX, stageY, rightW, topRightH, 32);
  ctx.fillStyle = '#184E3B';
  ctx.fill();

  ctx.fillStyle = '#D4EDE2';
  ctx.font = `800 21px ${SANS}`;
  ctx.fillText('STREAK & JEDA', rightX + 34, stageY + 50);

  const streakHeadline = `${d.longestStreak.days} HARI`;
  ctx.fillStyle = '#C7F25A';
  fitTextFont(ctx, streakHeadline, rightW - 68, 58, 34, 900, DISPLAY);
  ctx.fillText(streakHeadline, rightX + 34, stageY + 116);

  const streakRangeLine = `tanpa putus (${d.longestStreak.startDate} - ${d.longestStreak.endDate})`;
  ctx.fillStyle = '#F5EFE6';
  fitTextFont(ctx, streakRangeLine, rightW - 68, 21, 14, 600, SANS);
  ctx.fillText(streakRangeLine, rightX + 34, stageY + 148);

  ctx.strokeStyle = 'rgba(212, 237, 226, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rightX + 34, stageY + 170);
  ctx.lineTo(rightX + rightW - 34, stageY + 170);
  ctx.stroke();

  const gapLine = `Jeda terlama: ${d.longestGap.shortLabel}`;
  ctx.fillStyle = '#F5EFE6';
  fitTextFont(ctx, gapLine, rightW - 68, 22, 15, 700, SANS);
  ctx.fillText(gapLine, rightX + 34, stageY + 206);

  /* RIGHT BOTTOM: Espresso Surface Starter & Style Card */
  const botRightY = stageY + topRightH + 20;
  const botRightH = stageH - topRightH - 20; // 236
  traceRoundRect(ctx, rightX, botRightY, rightW, botRightH, 32);
  ctx.fillStyle = '#1F1C19';
  ctx.fill();
  ctx.strokeStyle = '#3A342E';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  /* Terracotta accent strip on top edge */
  ctx.save();
  traceRoundRect(ctx, rightX, botRightY, rightW, botRightH, 32);
  ctx.clip();
  ctx.fillStyle = '#B83B28';
  ctx.fillRect(rightX, botRightY, rightW, 10);
  ctx.restore();

  ctx.fillStyle = '#FF8E7A';
  ctx.font = `800 21px ${SANS}`;
  ctx.fillText('INISIATIF & GAYA', rightX + 34, botRightY + 54);

  const starterText = `${d.starterLeader.sender} (${d.starterLeader.pctDays})`;
  const starterFont = fitRichTextFont(ctx, starterText, rightW - 68, 40, 22, 900, DISPLAY);
  drawRichText(
    ctx,
    starterText,
    rightX + 34,
    botRightY + 106,
    starterFont.font,
    starterFont.size,
    '#F5EFE6',
    emojiImages
  );

  ctx.fillStyle = '#C2B9AE';
  ctx.font = `600 21px ${SANS}`;
  ctx.fillText('paling sering mulai chat duluan', rightX + 34, botRightY + 138);

  const doubleLine = `Double-text: ${d.doubleText.leader} (${d.doubleText.leaderCount.toLocaleString('id-ID')}x)`;
  const doubleFont = fitRichTextFont(ctx, doubleLine, rightW - 68, 21, 14, 700, SANS);
  drawRichText(
    ctx,
    doubleLine,
    rightX + 34,
    botRightY + 178,
    doubleFont.font,
    doubleFont.size,
    '#F5EFE6',
    emojiImages
  );

  const styleMetaLine = `Pesan terpanjang: ${d.longestMessage.wordCount} kata • Median balas ${d.responseStats.medianReplyMin} mnt`;
  ctx.fillStyle = '#C2B9AE';
  fitTextFont(ctx, styleMetaLine, rightW - 68, 20, 14, 600, SANS);
  ctx.fillText(styleMetaLine, rightX + 34, botRightY + 210);

  /* ============================================================
     5. EXPRESSIVE SHOWCASE RIBBON: WORD PILLS + WHATSAPP EMOJIS
     ============================================================ */
  const exprY = 1224;
  const exprH = 264;
  traceRoundRect(ctx, padX, exprY, contentW, exprH, 32);
  ctx.fillStyle = '#1F1C19';
  ctx.fill();
  ctx.strokeStyle = '#3A342E';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  /* Left half: Favorite Words as Tactile Editorial Chips */
  ctx.fillStyle = '#C2B9AE';
  ctx.font = `800 21px ${SANS}`;
  ctx.fillText('KATA ANDALAN', padX + 38, exprY + 52);

  const wordsToShow = d.topWordsOverall.slice(0, 6);
  let chipX = padX + 38;
  let chipY = exprY + 78;
  const wordsMaxX = padX + 496;

  wordsToShow.forEach(([word, cnt], idx) => {
    const label = `${word}  ${cnt}x`;
    ctx.font = `800 23px ${SANS}`;
    const cw = Math.round(ctx.measureText(label).width + 34);
    if (chipX + cw > wordsMaxX && chipX > padX + 38) {
      chipX = padX + 38;
      chipY += 62;
    }
    if (chipY + 48 > exprY + exprH - 16) return;

    traceRoundRect(ctx, chipX, chipY, cw, 48, 12);
    ctx.fillStyle = idx === 0 ? '#C7F25A' : idx === 1 ? '#F5EFE6' : '#2C2723';
    ctx.fill();

    ctx.fillStyle = idx < 2 ? '#141210' : '#F5EFE6';
    ctx.fillText(label, chipX + 17, chipY + 32);
    chipX += cw + 12;
  });

  /* Vertical subtle divider */
  ctx.strokeStyle = '#3A342E';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX + 516, exprY + 36);
  ctx.lineTo(padX + 516, exprY + exprH - 36);
  ctx.stroke();

  /* Right half: Top 5 WhatsApp/Apple Emojis */
  const emStartX = padX + 548;
  ctx.fillStyle = '#C2B9AE';
  ctx.font = `800 21px ${SANS}`;
  ctx.fillText('TOP EMOJI', emStartX, exprY + 52);

  if (topEmojis.length > 0) {
    const slotW = Math.min(76, Math.floor((contentW - 580) / topEmojis.length));
    topEmojis.forEach(([em, cnt], idx) => {
      const ex = emStartX + idx * (slotW + 4);
      const ey = exprY + 86;

      /* Subtle elevated emoji tile */
      traceRoundRect(ctx, ex, ey, slotW - 4, 134, 18);
      ctx.fillStyle = '#141210';
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? 'rgba(199, 242, 90, 0.55)' : '#322D28';
      ctx.lineWidth = 2;
      ctx.stroke();

      const img = emojiImages.get(em) ?? null;
      const iconSize = 48;
      drawEmojiOrFallback(
        ctx,
        em,
        img,
        ex + Math.round((slotW - 4 - iconSize) / 2),
        ey + 18,
        iconSize
      );

      const countStr = `${cnt.toLocaleString('id-ID')}x`;
      ctx.fillStyle = idx === 0 ? '#C7F25A' : '#F5EFE6';
      fitTextFont(ctx, countStr, slotW - 12, 22, 13, 800, SANS);
      ctx.textAlign = 'center';
      ctx.fillText(countStr, ex + (slotW - 4) / 2, ey + 108);
      ctx.textAlign = 'left';
    });
  } else {
    traceRoundRect(ctx, emStartX, exprY + 90, 340, 112, 18);
    ctx.fillStyle = '#141210';
    ctx.fill();
    ctx.fillStyle = '#F5EFE6';
    ctx.font = `900 42px ${DISPLAY}`;
    ctx.fillText('0 emoji', emStartX + 26, exprY + 150);
    ctx.fillStyle = '#C2B9AE';
    ctx.font = `600 20px ${SANS}`;
    ctx.fillText('Chat polos tanpa emoji', emStartX + 26, exprY + 184);
  }

  /* ============================================================
     6. GRAND FINALE VERDICT BANNER (Chartreuse Poster Stamp)
     ============================================================ */
  const vY = 1516;
  const vH = 336;
  traceRoundRect(ctx, padX, vY, contentW, vH, 36);
  ctx.fillStyle = '#C7F25A';
  ctx.fill();

  ctx.fillStyle = '#141210';
  ctx.font = `800 24px ${SANS}`;
  ctx.fillText('VONIS AKHIR', padX + 44, vY + 62);

  /* Score pill right */
  const scoreBadge = `${d.bucin.winnerScore} / ${Math.max(d.bucin.totalIndicators, 1)} INDIKATOR`;
  ctx.font = `800 21px ${SANS}`;
  const sbW = Math.round(ctx.measureText(scoreBadge).width + 36);
  traceRoundRect(ctx, padX + contentW - 44 - sbW, vY + 30, sbW, 46, 23);
  ctx.fillStyle = '#141210';
  ctx.fill();
  ctx.fillStyle = '#C7F25A';
  ctx.fillText(scoreBadge, padX + contentW - 44 - sbW + 18, vY + 60);

  /* Giant Verdict Headline with WhatsApp emoji PNG support */
  const verdictFont = fitRichTextFont(
    ctx,
    d.bucin.verdictTitle,
    contentW - 88,
    74,
    36,
    900,
    DISPLAY
  );
  drawRichText(
    ctx,
    d.bucin.verdictTitle,
    padX + 44,
    vY + 156,
    verdictFont.font,
    verdictFont.size,
    '#141210',
    emojiImages
  );

  /* Inner Defense Respect Strip with WhatsApp/Apple Emojis (⚖️ & 🫡) */
  const defX = padX + 36;
  const defY = vY + 194;
  const defW = contentW - 72;
  const defH = 108;
  traceRoundRect(ctx, defX, defY, defW, defH, 20);
  ctx.fillStyle = '#141210';
  ctx.fill();

  const scaleImg = emojiImages.get('⚖️') ?? null;
  const saluteImg = emojiImages.get('🫡') ?? null;

  drawEmojiOrFallback(ctx, '⚖️', scaleImg, defX + 26, defY + 18, 26);
  const defHeader = `PEMBELAAN BUAT ${d.bucin.defenseName.toUpperCase()}`;
  const defHeaderFont = fitRichTextFont(ctx, defHeader, defW - 92, 20, 14, 800, SANS);
  drawRichText(
    ctx,
    defHeader,
    defX + 62,
    defY + 38,
    defHeaderFont.font,
    defHeaderFont.size,
    '#C7F25A',
    emojiImages
  );

  const defLine = `Total ${d.bucin.defenseMessages.toLocaleString('id-ID')} pesan terkirim, sabar nunggu hingga ${d.bucin.defenseMaxWait}, respek!`;
  ctx.fillStyle = '#F5EFE6';
  fitTextFont(ctx, defLine, defW - 96, 23, 16, 600, SANS);
  ctx.fillText(defLine, defX + 26, defY + 80);
  const defLineW = ctx.measureText(defLine).width;
  drawEmojiOrFallback(
    ctx,
    '🫡',
    saluteImg,
    Math.min(defX + defW - 52, defX + 34 + defLineW),
    defY + 56,
    28
  );

  /* Clean bottom margin without footer disclaimer text */
  const filename = `whatsapp-wrapped-ringkasan-${d.yearDisplay.replace(/\s+/g, '')}.png`;
  await triggerCanvasDownload(canvas, filename);
}
