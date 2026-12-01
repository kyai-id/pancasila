export interface StudentVideoRecord {
  id: string;
  studentName: string;
  className: string;
  blob: Blob;
  durationSec: number;
  originalMB: string;
  compressedMB: string;
  uploadedAt: string;
}

const DB_NAME = 'SambungMenyambungVideoDB';
const DB_STORE = 'studentVideos';

function openVideoDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = (e.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function saveVideoRecordToDB(videoRecord: StudentVideoRecord): Promise<boolean> {
  try {
    const db = await openVideoDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(videoRecord);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    return false;
  }
}

export async function getAllVideosFromDB(): Promise<StudentVideoRecord[]> {
  try {
    const db = await openVideoDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readonly');
      const req = tx.objectStore(DB_STORE).getAll();
      req.onsuccess = () => resolve((req.result as StudentVideoRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function clearAllVideosDB(): Promise<void> {
  try {
    const db = await openVideoDB();
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).clear();
  } catch {
    // Ignore errors
  }
}

export async function compressVideoWithQualityPreserved(
  file: File,
  onProgress: (percent: number) => void
): Promise<{
  blob: Blob;
  durationSec: number;
  originalSize: number;
  compressedSize: number;
}> {
  return new Promise((resolve) => {
    const rawUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.src = rawUrl;
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = async () => {
      const duration = Math.min(video.duration || 30, 62);
      if (file.size < 2.5 * 1024 * 1024 || typeof MediaRecorder === 'undefined') {
        onProgress(100);
        URL.revokeObjectURL(rawUrl);
        resolve({
          blob: file,
          durationSec: Math.round(video.duration || 35),
          originalSize: file.size,
          compressedSize: file.size,
        });
        return;
      }

      const maxSide = 720;
      let targetW = video.videoWidth || 640;
      let targetH = video.videoHeight || 480;
      if (Math.max(targetW, targetH) > maxSide) {
        const scale = maxSide / Math.max(targetW, targetH);
        targetW = Math.round((targetW * scale) / 2) * 2;
        targetH = Math.round((targetH * scale) / 2) * 2;
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const cctx = canvas.getContext('2d');

      const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      if (!chosenMime || !cctx) {
        onProgress(100);
        URL.revokeObjectURL(rawUrl);
        resolve({
          blob: file,
          durationSec: Math.round(video.duration || 35),
          originalSize: file.size,
          compressedSize: file.size,
        });
        return;
      }

      const stream = canvas.captureStream(24);
      try {
        const vidWithCapture = video as HTMLVideoElement & { captureStream?: () => MediaStream };
        const vidStream = vidWithCapture.captureStream ? vidWithCapture.captureStream() : null;
        if (vidStream && vidStream.getAudioTracks().length > 0) {
          vidStream.getAudioTracks().forEach((track) => stream.addTrack(track));
        }
      } catch {
        // Ignore audio stream capture fallback
      }

      const recorder = new MediaRecorder(stream, {
        mimeType: chosenMime,
        videoBitsPerSecond: 850000,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const outBlob = new Blob(chunks, { type: chosenMime });
        const finalBlob = outBlob.size > 0 && outBlob.size < file.size ? outBlob : file;
        URL.revokeObjectURL(rawUrl);
        onProgress(100);
        resolve({
          blob: finalBlob,
          durationSec: Math.round(duration),
          originalSize: file.size,
          compressedSize: finalBlob.size,
        });
      };

      recorder.start(250);
      video.currentTime = 0;
      await video.play().catch(() => {});

      const drawFrame = () => {
        if (video.paused || video.ended || video.currentTime >= duration) {
          if (recorder.state !== 'inactive') recorder.stop();
          return;
        }
        cctx.drawImage(video, 0, 0, targetW, targetH);
        const pct = Math.min(98, Math.round((video.currentTime / duration) * 100));
        onProgress(pct);
        requestAnimationFrame(drawFrame);
      };
      drawFrame();
    };

    video.onerror = () => {
      URL.revokeObjectURL(rawUrl);
      onProgress(100);
      resolve({
        blob: file,
        durationSec: 30,
        originalSize: file.size,
        compressedSize: file.size,
      });
    };
  });
}
