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

function fitTextFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: number,
  family: string
): string {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  ctx.font = `${weight} ${size}px ${family}`;
  return ctx.font;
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

  /* Preload WhatsApp/Apple-style PNG emojis for crisp rendering on Windows & mobile */
  const topEmojis = d.topEmojisOverall.slice(0, 5);
  const emojisToLoad = Array.from(new Set([...topEmojis.map(([em]) => em), '⚖️', '🫡']));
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
  ctx.fillStyle = '#F5EFE6';
  fitTextFont(ctx, titleText, contentW, 82, 46, 900, DISPLAY);
  ctx.fillText(titleText, padX, 232);

  ctx.fillStyle = '#C2B9AE';
  ctx.font = `600 26px ${SANS}`;
  ctx.fillText(d.periodLabel, padX, 282, contentW);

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

  /* Giant message count */
  const totalStr = d.totalMessages.toLocaleString('id-ID');
  ctx.fillStyle = '#141210';
  fitTextFont(ctx, totalStr, 450, 124, 72, 900, DISPLAY);
  ctx.fillText(totalStr, padX + 42, heroY + 174);

  const countWidth = ctx.measureText(totalStr).width;
  ctx.fillStyle = '#4A453F';
  ctx.font = `700 28px ${SANS}`;
  ctx.fillText('pesan', padX + 58 + countWidth, heroY + 170);

  /* Right metrics stack inside paper slab */
  const rightColX = padX + contentW - 44;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#144232';
  ctx.font = `900 44px ${DISPLAY}`;
  ctx.fillText(`${d.totalWords.toLocaleString('id-ID')} kata`, rightColX, heroY + 116);

  ctx.fillStyle = '#4A453F';
  ctx.font = `700 23px ${SANS}`;
  ctx.fillText(
    `${d.totalMedia.toLocaleString('id-ID')} media  •  ${d.totalLinks.toLocaleString('id-ID')} link  •  ${d.avgWordsPerMessage} kata/psn`,
    rightColX,
    heroY + 166
  );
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

    /* Labels above bar */
    ctx.font = `800 24px ${SANS}`;
    ctx.fillStyle = '#144232';
    ctx.fillText(`${d.p1} (${d.counts[d.p1].toLocaleString('id-ID')})`, barX, barY - 16);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#A3301E';
    ctx.fillText(`${d.p2} (${d.counts[d.p2].toLocaleString('id-ID')})`, barX + barW, barY - 16);
    ctx.textAlign = 'left';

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
  ctx.fillStyle = '#141210';
  ctx.font = `900 84px ${DISPLAY}`;
  ctx.fillText(ph, padX + 34, stageY + 144);

  /* Peak hour pill */
  const peakPill = `${d.peakHour.count} psn (${d.peakHour.pct})`;
  ctx.font = `800 20px ${SANS}`;
  const ppW = Math.round(ctx.measureText(peakPill).width + 28);
  traceRoundRect(ctx, padX + leftW - 36 - ppW, stageY + 98, ppW, 42, 10);
  ctx.fillStyle = '#141210';
  ctx.fill();
  ctx.fillStyle = '#F5EFE6';
  ctx.fillText(peakPill, padX + leftW - 36 - ppW + 14, stageY + 126);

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
  ctx.font = `900 34px ${DISPLAY}`;
  ctx.fillText(d.peakWeekday.full, padX + 36, subY + 42, 200);
  ctx.fillText(d.latestChat.time, padX + 250, subY + 42, 190);

  /* Peak date pill strip at very bottom of Ochre card */
  traceRoundRect(ctx, padX + 32, stageY + stageH - 64, leftW - 64, 42, 12);
  ctx.fillStyle = '#141210';
  ctx.fill();
  ctx.fillStyle = '#C7F25A';
  ctx.font = `800 20px ${SANS}`;
  ctx.fillText(
    `REKOR: ${d.peakDate.label.toUpperCase()} (${d.peakDate.count} PESAN)`,
    padX + 48,
    stageY + stageH - 36,
    leftW - 96
  );

  /* RIGHT TOP: Deep Forest Streak & Gap Card */
  const topRightH = 236;
  traceRoundRect(ctx, rightX, stageY, rightW, topRightH, 32);
  ctx.fillStyle = '#184E3B';
  ctx.fill();

  ctx.fillStyle = '#D4EDE2';
  ctx.font = `800 21px ${SANS}`;
  ctx.fillText('STREAK & JEDA', rightX + 34, stageY + 50);

  ctx.fillStyle = '#C7F25A';
  ctx.font = `900 58px ${DISPLAY}`;
  ctx.fillText(`${d.longestStreak.days} HARI`, rightX + 34, stageY + 116);

  ctx.fillStyle = '#F5EFE6';
  ctx.font = `600 21px ${SANS}`;
  ctx.fillText(
    `tanpa putus (${d.longestStreak.startDate} - ${d.longestStreak.endDate})`,
    rightX + 34,
    stageY + 148,
    rightW - 68
  );

  ctx.strokeStyle = 'rgba(212, 237, 226, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rightX + 34, stageY + 170);
  ctx.lineTo(rightX + rightW - 34, stageY + 170);
  ctx.stroke();

  ctx.fillStyle = '#F5EFE6';
  ctx.font = `700 22px ${SANS}`;
  ctx.fillText(`Jeda terlama: ${d.longestGap.shortLabel}`, rightX + 34, stageY + 206, rightW - 68);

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

  ctx.fillStyle = '#F5EFE6';
  fitTextFont(
    ctx,
    `${d.starterLeader.sender} (${d.starterLeader.pctDays})`,
    rightW - 68,
    40,
    24,
    900,
    DISPLAY
  );
  ctx.fillText(`${d.starterLeader.sender} (${d.starterLeader.pctDays})`, rightX + 34, botRightY + 106);

  ctx.fillStyle = '#C2B9AE';
  ctx.font = `600 21px ${SANS}`;
  ctx.fillText('paling sering mulai chat duluan', rightX + 34, botRightY + 138, rightW - 68);

  ctx.fillStyle = '#F5EFE6';
  ctx.font = `700 21px ${SANS}`;
  ctx.fillText(
    `Double-text: ${d.doubleText.leader} (${d.doubleText.leaderCount}x)`,
    rightX + 34,
    botRightY + 178,
    rightW - 68
  );
  ctx.fillStyle = '#C2B9AE';
  ctx.font = `600 20px ${SANS}`;
  ctx.fillText(
    `Pesan terpanjang: ${d.longestMessage.wordCount} kata • Median balas ${d.responseStats.medianReplyMin} mnt`,
    rightX + 34,
    botRightY + 210,
    rightW - 68
  );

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

      ctx.fillStyle = idx === 0 ? '#C7F25A' : '#F5EFE6';
      ctx.font = `800 22px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(`${cnt}x`, ex + (slotW - 4) / 2, ey + 108);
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

  /* Giant Verdict Headline */
  ctx.fillStyle = '#141210';
  fitTextFont(ctx, d.bucin.verdictTitle, contentW - 88, 74, 42, 900, DISPLAY);
  ctx.fillText(d.bucin.verdictTitle, padX + 44, vY + 156);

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
  ctx.fillStyle = '#C7F25A';
  ctx.font = `800 20px ${SANS}`;
  ctx.fillText(
    `PEMBELAAN BUAT ${d.bucin.defenseName.toUpperCase()}`,
    defX + 62,
    defY + 38,
    defW - 92
  );

  const defLine = `Total ${d.bucin.defenseMessages.toLocaleString('id-ID')} pesan terkirim, sabar nunggu hingga ${d.bucin.defenseMaxWait}, respek!`;
  ctx.fillStyle = '#F5EFE6';
  fitTextFont(ctx, defLine, defW - 96, 23, 18, 600, SANS);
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
