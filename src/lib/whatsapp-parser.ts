export interface RawChatMessage {
  dt: Date;
  sender: string;
  body: string;
}

export interface MonthStat {
  label: string;
  count: number;
  peak: boolean;
}

export interface WeekdayStat {
  short: string;
  full: string;
  count: number;
  pct: string;
  peak: boolean;
}

export interface DayStarterStat {
  date: string;
  sender: string;
  count: number;
}

export interface HourRank {
  hour: number;
  count: number;
}

export interface SenderShare {
  sender: string;
  count: number;
  pct: number;
  words: number;
  media: number;
  stickers: number;
  links: number;
  avgReplyMin: number | null;
  avgReplyLabel: string;
  doubleTextCount: number;
  maxBurst: number;
  starterDays: number;
  starterAfter4h: number;
  emojiTotal: number;
  topEmojis: [string, number][];
  topWords: [string, number][];
}

export interface BucinReason {
  label: string;
  metric: string;
  desc: string;
}

export interface WrappedStats {
  p1: string;
  p2: string;
  isGroup: boolean;
  participantCount: number;
  senderShares: SenderShare[];
  otherSendersCount: number;
  otherSendersMessages: number;
  yearDisplay: string;
  periodLabel: string;
  shortRange: string;
  totalMessages: number;
  totalWords: number;
  totalMedia: number;
  totalStickers: number;
  totalLinks: number;
  avgWordsPerMessage: string;
  avgMessagesPerActiveDay: string;
  activeDays: number;
  counts: Record<string, number>;
  pct: Record<string, number>;
  textCounts: Record<string, number>;
  mediaCounts: Record<string, number>;
  stickerCounts: Record<string, number>;
  linkCounts: Record<string, number>;
  wordTotals: Record<string, number>;
  months: MonthStat[];
  peakMonthLabel: string;
  weekdays: WeekdayStat[];
  peakWeekday: {
    full: string;
    count: number;
    pct: string;
  };
  peakDate: {
    label: string;
    fullLabel: string;
    count: number;
    ratioVsAvg: string;
    topSender: string;
  };
  firstByDay: Record<string, number>;
  convStarters4h: Record<string, number>;
  starterLeader: {
    sender: string;
    conv4h: number;
    firstDays: number;
    pctDays: string;
  };
  earliestChat: {
    time: string;
    sender: string;
    date: string;
  };
  dayStarters: DayStarterStat[];
  hourCounts: number[];
  peakHour: {
    hour: number;
    count: number;
    pct: string;
  };
  runnerUps: HourRank[];
  latestChat: {
    time: string;
    sender: string;
    date: string;
    lateNightCount: number;
  };
  topWordsOverall: [string, number][];
  words: Record<string, [string, number][]>;
  topEmojisOverall: [string, number][];
  totalEmojisOverall: number;
  emojis: Record<string, [string, number][]>;
  emojiTotals: Record<string, number>;
  longestMessage: {
    sender: string;
    wordCount: number;
    charCount: number;
    date: string;
    time: string;
  };
  doubleText: {
    leader: string;
    leaderCount: number;
    leaderMaxBurst: number;
    totalInstances: number;
    bySender: Record<string, { count: number; maxBurst: number }>;
  };
  longestStreak: {
    days: number;
    startDate: string;
    endDate: string;
    totalMessages: number;
  };
  responseStats: {
    fastestReplier: {
      sender: string;
      label: string;
      avgMin: number;
    } | null;
    medianReplyMin: number;
    fastReplyPct: number;
    bySender: Record<string, { avgMin: number | null; label: string }>;
  };
  longestGap: {
    days: number;
    hours: number;
    minutes: number;
    totalHours: string;
    mainValue: number;
    mainUnit: string;
    mainLabel: string;
    exactLabel: string;
    bridgeLabel: string;
    shortLabel: string;
    waiter: string;
    replier: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    p1MaxWait: string;
    p2MaxWait: string;
    medianReplyMin: number;
    fastReplyPct: number;
  };
  bucin: {
    winner: string;
    other: string;
    verdictTitle: string;
    verdictHeading: string;
    winnerScore: number;
    totalIndicators: number;
    reasons: BucinReason[];
    defense: string;
    defenseName: string;
    defenseMessages: number;
    defenseMaxWait: string;
  };
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const MONTH_FULL = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const WEEKDAY_SHORT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const WEEKDAY_FULL = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const STOPWORDS = new Set([
  'yang', 'yg', 'di', 'ke', 'dari', 'dr', 'dan', 'ini', 'itu', 'ya', 'yah', 'iya', 'iy',
  'ga', 'gak', 'gk', 'ngga', 'nggak', 'tidak', 'tak', 'tdk', 'aja', 'saja', 'ada',
  'nya', 'kan', 'kok', 'sih', 'deh', 'dong', 'nih', 'tuh', 'lah', 'mah', 'kah', 'pun',
  'untuk', 'utk', 'buat', 'sama', 'sm', 'dengan', 'dgn', 'atau', 'tp', 'tapi', 'tetapi',
  'kalo', 'kalau', 'kl', 'klo', 'jadi', 'jd', 'udah', 'udh', 'sudah', 'sdh', 'dah',
  'belum', 'blm', 'masih', 'msh', 'bisa', 'bs', 'mau', 'mo', 'lagi', 'lg', 'juga', 'jg',
  'gitu', 'gt', 'gini', 'apa', 'ap', 'kenapa', 'knp', 'gimana', 'gmn', 'dimana', 'dmn',
  'kapan', 'siapa', 'biar', 'soalnya', 'karna', 'karena', 'krn', 'trs', 'terus', 'pas',
  'waktu', 'saat', 'baru', 'cuma', 'cuman', 'cm', 'padahal', 'pdhl', 'emang', 'emg',
  'bgt', 'banget', 'bangett', 'the', 'to', 'a', 'in', 'is', 'of', 'and', 'for', 'you',
  'it', 'on', 'at', 'be', 'are', 'that', 'this', 'was', 'with', 'have', 'not', 'but',
  'media', 'omitted', 'message', 'deleted', 'edited', 'image', 'video', 'audio', 'sticker',
  'gif', 'document', 'contact', 'card', 'null', 'https', 'http', 'www', 'com', 'tidak',
  'disertakan', 'pesan', 'dihapus', 'diedit', 'gambar', 'stiker', 'dokumen', 'panggilan',
  'terlampir', 'attached', 'file',
]);

const EMOJI_RE =
  /(?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[#*0-9]\uFE0F?\u20E3)|(?:\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]?(?:\u200D\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]?)*)/gu;

const URL_RE = /https?:\/\/[^\s<>"]+|www\.[^\s<>"]+\.[a-z]{2,}/gi;

export function formatPct(num: number): string {
  return `${num.toFixed(1).replace('.', ',')}%`;
}

function formatReplyMinutes(min: number | null): string {
  if (min === null) return '-';
  if (min < 1) return '< 1 mnt';
  if (min < 60) return `${min.toFixed(1).replace('.', ',')} mnt`;
  const hrs = Math.floor(min / 60);
  const remMin = Math.round(min % 60);
  return remMin > 0 ? `${hrs} j ${remMin} mnt` : `${hrs} jam`;
}

export async function extractTextFromZip(arrayBuffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);

  const minOffset = Math.max(0, bytes.length - 65557);
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('ZIP_INVALID');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder('utf-8');

  let ptr = cdOffset;
  let candidate: {
    fileName: string;
    method: number;
    compSize: number;
    localOffset: number;
  } | null = null;

  for (let idx = 0; idx < totalEntries; idx++) {
    if (ptr + 46 > bytes.length || view.getUint32(ptr, true) !== 0x02014b50) break;
    const method = view.getUint16(ptr + 10, true);
    const compSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localOffset = view.getUint32(ptr + 42, true);

    const fileName = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    if (fileName.toLowerCase().endsWith('.txt') && !fileName.startsWith('__MACOSX/')) {
      if (!candidate || fileName.toLowerCase().includes('chat') || compSize > candidate.compSize) {
        candidate = { fileName, method, compSize, localOffset };
      }
    }
  }

  if (!candidate) {
    throw new Error('ZIP_NO_TXT');
  }

  const lh = candidate.localOffset;
  if (lh + 30 > bytes.length || view.getUint32(lh, true) !== 0x04034b50) {
    throw new Error('ZIP_INVALID');
  }

  const lhNameLen = view.getUint16(lh + 26, true);
  const lhExtraLen = view.getUint16(lh + 28, true);
  const dataStart = lh + 30 + lhNameLen + lhExtraLen;
  const compressed = bytes.subarray(dataStart, dataStart + candidate.compSize);

  if (candidate.method === 0) {
    return decoder.decode(compressed);
  }
  if (candidate.method === 8) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('NO_DEFLATE');
    }
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([compressed]).stream().pipeThrough(ds);
    const outBuf = await new Response(stream).arrayBuffer();
    return decoder.decode(outBuf);
  }
  throw new Error('ZIP_UNSUPPORTED_METHOD');
}

export function parseRawChatMessages(rawText: string): RawChatMessage[] {
  const lines = rawText.replace(/^\uFEFF/, '').split(/\r?\n/);

  const androidRe =
    /^[\u200E\u200F\u202A-\u202E]*(\d{1,4})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})[,\s]+(\d{1,2})[:\.](\d{2})(?:[:\.](\d{2}))?(?:[\s\u202F]?([AP]M))?\s*-\s+([^:]+):\s?(.*)$/i;
  const iosRe =
    /^[\u200E\u200F\u202A-\u202E]*\[(\d{1,4})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})[,\s]+(\d{1,2})[:\.](\d{2})(?:[:\.](\d{2}))?(?:[\s\u202F]?([AP]M))?\]\s+([^:]+):\s?(.*)$/i;
  const sysLineRe =
    /^[\u200E\u200F\u202A-\u202E]*\[?\d{1,4}[\/\-\.]\d{1,2}[\/\-\.]\d{2,4}[,\s]+\d{1,2}[:\.]\d{2}/;

  interface RawRecord {
    p1: number;
    p2: number;
    p3: number;
    h: number;
    min: number;
    sec: number;
    sender: string;
    body: string;
  }

  const rawRecords: RawRecord[] = [];

  for (const line of lines) {
    const m = androidRe.exec(line) || iosRe.exec(line);
    if (m) {
      const p1 = Number(m[1]);
      const p2 = Number(m[2]);
      const p3 = Number(m[3]);
      let h = Number(m[4]);
      const min = Number(m[5]);
      const sec = m[6] ? Number(m[6]) : 0;
      const ap = m[7] ? m[7].toUpperCase() : null;
      const sender = m[8].replace(/[\u200E\u200F]/g, '').trim();
      const body = m[9];

      if (ap === 'PM' && h < 12) h += 12;
      if (ap === 'AM' && h === 12) h = 0;

      if (!sender || sender.length > 60) continue;
      if (/^Messages and calls are end-to-end encrypted/i.test(sender)) continue;
      if (/^Pesan dan panggilan terenkripsi/i.test(sender)) continue;

      rawRecords.push({ p1, p2, p3, h, min, sec, sender, body });
    } else if (rawRecords.length > 0 && !sysLineRe.test(line)) {
      rawRecords[rawRecords.length - 1].body += '\n' + line;
    }
  }

  if (rawRecords.length < 2) return [];

  const isYMD = rawRecords.some((r) => r.p1 > 31);
  let isDMY = false;

  if (!isYMD) {
    const maxP1 = Math.max(...rawRecords.map((r) => r.p1));
    const maxP2 = Math.max(...rawRecords.map((r) => r.p2));
    if (maxP1 > 12 && maxP2 <= 12) {
      isDMY = true;
    } else if (maxP2 > 12 && maxP1 <= 12) {
      isDMY = false;
    } else {
      let revMDY = 0;
      let revDMY = 0;
      let prevMDY: number | null = null;
      let prevDMY: number | null = null;
      for (const r of rawRecords) {
        const yr = r.p3 < 100 ? r.p3 + 2000 : r.p3;
        const dM = new Date(yr, r.p1 - 1, r.p2, r.h, r.min, r.sec).getTime();
        const dD = new Date(yr, r.p2 - 1, r.p1, r.h, r.min, r.sec).getTime();
        if (prevMDY !== null && dM < prevMDY - 60000) revMDY++;
        if (prevDMY !== null && dD < prevDMY - 60000) revDMY++;
        prevMDY = dM;
        prevDMY = dD;
      }
      isDMY = revDMY < revMDY;
    }
  }

  const messages: RawChatMessage[] = [];
  for (const r of rawRecords) {
    let year: number;
    let month: number;
    let day: number;
    if (isYMD) {
      year = r.p1;
      month = r.p2;
      day = r.p3;
    } else {
      year = r.p3 < 100 ? r.p3 + 2000 : r.p3;
      month = isDMY ? r.p2 : r.p1;
      day = isDMY ? r.p1 : r.p2;
    }
    const dt = new Date(year, month - 1, day, r.h, r.min, r.sec);
    if (!Number.isNaN(dt.getTime())) {
      messages.push({ dt, sender: r.sender, body: r.body });
    }
  }

  messages.sort((a, b) => a.dt.getTime() - b.dt.getTime());
  return messages;
}

export function computeWrappedStats(
  allMsgs: RawChatMessage[],
  yearFilter: string
): WrappedStats | null {
  const subset =
    yearFilter === 'ALL'
      ? allMsgs
      : allMsgs.filter((m) => String(m.dt.getFullYear()) === String(yearFilter));

  if (subset.length < 2) return null;

  const senderTotals: Record<string, number> = {};
  subset.forEach((m) => {
    senderTotals[m.sender] = (senderTotals[m.sender] || 0) + 1;
  });

  const rankedSenders = Object.entries(senderTotals).sort((a, b) => b[1] - a[1]);
  if (rankedSenders.length < 2) return null;

  const isGroup = rankedSenders.length > 2;
  const p1 = rankedSenders[0][0];
  const p2 = rankedSenders[1][0];
  const total = subset.length;

  const counts: Record<string, number> = {};
  const textCounts: Record<string, number> = {};
  const mediaCounts: Record<string, number> = {};
  const stickerCounts: Record<string, number> = {};
  const linkCounts: Record<string, number> = {};
  const wordTotals: Record<string, number> = {};
  const emojiTotals: Record<string, number> = {};
  const wordMap: Record<string, Record<string, number>> = {};
  const emojiMap: Record<string, Record<string, number>> = {};
  const overallWordMap: Record<string, number> = {};
  const overallEmojiMap: Record<string, number> = {};

  rankedSenders.forEach(([s]) => {
    counts[s] = 0;
    textCounts[s] = 0;
    mediaCounts[s] = 0;
    stickerCounts[s] = 0;
    linkCounts[s] = 0;
    wordTotals[s] = 0;
    emojiTotals[s] = 0;
    wordMap[s] = {};
    emojiMap[s] = {};
  });

  const monthMap: Record<string, number> = {};
  const dayMap: Record<
    string,
    {
      date: string;
      fullDate: string;
      sender: string;
      count: number;
      senderCounts: Record<string, number>;
      yr: number;
      mo: number;
      da: number;
    }
  > = {};
  const hourCounts = new Array<number>(24).fill(0);
  const weekdayCounts = new Array<number>(7).fill(0);

  const stickerPatterns = /sticker omitted|stiker tidak disertakan/i;
  const mediaPatterns =
    /<Media omitted>|<Media tidak disertakan>|image omitted|video omitted|sticker omitted|audio omitted|GIF omitted|document omitted|gambar tidak disertakan|stiker tidak disertakan|video tidak disertakan|audio tidak disertakan|dokumen tidak disertakan|\(file terlampir\)|\(file attached\)/i;
  const deletedPatterns =
    /This message was deleted|You deleted this message|Pesan ini dihapus|Anda menghapus pesan ini/i;

  let totalWords = 0;
  let totalMedia = 0;
  let totalStickers = 0;
  let totalLinks = 0;
  let totalEmojisOverall = 0;

  let earliestScore = Infinity;
  let earliestItem: RawChatMessage | null = null;
  let lateNightCount = 0;
  let latestNightScore = -1;
  let latestNightItem: RawChatMessage | null = null;
  let latestEveningScore = -1;
  let latestEveningItem: RawChatMessage | null = null;

  let longestMsg = {
    sender: p1,
    wordCount: 0,
    charCount: 0,
    date: '-',
    time: '-',
  };

  const fmtDate = (dt: Date) =>
    `${dt.getDate()} ${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
  const fmtFullDate = (dt: Date) =>
    `${dt.getDate()} ${MONTH_FULL[dt.getMonth()]} ${dt.getFullYear()}`;
  const fmtTime = (dt: Date) =>
    `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;

  for (const m of subset) {
    counts[m.sender]++;
    const b = m.body.trim();

    if (mediaPatterns.test(b)) {
      mediaCounts[m.sender]++;
      totalMedia++;
      if (stickerPatterns.test(b)) {
        stickerCounts[m.sender]++;
        totalStickers++;
      }
    } else if (!deletedPatterns.test(b) && b !== 'null') {
      textCounts[m.sender]++;

      const linkMatches = b.match(URL_RE) || [];
      if (linkMatches.length > 0) {
        linkCounts[m.sender] += linkMatches.length;
        totalLinks += linkMatches.length;
      }

      const clean = b
        .replace(/<This message was edited>|<Pesan ini diedit>/gi, '')
        .replace(URL_RE, '')
        .trim();

      const ems = clean.match(EMOJI_RE) || [];
      for (const em of ems) {
        emojiTotals[m.sender]++;
        totalEmojisOverall++;
        emojiMap[m.sender][em] = (emojiMap[m.sender][em] || 0) + 1;
        overallEmojiMap[em] = (overallEmojiMap[em] || 0) + 1;
      }

      const toks = clean.toLowerCase().match(/[\p{L}\p{N}']+/gu) || [];
      const msgWordCount = toks.length;
      const msgCharCount = clean.length;

      wordTotals[m.sender] += msgWordCount;
      totalWords += msgWordCount;

      if (
        msgWordCount > longestMsg.wordCount ||
        (msgWordCount === longestMsg.wordCount && msgCharCount > longestMsg.charCount)
      ) {
        longestMsg = {
          sender: m.sender,
          wordCount: msgWordCount,
          charCount: msgCharCount,
          date: fmtDate(m.dt),
          time: fmtTime(m.dt),
        };
      }

      for (const t of toks) {
        if (t.length >= 2 && !/^\d+$/.test(t) && !STOPWORDS.has(t)) {
          wordMap[m.sender][t] = (wordMap[m.sender][t] || 0) + 1;
          overallWordMap[t] = (overallWordMap[t] || 0) + 1;
        }
      }
    }

    const yr = m.dt.getFullYear();
    const mo = m.dt.getMonth();
    const da = m.dt.getDate();
    const hr = m.dt.getHours();
    const mn = m.dt.getMinutes();

    const mk = `${yr}-${String(mo + 1).padStart(2, '0')}`;
    monthMap[mk] = (monthMap[mk] || 0) + 1;

    const dk = `${mk}-${String(da).padStart(2, '0')}`;
    if (!dayMap[dk]) {
      dayMap[dk] = {
        date: `${String(da).padStart(2, '0')} ${MONTH_NAMES[mo]}`,
        fullDate: fmtFullDate(m.dt),
        sender: m.sender,
        count: 0,
        senderCounts: {},
        yr,
        mo,
        da,
      };
    }
    dayMap[dk].count++;
    dayMap[dk].senderCounts[m.sender] = (dayMap[dk].senderCounts[m.sender] || 0) + 1;

    hourCounts[hr]++;
    const wdIdx = (m.dt.getDay() + 6) % 7;
    weekdayCounts[wdIdx]++;

    const tod = hr * 60 + mn;
    if (hr >= 5 && tod < earliestScore) {
      earliestScore = tod;
      earliestItem = m;
    }

    if (hr >= 22 || hr < 5) {
      lateNightCount++;
      const nScore = hr < 5 ? (hr + 24) * 60 + mn : tod;
      if (nScore > latestNightScore) {
        latestNightScore = nScore;
        latestNightItem = m;
      }
    }

    if (tod > latestEveningScore) {
      latestEveningScore = tod;
      latestEveningItem = m;
    }
  }

  if (!earliestItem) {
    earliestItem = subset.reduce(
      (best, m) =>
        m.dt.getHours() * 60 + m.dt.getMinutes() <
        best.dt.getHours() * 60 + best.dt.getMinutes()
          ? m
          : best,
      subset[0]
    );
  }

  const latestChatItem = latestNightItem || latestEveningItem || subset[subset.length - 1];

  const sortedDayKeys = Object.keys(dayMap).sort();
  const dayList: DayStarterStat[] = sortedDayKeys.map((k) => ({
    date: dayMap[k].date,
    sender: dayMap[k].sender,
    count: dayMap[k].count,
  }));

  const firstByDay: Record<string, number> = {};
  rankedSenders.forEach(([s]) => {
    firstByDay[s] = 0;
  });
  dayList.forEach((d) => {
    firstByDay[d.sender] = (firstByDay[d.sender] || 0) + 1;
  });

  /* Peak single date */
  let peakDayKey = sortedDayKeys[0];
  for (const dk of sortedDayKeys) {
    if (dayMap[dk].count > dayMap[peakDayKey].count) {
      peakDayKey = dk;
    }
  }
  const peakDayObj = dayMap[peakDayKey];
  const peakDayTopSender = Object.entries(peakDayObj.senderCounts).sort((a, b) => b[1] - a[1])[0][0];
  const avgPerDayNum = total / Math.max(sortedDayKeys.length, 1);
  const ratioVsAvg = `${(peakDayObj.count / Math.max(avgPerDayNum, 0.1)).toFixed(1).replace('.', ',')}x`;

  /* Longest consecutive daily streak */
  let bestStreakDays = 1;
  let bestStreakMsgs = dayMap[sortedDayKeys[0]].count;
  let bestStartKey = sortedDayKeys[0];
  let bestEndKey = sortedDayKeys[0];

  let curStreakDays = 1;
  let curStreakMsgs = dayMap[sortedDayKeys[0]].count;
  let curStartKey = sortedDayKeys[0];
  let prevUtcDay = Math.floor(
    Date.UTC(dayMap[sortedDayKeys[0]].yr, dayMap[sortedDayKeys[0]].mo, dayMap[sortedDayKeys[0]].da) /
      86400000
  );

  for (let idx = 1; idx < sortedDayKeys.length; idx++) {
    const dk = sortedDayKeys[idx];
    const info = dayMap[dk];
    const utcDay = Math.floor(Date.UTC(info.yr, info.mo, info.da) / 86400000);
    if (utcDay === prevUtcDay + 1) {
      curStreakDays++;
      curStreakMsgs += info.count;
    } else {
      curStreakDays = 1;
      curStreakMsgs = info.count;
      curStartKey = dk;
    }
    if (
      curStreakDays > bestStreakDays ||
      (curStreakDays === bestStreakDays && curStreakMsgs > bestStreakMsgs)
    ) {
      bestStreakDays = curStreakDays;
      bestStreakMsgs = curStreakMsgs;
      bestStartKey = curStartKey;
      bestEndKey = dk;
    }
    prevUtcDay = utcDay;
  }

  /* Conversation starters (>= 4h silence) */
  const convStarters4h: Record<string, number> = {};
  rankedSenders.forEach(([s]) => {
    convStarters4h[s] = 0;
  });
  convStarters4h[subset[0].sender] = 1;
  for (let idx = 1; idx < subset.length; idx++) {
    if (subset[idx].dt.getTime() - subset[idx - 1].dt.getTime() >= 4 * 3600 * 1000) {
      convStarters4h[subset[idx].sender] = (convStarters4h[subset[idx].sender] || 0) + 1;
    }
  }

  const starterRanked = rankedSenders
    .map(([s]) => ({
      sender: s,
      conv4h: convStarters4h[s] || 0,
      firstDays: firstByDay[s] || 0,
    }))
    .sort((a, b) => b.firstDays - a.firstDays || b.conv4h - a.conv4h);

  const starterLeader = {
    sender: starterRanked[0].sender,
    conv4h: starterRanked[0].conv4h,
    firstDays: starterRanked[0].firstDays,
    pctDays: formatPct((starterRanked[0].firstDays / Math.max(dayList.length, 1)) * 100),
  };

  /* Bursts, Double-Texting, Response Times & Longest Gaps */
  const doubleTextBySender: Record<string, { count: number; maxBurst: number }> = {};
  const maxWait: Record<string, number> = {};
  const replyTimesAll: Record<string, number[]> = {};
  const replyTimes6h: Record<string, number[]> = {};

  rankedSenders.forEach(([s]) => {
    doubleTextBySender[s] = { count: 0, maxBurst: 1 };
    maxWait[s] = 0;
    replyTimesAll[s] = [];
    replyTimes6h[s] = [];
  });

  let maxGapMs = 0;
  let gapObj: { start: RawChatMessage; end: RawChatMessage } | null = null;
  let totalDoubleInstances = 0;
  let fastRepliesTotal = 0;
  let allRepliesTotal = 0;

  let i = 0;
  while (i < subset.length) {
    const sender = subset[i].sender;
    let j = i;
    while (j + 1 < subset.length && subset[j + 1].sender === sender) j++;
    const burstLen = j - i + 1;

    if (burstLen >= 2) {
      doubleTextBySender[sender].count++;
      totalDoubleInstances++;
      if (burstLen > doubleTextBySender[sender].maxBurst) {
        doubleTextBySender[sender].maxBurst = burstLen;
      }
    }

    if (j + 1 < subset.length) {
      const replier = subset[j + 1].sender;
      const msFromFirst = subset[j + 1].dt.getTime() - subset[i].dt.getTime();
      const msFromLast = subset[j + 1].dt.getTime() - subset[j].dt.getTime();

      if (msFromFirst > maxWait[sender]) maxWait[sender] = msFromFirst;

      replyTimesAll[replier].push(msFromLast);
      allRepliesTotal++;
      if (msFromLast <= 5 * 60 * 1000) fastRepliesTotal++;
      if (msFromLast <= 6 * 3600 * 1000) {
        replyTimes6h[replier].push(msFromLast);
      }
    }
    i = j + 1;
  }

  /* Maximum silence gap between consecutive messages across the entire chat */
  for (let k = 1; k < subset.length; k++) {
    const silenceMs = subset[k].dt.getTime() - subset[k - 1].dt.getTime();
    if (silenceMs > maxGapMs) {
      maxGapMs = silenceMs;
      gapObj = { start: subset[k - 1], end: subset[k] };
    }
  }

  const combinedReplies = Object.values(replyTimesAll)
    .flat()
    .sort((a, b) => a - b);
  const medianReplyMin = combinedReplies.length
    ? Math.max(1, Math.round(combinedReplies[Math.floor(combinedReplies.length / 2)] / 60000))
    : 0;
  const fastReplyPct = allRepliesTotal
    ? Math.round((fastRepliesTotal / allRepliesTotal) * 100)
    : 0;

  const avgMinFor = (sender: string): number | null => {
    const pool = replyTimes6h[sender].length > 0 ? replyTimes6h[sender] : replyTimesAll[sender];
    if (!pool.length) return null;
    return Number((pool.reduce((a, b) => a + b, 0) / pool.length / 60000).toFixed(1));
  };

  const responseBySender: Record<string, { avgMin: number | null; label: string }> = {};
  rankedSenders.forEach(([s]) => {
    const avgMin = avgMinFor(s);
    responseBySender[s] = { avgMin, label: formatReplyMinutes(avgMin) };
  });

  const replierCandidates = rankedSenders
    .map(([s]) => ({
      sender: s,
      avgMin: responseBySender[s].avgMin,
      label: responseBySender[s].label,
    }))
    .filter((x): x is { sender: string; avgMin: number; label: string } => x.avgMin !== null)
    .sort((a, b) => a.avgMin - b.avgMin);

  const fastestReplier = replierCandidates.length > 0 ? replierCandidates[0] : null;

  const doubleLeader = rankedSenders
    .map(([s]) => ({ sender: s, ...doubleTextBySender[s] }))
    .sort((a, b) => b.count - a.count || b.maxBurst - a.maxBurst)[0];

  /* Weekdays */
  const maxWeekdayCount = Math.max(...weekdayCounts);
  const peakWeekdayIdx = weekdayCounts.indexOf(maxWeekdayCount);
  const weekdays: WeekdayStat[] = weekdayCounts.map((count, idx) => ({
    short: WEEKDAY_SHORT[idx],
    full: WEEKDAY_FULL[idx],
    count,
    pct: formatPct((count / total) * 100),
    peak: idx === peakWeekdayIdx && count > 0,
  }));

  /* Months (up to 12 most recent active months) */
  const sortedMonthKeys = Object.keys(monthMap).sort();
  const visibleMonthKeys = sortedMonthKeys.slice(-12);
  const peakMonthKey = sortedMonthKeys.reduce(
    (best, k) => (monthMap[k] > monthMap[best] ? k : best),
    sortedMonthKeys[0]
  );
  const months: MonthStat[] = visibleMonthKeys.map((k) => {
    const moIdx = Number(k.split('-')[1]) - 1;
    return { label: MONTH_NAMES[moIdx], count: monthMap[k], peak: k === peakMonthKey };
  });

  /* Peak hour & runner-ups */
  const rankedHours: HourRank[] = hourCounts
    .map((count, hour) => ({ hour, count }))
    .sort((a, b) => b.count - a.count);
  const peakHour = rankedHours[0];
  const runnerUps = rankedHours.slice(1, 3).filter((x) => x.count > 0);

  const gDays = Math.floor(maxGapMs / 86400000);
  const gHours = Math.floor((maxGapMs % 86400000) / 3600000);
  const gMins = Math.floor((maxGapMs % 3600000) / 60000);

  const fmtDur = (ms: number) => {
    if (ms <= 0) return '0 menit';
    const totalMin = Math.floor(ms / 60000);
    const totalHrs = Math.floor(totalMin / 60);
    const d = Math.floor(totalHrs / 24);
    if (d > 0) return `${d} hari ${totalHrs % 24} jam`;
    if (totalHrs > 0) return `${totalHrs} jam ${totalMin % 60} menit`;
    return `${totalMin} menit`;
  };

  const firstDt = subset[0].dt;
  const lastDt = subset[subset.length - 1].dt;
  const yearDisplay =
    yearFilter === 'ALL'
      ? firstDt.getFullYear() === lastDt.getFullYear()
        ? String(lastDt.getFullYear())
        : `${firstDt.getFullYear()} - ${lastDt.getFullYear()}`
      : String(yearFilter);

  const peakMoIdx = Number(peakMonthKey.split('-')[1]) - 1;

  /* Top 5 sender shares for group & 1-on-1 */
  const top5Senders = rankedSenders.slice(0, 5);
  const senderShares: SenderShare[] = top5Senders.map(([s, cnt]) => ({
    sender: s,
    count: cnt,
    pct: Number(((cnt / total) * 100).toFixed(1)),
    words: wordTotals[s],
    media: mediaCounts[s],
    stickers: stickerCounts[s],
    links: linkCounts[s],
    avgReplyMin: responseBySender[s].avgMin,
    avgReplyLabel: responseBySender[s].label,
    doubleTextCount: doubleTextBySender[s].count,
    maxBurst: doubleTextBySender[s].maxBurst,
    starterDays: firstByDay[s],
    starterAfter4h: convStarters4h[s],
    emojiTotal: emojiTotals[s],
    topEmojis: Object.entries(emojiMap[s])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
    topWords: Object.entries(wordMap[s])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6),
  }));

  const top5Sum = top5Senders.reduce((acc, [, c]) => acc + c, 0);
  const otherSendersCount = Math.max(0, rankedSenders.length - 5);
  const otherSendersMessages = Math.max(0, total - top5Sum);

  /* Verdict Scoring (6 transparent indicators between top 2 participants) */
  interface Indicator {
    label: string;
    winner: string | null;
    metricFor: (w: string, o: string) => string;
    descFor: (w: string, o: string) => string;
  }

  const avg1 = responseBySender[p1].avgMin;
  const avg2 = responseBySender[p2].avgMin;

  const indicators: Indicator[] = [
    {
      label: 'INISIATIF HARIAN',
      winner:
        firstByDay[p2] > firstByDay[p1]
          ? p2
          : firstByDay[p1] > firstByDay[p2]
            ? p1
            : null,
      metricFor: (w) => formatPct((firstByDay[w] / Math.max(dayList.length, 1)) * 100),
      descFor: (w, o) =>
        `Duluan di ${firstByDay[w]}/${dayList.length} hari aktif, vs ${o} (${firstByDay[o]} hari).`,
    },
    {
      label: 'PEMECAH HENING',
      winner:
        convStarters4h[p2] > convStarters4h[p1]
          ? p2
          : convStarters4h[p1] > convStarters4h[p2]
            ? p1
            : null,
      metricFor: (w, o) => `${convStarters4h[w]} vs ${convStarters4h[o]}`,
      descFor: () => 'Paling rajin buka obrolan setelah sepi 4+ jam.',
    },
    {
      label: 'KECEPATAN BALAS',
      winner:
        avg1 !== null && avg2 !== null && avg1 !== avg2 ? (avg2 < avg1 ? p2 : p1) : null,
      metricFor: (w) => responseBySender[w].label,
      descFor: (_w, o) =>
        `Rata-rata balas aktif, dibanding ${o} (${responseBySender[o].label}).`,
    },
    {
      label: 'MODE DOUBLE-TEXT',
      winner:
        doubleTextBySender[p2].count > doubleTextBySender[p1].count
          ? p2
          : doubleTextBySender[p1].count > doubleTextBySender[p2].count
            ? p1
            : null,
      metricFor: (w, o) => `${doubleTextBySender[w].count} vs ${doubleTextBySender[o].count}`,
      descFor: (w) =>
        `Kirim pesan beruntun, rekor ${doubleTextBySender[w].maxBurst} chat sekaligus.`,
    },
    {
      label: 'EKSPRESI EMOJI',
      winner:
        emojiTotals[p2] > emojiTotals[p1]
          ? p2
          : emojiTotals[p1] > emojiTotals[p2]
            ? p1
            : null,
      metricFor: (w, o) => `${emojiTotals[w]} vs ${emojiTotals[o]}`,
      descFor: (w) => {
        const topE = Object.entries(emojiMap[w])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 2);
        const ex = topE.length ? ` (${topE.map((x) => `${x[0]} ${x[1]}x`).join(' ')})` : '';
        return `Lebih ekspresif lewat emoji${ex}.`;
      },
    },
    {
      label: 'VOLUME & MEDIA',
      winner:
        counts[p2] + mediaCounts[p2] > counts[p1] + mediaCounts[p1]
          ? p2
          : counts[p1] + mediaCounts[p1] > counts[p2] + mediaCounts[p2]
            ? p1
            : null,
      metricFor: (w) => `${counts[w].toLocaleString('id-ID')} psn`,
      descFor: (w, o) =>
        `Plus ${mediaCounts[w]} media, vs ${o} (${mediaCounts[o]} media).`,
    },
  ];

  const score: Record<string, number> = { [p1]: 0, [p2]: 0 };
  indicators.forEach((ind) => {
    if (ind.winner) score[ind.winner]++;
  });

  let bucinWinner = p2;
  if (score[p1] > score[p2]) {
    bucinWinner = p1;
  } else if (score[p1] === score[p2]) {
    if (firstByDay[p1] > firstByDay[p2]) bucinWinner = p1;
    else if (firstByDay[p2] > firstByDay[p1]) bucinWinner = p2;
    else bucinWinner = counts[p1] >= counts[p2] ? p1 : p2;
  }
  const bucinOther = bucinWinner === p1 ? p2 : p1;

  const wonIndicators = indicators.filter((ind) => ind.winner === bucinWinner);
  const remainingIndicators = indicators.filter((ind) => ind.winner !== bucinWinner);
  const selectedFour = [...wonIndicators, ...remainingIndicators].slice(0, 4);

  const winnerReasons: BucinReason[] = selectedFour.map((ind) => ({
    label: ind.label,
    metric: ind.metricFor(bucinWinner, bucinOther),
    desc: ind.descFor(bucinWinner, bucinOther),
  }));

  const defenseParts: string[] = [];
  if (counts[bucinOther] >= counts[bucinWinner]) {
    defenseParts.push(`unggul jumlah pesan (${counts[bucinOther]} vs ${counts[bucinWinner]})`);
  } else {
    defenseParts.push(`kirim ${counts[bucinOther].toLocaleString('id-ID')} pesan`);
  }
  if (wordTotals[bucinOther] > wordTotals[bucinWinner]) {
    defenseParts.push(
      `ngetik lebih panjang (${wordTotals[bucinOther].toLocaleString('id-ID')} vs ${wordTotals[bucinWinner].toLocaleString('id-ID')} kata)`
    );
  }
  if (maxWait[bucinOther] >= maxWait[bucinWinner] && maxWait[bucinOther] > 0) {
    defenseParts.push(`pegang rekor sabar nunggu ${fmtDur(maxWait[bucinOther])}`);
  } else if (mediaCounts[bucinOther] > mediaCounts[bucinWinner]) {
    defenseParts.push(`lebih banyak kirim media (${mediaCounts[bucinOther]} vs ${mediaCounts[bucinWinner]})`);
  }

  const mainValue = gDays > 0 ? gDays : gHours > 0 ? gHours : gMins;
  const mainUnit = gDays > 0 ? 'HARI' : gHours > 0 ? 'JAM' : 'MENIT';

  const wordsPerSender: Record<string, [string, number][]> = {};
  const emojisPerSender: Record<string, [string, number][]> = {};
  rankedSenders.forEach(([s]) => {
    wordsPerSender[s] = Object.entries(wordMap[s])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    emojisPerSender[s] = Object.entries(emojiMap[s])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  });

  const pctMap: Record<string, number> = {};
  rankedSenders.forEach(([s, c]) => {
    pctMap[s] = Number(((c / total) * 100).toFixed(1));
  });

  return {
    p1,
    p2,
    isGroup,
    participantCount: rankedSenders.length,
    senderShares,
    otherSendersCount,
    otherSendersMessages,
    yearDisplay,
    periodLabel: `${fmtDate(firstDt)} sampai ${fmtDate(lastDt)}`,
    shortRange: `${MONTH_NAMES[firstDt.getMonth()]} ${firstDt.getFullYear()} sampai ${MONTH_NAMES[lastDt.getMonth()]} ${lastDt.getFullYear()}`,
    totalMessages: total,
    totalWords,
    totalMedia,
    totalStickers,
    totalLinks,
    avgWordsPerMessage: (totalWords / total).toFixed(1).replace('.', ','),
    avgMessagesPerActiveDay: avgPerDayNum.toFixed(1).replace('.', ','),
    activeDays: dayList.length,
    counts,
    pct: pctMap,
    textCounts,
    mediaCounts,
    stickerCounts,
    linkCounts,
    wordTotals,
    months,
    peakMonthLabel: `${MONTH_FULL[peakMoIdx]} (${monthMap[peakMonthKey].toLocaleString('id-ID')} pesan)`,
    weekdays,
    peakWeekday: {
      full: WEEKDAY_FULL[peakWeekdayIdx],
      count: maxWeekdayCount,
      pct: formatPct((maxWeekdayCount / total) * 100),
    },
    peakDate: {
      label: peakDayObj.date,
      fullLabel: peakDayObj.fullDate,
      count: peakDayObj.count,
      ratioVsAvg,
      topSender: peakDayTopSender,
    },
    firstByDay,
    convStarters4h,
    starterLeader,
    earliestChat: {
      time: fmtTime(earliestItem.dt),
      sender: earliestItem.sender,
      date: fmtDate(earliestItem.dt),
    },
    dayStarters: dayList,
    hourCounts,
    peakHour: {
      hour: peakHour.hour,
      count: peakHour.count,
      pct: formatPct((peakHour.count / total) * 100),
    },
    runnerUps,
    latestChat: {
      time: fmtTime(latestChatItem.dt),
      sender: latestChatItem.sender,
      date: fmtDate(latestChatItem.dt),
      lateNightCount,
    },
    topWordsOverall: Object.entries(overallWordMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8),
    words: wordsPerSender,
    topEmojisOverall: Object.entries(overallEmojiMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
    totalEmojisOverall,
    emojis: emojisPerSender,
    emojiTotals,
    longestMessage: longestMsg,
    doubleText: {
      leader: doubleLeader.sender,
      leaderCount: doubleLeader.count,
      leaderMaxBurst: doubleLeader.maxBurst,
      totalInstances: totalDoubleInstances,
      bySender: doubleTextBySender,
    },
    longestStreak: {
      days: bestStreakDays,
      startDate: dayMap[bestStartKey].date,
      endDate: dayMap[bestEndKey].date,
      totalMessages: bestStreakMsgs,
    },
    responseStats: {
      fastestReplier,
      medianReplyMin,
      fastReplyPct,
      bySender: responseBySender,
    },
    longestGap: {
      days: gDays,
      hours: gHours,
      minutes: gMins,
      totalHours: (maxGapMs / 3600000).toFixed(1).replace('.', ','),
      mainValue,
      mainUnit,
      mainLabel: `${mainValue} ${mainUnit}`,
      exactLabel:
        gDays > 0
          ? `${gHours} jam ${gMins} menit (${(maxGapMs / 3600000).toFixed(1).replace('.', ',')} jam total)`
          : `${gHours} jam ${gMins} menit tanpa balasan`,
      bridgeLabel: gDays > 0 ? `${gDays}h ${gHours}j` : gHours > 0 ? `${gHours}j ${gMins}m` : `${gMins}m`,
      shortLabel: fmtDur(maxGapMs),
      waiter: gapObj ? gapObj.start.sender : p1,
      replier: gapObj ? gapObj.end.sender : p2,
      startDate: gapObj ? fmtDate(gapObj.start.dt) : '-',
      startTime: gapObj ? fmtTime(gapObj.start.dt) : '-',
      endDate: gapObj ? fmtDate(gapObj.end.dt) : '-',
      endTime: gapObj ? fmtTime(gapObj.end.dt) : '-',
      p1MaxWait: fmtDur(maxWait[p1]),
      p2MaxWait: fmtDur(maxWait[p2]),
      medianReplyMin,
      fastReplyPct,
    },
    bucin: {
      winner: bucinWinner,
      other: bucinOther,
      verdictTitle: isGroup
        ? `${bucinWinner.toUpperCase()} PALING AKTIF`
        : `${bucinWinner.toUpperCase()} LEBIH BUCIN`,
      verdictHeading: isGroup
        ? 'Siapa penggerak utama obrolan grup?'
        : 'Jadi, siapa yang lebih bucin?',
      winnerScore: score[bucinWinner],
      totalIndicators: indicators.filter((ind) => ind.winner !== null).length,
      reasons: winnerReasons,
      defense: `Pembelaan buat ${bucinOther}: tetap ${defenseParts.join(', ')}.`,
      defenseName: bucinOther,
      defenseMessages: counts[bucinOther],
      defenseMaxWait: fmtDur(maxWait[bucinOther]),
    },
  };
}
