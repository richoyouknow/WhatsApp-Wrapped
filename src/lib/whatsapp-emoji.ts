const APPLE_EMOJI_CDN =
  'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64';

/**
 * Convert an emoji grapheme cluster into ordered candidate unified hex filenames
 * matching emoji-datasource-apple (the glossy Apple/WhatsApp Web emoji set).
 */
export function getWhatsAppEmojiUrls(emoji: string): string[] {
  const codepoints: string[] = [];
  for (const ch of Array.from(emoji)) {
    const cp = ch.codePointAt(0);
    if (cp !== undefined) {
      codepoints.push(cp.toString(16).toLowerCase());
    }
  }
  if (!codepoints.length) return [];

  const exact = codepoints.join('-');
  const withoutFe0f = codepoints.filter((c) => c !== 'fe0f').join('-');
  const candidates = new Set<string>();

  if (exact) candidates.add(exact);
  if (withoutFe0f && withoutFe0f !== exact) candidates.add(withoutFe0f);
  if (codepoints.length === 1 && codepoints[0] !== 'fe0f') {
    candidates.add(`${codepoints[0]}-fe0f`);
  }

  return Array.from(candidates).map((hex) => `${APPLE_EMOJI_CDN}/${hex}.png`);
}

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadSingleImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Preload a CORS-safe WhatsApp/Apple-style emoji PNG for Canvas drawImage().
 * Returns null if offline or unavailable so callers can cleanly fall back to text.
 */
export function loadWhatsAppEmojiImage(emoji: string): Promise<HTMLImageElement | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  const cached = imageCache.get(emoji);
  if (cached) return cached;

  const task = (async () => {
    const urls = getWhatsAppEmojiUrls(emoji);
    for (const url of urls) {
      const img = await loadSingleImage(url);
      if (img) return img;
    }
    return null;
  })();

  imageCache.set(emoji, task);
  return task;
}
