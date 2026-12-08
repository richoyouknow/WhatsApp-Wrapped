'use client';

import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { StoryExperience } from '@/components/StoryExperience';
import { UploadLanding, type UploadStatus } from '@/components/UploadLanding';
import {
  computeWrappedStats,
  extractTextFromZip,
  parseRawChatMessages,
  type RawChatMessage,
  type WrappedStats,
} from '@/lib/whatsapp-parser';

export default function HomePage() {
  const [allMessages, setAllMessages] = useState<RawChatMessage[]>([]);
  const [availableYears, setAvailableYears] = useState<string[]>([]);
  const [activeYearFilter, setActiveYearFilter] = useState<string>('ALL');
  const [wrappedData, setWrappedData] = useState<WrappedStats | null>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus | null>(null);

  const handleFile = async (file: File) => {
    const lower = file.name.toLowerCase();
    const isZip =
      lower.endsWith('.zip') ||
      file.type === 'application/zip' ||
      file.type === 'application/x-zip-compressed';
    const isTxt = lower.endsWith('.txt') || file.type === 'text/plain';

    if (!isZip && !isTxt) {
      setUploadStatus({
        type: 'error',
        message:
          'Format file tidak didukung. Pilih file .zip atau .txt hasil Ekspor Chat dari WhatsApp.',
      });
      return;
    }

    setUploadStatus({
      type: 'loading',
      message: `Sedang membaca dan menghitung pesan dari ${file.name}...`,
    });

    try {
      let rawText = '';
      if (isZip) {
        const buf = await file.arrayBuffer();
        rawText = await extractTextFromZip(buf);
      } else {
        rawText = await file.text();
      }

      if (!rawText || !rawText.trim()) {
        setUploadStatus({
          type: 'empty',
          message:
            'File ini kosong. Pastikan file berasal dari fitur Ekspor Chat WhatsApp lalu coba lagi.',
        });
        return;
      }

      const parsed = parseRawChatMessages(rawText);
      if (parsed.length < 2) {
        setUploadStatus({
          type: 'empty',
          message:
            'Tidak ada pesan WhatsApp yang terbaca di file ini. Pastikan format export standar WhatsApp (.zip atau .txt) tanpa diubah.',
        });
        return;
      }

      const uniqueSenders = new Set(parsed.map((m) => m.sender));
      if (uniqueSenders.size < 2) {
        setUploadStatus({
          type: 'empty',
          message:
            'Chat hanya berisi 1 pengirim. Pilih export obrolan yang berisi minimal 2 orang.',
        });
        return;
      }

      const years = Array.from(new Set(parsed.map((m) => String(m.dt.getFullYear())))).sort();
      const latestYear = years[years.length - 1];

      let stats = computeWrappedStats(parsed, latestYear);
      let chosenFilter = latestYear;
      if (!stats) {
        chosenFilter = 'ALL';
        stats = computeWrappedStats(parsed, 'ALL');
      }

      if (!stats) {
        setUploadStatus({
          type: 'empty',
          message:
            'Data obrolan dua pihak belum cukup untuk dihitung. Coba file export chat lainnya.',
        });
        return;
      }

      setAllMessages(parsed);
      setAvailableYears(years);
      setActiveYearFilter(chosenFilter);
      setWrappedData(stats);
      setUploadStatus(null);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'ZIP_NO_TXT') {
        setUploadStatus({
          type: 'empty',
          message:
            'File .zip ini tidak berisi file .txt chat WhatsApp. Pastikan mengekspor chat dengan opsi Tanpa Media.',
        });
      } else if (code === 'NO_DEFLATE') {
        setUploadStatus({
          type: 'error',
          message:
            'Browser ini belum mendukung ekstrak .zip otomatis. Ekstrak file .txt terlebih dulu lalu unggah file .txt-nya.',
        });
      } else {
        setUploadStatus({
          type: 'error',
          message:
            'Gagal membaca file karena rusak atau bukan arsip export WhatsApp. Coba pilih ulang file .zip atau .txt.',
        });
      }
    }
  };

  const handleSelectYear = (year: string) => {
    const nextStats = computeWrappedStats(allMessages, year);
    if (!nextStats) return;
    setActiveYearFilter(year);
    setWrappedData(nextStats);
  };

  const handleBackToUpload = () => {
    setWrappedData(null);
    setUploadStatus(null);
  };

  return (
    <AnimatePresence mode="wait">
      {wrappedData ? (
        <StoryExperience
          key="story"
          data={wrappedData}
          availableYears={availableYears}
          activeYearFilter={activeYearFilter}
          onSelectYear={handleSelectYear}
          onBackToUpload={handleBackToUpload}
        />
      ) : (
        <UploadLanding key="upload" status={uploadStatus} onSelectFile={handleFile} />
      )}
    </AnimatePresence>
  );
}
