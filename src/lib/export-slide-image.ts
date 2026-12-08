import { toBlob, toPng } from 'html-to-image';

export interface ExportSlideOptions {
  element: HTMLElement;
  filename: string;
  backgroundColor: string;
  pixelRatio?: number;
}

function shouldIncludeNode(node: HTMLElement): boolean {
  if (node instanceof HTMLElement) {
    if (node.dataset.exportIgnore === 'true') return false;
    if (node.getAttribute('data-html2canvas-ignore') === 'true') return false;
  }
  return true;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}

function triggerDataUrlDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportSlideAsPng({
  element,
  filename,
  backgroundColor,
  pixelRatio = 3,
}: ExportSlideOptions): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      /* Continue even if fonts API rejects */
    }
  }

  element.classList.add('exporting-slide');

  /* Wait two animation frames so temporary layout expansion applies cleanly */
  await new Promise<void>((resolve) =>
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
  );

  const captureOptions = {
    pixelRatio,
    backgroundColor,
    cacheBust: true,
    filter: shouldIncludeNode,
  };

  try {
    const blob = await toBlob(element, captureOptions);
    if (blob) {
      triggerBlobDownload(blob, filename);
      return;
    }
    const dataUrl = await toPng(element, captureOptions);
    triggerDataUrlDownload(dataUrl, filename);
  } finally {
    element.classList.remove('exporting-slide');
  }
}
