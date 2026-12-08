'use client';

import { Fragment, useMemo, useState } from 'react';
import { getWhatsAppEmojiUrls } from '@/lib/whatsapp-emoji';

const INLINE_EMOJI_SPLIT_RE =
  /((?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:[#*0-9]\uFE0F?\u20E3)|(?:\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]?(?:\u200D\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]?)*))/gu;

interface WhatsAppEmojiProps {
  emoji: string;
  size?: number;
  className?: string;
  decorative?: boolean;
}

export function WhatsAppEmoji({
  emoji,
  size = 20,
  className = '',
  decorative = false,
}: WhatsAppEmojiProps) {
  const urls = useMemo(() => getWhatsAppEmojiUrls(emoji), [emoji]);
  const [urlIndex, setUrlIndex] = useState(0);

  const currentUrl = urls[urlIndex];

  if (!currentUrl) {
    return (
      <span
        aria-hidden={decorative ? 'true' : undefined}
        className={`inline-block leading-none align-middle ${className}`}
        style={{ fontSize: size }}
      >
        {emoji}
      </span>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={currentUrl}
      alt={decorative ? '' : emoji}
      aria-hidden={decorative ? 'true' : undefined}
      width={size}
      height={size}
      crossOrigin="anonymous"
      decoding="async"
      onError={() => setUrlIndex((idx) => idx + 1)}
      className={`inline-block align-[-0.18em] shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

interface WhatsAppEmojiTextProps {
  text: string;
  size?: number;
}

export function WhatsAppEmojiText({ text, size = 15 }: WhatsAppEmojiTextProps) {
  const parts = useMemo(() => text.split(INLINE_EMOJI_SPLIT_RE), [text]);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (idx % 2 === 1) {
          return <WhatsAppEmoji key={`${part}-${idx}`} emoji={part} size={size} />;
        }
        return <Fragment key={idx}>{part}</Fragment>;
      })}
    </>
  );
}
