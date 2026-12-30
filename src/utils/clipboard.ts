/**
 * Copies text to clipboard using the modern Clipboard API with a reliable
 * hidden-textarea execCommand fallback for sandboxed iframes and iOS WebViews.
 */
export async function copyTextSafely(text: string): Promise<boolean> {
  if (!text) return false;

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when Permissions-Policy or non-HTTPS blocks async clipboard
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);

    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

/**
 * Reads an uploaded image file and resizes/compresses it cleanly on canvas
 * so high-resolution iPad/phone photos fit well under API payload limits.
 */
export function compressImageFileToDataUrl(
  file: File,
  maxDimension = 760,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('ملف الصورة فارغ.'));
        return;
      }

      // Skip canvas re-encoding for small SVGs
      if (file.type === 'image/svg+xml' && dataUrl.length < 250_000) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('ملف الصورة غير صالح أو تالف.'));
      img.onload = () => {
        const scale = Math.min(
          1,
          maxDimension / Math.max(img.width || 1, img.height || 1),
        );
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Preserve transparency for PNG/WebP logos; use JPEG for large opaque photos
        const prefersPng =
          file.type === 'image/png' || file.type === 'image/webp';
        let output = prefersPng
          ? canvas.toDataURL('image/webp', 0.88)
          : canvas.toDataURL('image/jpeg', 0.86);

        if (output.length > 650_000) {
          output = canvas.toDataURL('image/jpeg', 0.78);
        }

        resolve(output);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
