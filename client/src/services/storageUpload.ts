import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase.js';

const MAX_DIMENSION = 1200;

export interface UploadMediaResult {
  url: string;
  mediaType: 'image' | 'video';
  source: 'firebase' | 'local-fallback';
  warning?: string;
}

export type UploadImageResult = UploadMediaResult;

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read media file.'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}

async function optimizeRasterImage(file: File): Promise<{ blob: Blob; contentType: string }> {
  if (file.type === 'image/svg+xml' || file.size <= 250 * 1024) {
    return { blob: file, contentType: file.type || 'image/jpeg' };
  }

  const rawDataUrl = await fileToDataUrl(file);
  return new Promise(resolve => {
    const img = new Image();
    img.onerror = () => resolve({ blob: file, contentType: file.type || 'image/jpeg' });
    img.onload = () => {
      let { width, height } = img;
      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        if (width >= height) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        } else {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ blob: file, contentType: file.type || 'image/jpeg' });
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        blob => {
          if (blob) {
            resolve({ blob, contentType: 'image/jpeg' });
          } else {
            resolve({ blob: file, contentType: file.type || 'image/jpeg' });
          }
        },
        'image/jpeg',
        0.85
      );
    };
    img.src = rawDataUrl;
  });
}

export async function uploadMediaToFirebase(
  file: File,
  folder = 'cms',
  onProgress?: (pct: number) => void
): Promise<UploadMediaResult> {
  const isVideo = file.type.startsWith('video/');
  const mediaType: 'image' | 'video' = isVideo ? 'video' : 'image';

  const { blob, contentType } = isVideo
    ? { blob: file, contentType: file.type || 'video/mp4' }
    : await optimizeRasterImage(file);

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${folder}/${mediaType}s/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, storagePath);

  try {
    const url = await new Promise<string>((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, blob, { contentType });

      const timeoutMs = isVideo ? 60000 : 20000;
      const timeoutId = window.setTimeout(() => {
        task.cancel();
        reject(new Error('Firebase upload timed out.'));
      }, timeoutMs);

      task.on(
        'state_changed',
        snapshot => {
          if (snapshot.totalBytes > 0 && onProgress) {
            const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
            onProgress(pct);
          }
        },
        err => {
          window.clearTimeout(timeoutId);
          reject(err);
        },
        async () => {
          window.clearTimeout(timeoutId);
          try {
            const downloadUrl = await getDownloadURL(task.snapshot.ref);
            resolve(downloadUrl);
          } catch (err) {
            reject(err);
          }
        }
      );
    });

    return { url, mediaType, source: 'firebase' };
  } catch (err: any) {
    // Only data-URL fallback for images (videos are too large for localStorage)
    if (!isVideo) {
      const fallbackUrl = await fileToDataUrl(blob);
      const code = err?.code ? ` (${err.code})` : '';
      return {
        url: fallbackUrl,
        mediaType,
        source: 'local-fallback',
        warning: `Firebase Storage upload blocked${code} — saved locally as fallback. Check Firebase Storage rules.`
      };
    }
    throw err;
  }
}

export const uploadCmsImageToFirebase = uploadMediaToFirebase;
