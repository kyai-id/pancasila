import {
  DEFAULT_LEADERBOARD_RECORDS,
  DOORS_DATA,
  LeaderboardRecord,
} from '../data/curriculumData';

export const RECORDS_STORAGE_KEY = 'sambung_menyambung_records_v1';
export const PROFILES_STORAGE_KEY = 'sambung_menyambung_profiles_v1';
export const CLOUD_WEBHOOK_STORAGE_KEY = 'sambung_menyambung_cloud_url_v1';
const BROADCAST_CHANNEL_NAME = 'sambung_menyambung_score_sync_v1';

export interface StudentProgressProfile {
  name: string;
  className: '4A' | '4B' | '4C';
  completedLayoutIds: string[];
  layoutScores: Record<string, number>;
  projectSubmitted: boolean;
  totalAttempts: number;
  correctAttempts: number;
  lastActivity: string;
  updatedAt: string;
}

function getStudentKey(name: string, className: string): string {
  return `${className.trim().toUpperCase()}__${name.trim().toLowerCase()}`;
}

export function formatIndonesianTimestamp(date = new Date()): string {
  return (
    date.toLocaleDateString('id-ID') +
    ' ' +
    date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  );
}

/**
 * Notify other tabs/windows on the same browser that student score data changed
 */
export function broadcastScoreUpdate(): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.postMessage({ type: 'RECORDS_UPDATED', timestamp: Date.now() });
      bc.close();
    }
  } catch {
    // Ignore BroadcastChannel errors in restricted contexts
  }
}

/**
 * Subscribe to real-time score updates across tabs/windows
 */
export function subscribeToScoreUpdates(onUpdate: () => void): () => void {
  let bc: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      bc.onmessage = () => {
        onUpdate();
      };
    }
  } catch {
    bc = null;
  }

  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === RECORDS_STORAGE_KEY || e.key === PROFILES_STORAGE_KEY) {
      onUpdate();
    }
  };
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener('storage', onStorage);
    if (bc) {
      bc.close();
    }
  };
}

/**
 * Load all leaderboard/admin records from localStorage
 */
export function loadRecordsFromStorage(): LeaderboardRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) {
      const initial = DEFAULT_LEADERBOARD_RECORDS.map((r) => ({
        ...r,
        isDemo: true,
      }));
      localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...DEFAULT_LEADERBOARD_RECORDS];
    }
    // Tag initial default names as demo if not explicitly tagged
    const defaultNames = new Set(
      DEFAULT_LEADERBOARD_RECORDS.map((d) => `${d.className}__${d.name.toLowerCase()}`)
    );
    return parsed.map((item: LeaderboardRecord) => {
      const key = `${item.className}__${(item.name || '').toLowerCase()}`;
      const isDefaultMatch =
        defaultNames.has(key) &&
        DEFAULT_LEADERBOARD_RECORDS.some(
          (d) =>
            d.name.toLowerCase() === (item.name || '').toLowerCase() &&
            d.className === item.className &&
            d.score === item.score &&
            d.completedAt === item.completedAt
        );
      return {
        ...item,
        door1Done: Number(item.door1Done ?? 0),
        door2Done: Number(item.door2Done ?? 0),
        score: Number(item.score ?? 0),
        accuracy: Number(item.accuracy ?? 100),
        projectDone: Boolean(item.projectDone),
        isDemo: item.isDemo ?? isDefaultMatch,
      };
    });
  } catch {
    return DEFAULT_LEADERBOARD_RECORDS.map((r) => ({ ...r, isDemo: true }));
  }
}

export function saveRecordsToStorage(records: LeaderboardRecord[]): LeaderboardRecord[] {
  const sorted = [...records].sort((a, b) => {
    // Sort real students with progress or higher scores cleanly
    if (b.score !== a.score) return b.score - a.score;
    const bDone = (b.door1Done ?? 0) + (b.door2Done ?? 0);
    const aDone = (a.door1Done ?? 0) + (a.door2Done ?? 0);
    return bDone - aDone;
  });
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(sorted));
  } catch {
    // Ignore quota errors
  }
  broadcastScoreUpdate();
  return sorted;
}

/**
 * Load or create a student's individual progress profile so multiple students
 * using the same device or returning to their session never overwrite each other.
 */
export function loadStudentProfile(
  name: string,
  className: '4A' | '4B' | '4C'
): StudentProgressProfile | null {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, StudentProgressProfile>;
    return map[getStudentKey(name, className)] || null;
  } catch {
    return null;
  }
}

export function saveStudentProfile(profile: StudentProgressProfile): void {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    const map: Record<string, StudentProgressProfile> = raw ? JSON.parse(raw) : {};
    map[getStudentKey(profile.name, profile.className)] = profile;
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota error
  }
}

/**
 * Upsert a single student record into master storage (keeps highest score / progress)
 */
export function upsertStudentRecord(
  entry: LeaderboardRecord,
  preferHighest = true
): LeaderboardRecord[] {
  const records = loadRecordsFromStorage();
  const cleanName = entry.name.trim();
  if (!cleanName) return records;

  const existingIdx = records.findIndex(
    (r) => r.name.trim().toLowerCase() === cleanName.toLowerCase() && r.className === entry.className
  );

  const normalizedEntry: LeaderboardRecord = {
    ...entry,
    name: cleanName,
    score: Math.max(0, Math.round(Number(entry.score) || 0)),
    door1Done: Math.min(6, Math.max(0, Math.round(Number(entry.door1Done) || 0))),
    door2Done: Math.min(9, Math.max(0, Math.round(Number(entry.door2Done) || 0))),
    projectDone: Boolean(entry.projectDone),
    accuracy: Math.min(100, Math.max(0, Math.round(Number(entry.accuracy) || 100))),
    completedAt: entry.completedAt || formatIndonesianTimestamp(),
    isDemo: false,
    lastActivity: entry.lastActivity,
  };

  if (existingIdx >= 0) {
    const prev = records[existingIdx];
    if (preferHighest && !prev.isDemo) {
      records[existingIdx] = {
        ...prev,
        ...normalizedEntry,
        score: Math.max(prev.score, normalizedEntry.score),
        door1Done: Math.max(prev.door1Done, normalizedEntry.door1Done),
        door2Done: Math.max(prev.door2Done, normalizedEntry.door2Done),
        projectDone: prev.projectDone || normalizedEntry.projectDone,
        isDemo: false,
      };
    } else {
      records[existingIdx] = normalizedEntry;
    }
  } else {
    records.push(normalizedEntry);
  }

  const saved = saveRecordsToStorage(records);
  // Also fire non-blocking cloud webhook sync if configured
  void pushRecordToCloud(normalizedEntry);
  return saved;
}

/**
 * Delete a specific student record from the Admin Dashboard
 */
export function deleteStudentRecord(name: string, className: '4A' | '4B' | '4C'): LeaderboardRecord[] {
  const records = loadRecordsFromStorage().filter(
    (r) => !(r.name.trim().toLowerCase() === name.trim().toLowerCase() && r.className === className)
  );
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const map = JSON.parse(raw) as Record<string, StudentProgressProfile>;
      delete map[getStudentKey(name, className)];
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore
  }
  return saveRecordsToStorage(records);
}

/**
 * Remove only the 4 demo records so only real student scores remain
 */
export function removeDemoRecordsOnly(): LeaderboardRecord[] {
  const records = loadRecordsFromStorage().filter((r) => !r.isDemo);
  return saveRecordsToStorage(records);
}

/**
 * Compute student record from their current session state and persist both profile & leaderboard entry
 */
export function persistStudentSessionProgress(params: {
  playerName: string;
  playerClass: '4A' | '4B' | '4C';
  completedLayoutIds: string[];
  layoutScores: Record<string, number>;
  projectSubmitted: boolean;
  totalAttempts: number;
  correctAttempts: number;
  lastActivity?: string;
}): LeaderboardRecord[] {
  const {
    playerName,
    playerClass,
    completedLayoutIds,
    layoutScores,
    projectSubmitted,
    totalAttempts,
    correctAttempts,
    lastActivity,
  } = params;

  const cleanName = playerName.trim();
  if (!cleanName || !playerClass) return loadRecordsFromStorage();

  const nowStr = formatIndonesianTimestamp();
  const scoreSum =
    Object.values(layoutScores).reduce((a, b) => a + b, 0) + (projectSubmitted ? 500 : 0);
  const acc =
    totalAttempts > 0 ? Math.min(100, Math.round((correctAttempts / totalAttempts) * 100)) : 100;

  const d1Count = DOORS_DATA[0].layouts.filter((l) => completedLayoutIds.includes(l.id)).length;
  const d2Count = DOORS_DATA[1].layouts.filter((l) => completedLayoutIds.includes(l.id)).length;

  // 1. Save individual student profile
  saveStudentProfile({
    name: cleanName,
    className: playerClass,
    completedLayoutIds,
    layoutScores,
    projectSubmitted,
    totalAttempts,
    correctAttempts,
    lastActivity: lastActivity || 'Sedang Mengerjakan',
    updatedAt: nowStr,
  });

  // 2. Upsert into master leaderboard/admin records
  const entry: LeaderboardRecord = {
    name: cleanName,
    className: playerClass,
    score: scoreSum,
    door1Done: d1Count,
    door2Done: d2Count,
    projectDone: projectSubmitted,
    accuracy: acc,
    completedAt: nowStr,
    isDemo: false,
    lastActivity: lastActivity || `Pintu 1 (${d1Count}/6) · Pintu 2 (${d2Count}/9)`,
  };

  return upsertStudentRecord(entry, true);
}

/**
 * Encode a student record into a compact, portable SM4-... score token
 * that works across any device on GitHub Pages without requiring a backend.
 */
export function encodeScoreToken(record: LeaderboardRecord): string {
  const payload = {
    n: record.name.trim(),
    c: record.className,
    s: record.score,
    d1: record.door1Done ?? 0,
    d2: record.door2Done ?? 0,
    p: record.projectDone ? 1 : 0,
    a: record.accuracy ?? 100,
    t: record.completedAt,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `SM4-${b64}`;
}

export function decodeScoreToken(token: string): LeaderboardRecord | null {
  try {
    const cleaned = token.trim().replace(/^SM4-/i, '');
    const b64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const binary = atob(b64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const obj = JSON.parse(json);
    if (!obj || typeof obj.n !== 'string') return null;
    const cls = obj.c === '4B' || obj.c === '4C' ? obj.c : '4A';
    return {
      name: obj.n.trim(),
      className: cls,
      score: Number(obj.s) || 0,
      door1Done: Number(obj.d1) || 0,
      door2Done: Number(obj.d2) || 0,
      projectDone: Boolean(obj.p),
      accuracy: Number(obj.a) || 100,
      completedAt: typeof obj.t === 'string' ? obj.t : formatIndonesianTimestamp(),
      isDemo: false,
      lastActivity: 'Setor Kode Skor',
    };
  } catch {
    return null;
  }
}

/**
 * Parse and import one or multiple student score tokens (SM4-...) or JSON records
 * pasted from WhatsApp, Google Classroom, or exported JSON files.
 */
export function importScoreTokensFromText(rawText: string): {
  importedCount: number;
  records: LeaderboardRecord[];
} {
  let importedCount = 0;
  let currentRecords = loadRecordsFromStorage();

  // 1. Check for SM4-... tokens anywhere in the text
  const tokenRegex = /SM4-[A-Za-z0-9_-]{12,}/g;
  const matches = rawText.match(tokenRegex) || [];
  for (const token of matches) {
    const decoded = decodeScoreToken(token);
    if (decoded && decoded.name) {
      currentRecords = upsertStudentRecord(decoded, true);
      importedCount++;
    }
  }

  // 2. If no SM4- tokens found, try parsing as JSON (single record or array of records)
  if (importedCount === 0) {
    try {
      const parsed = JSON.parse(rawText.trim());
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of arr) {
        if (item && typeof item.name === 'string') {
          const cls = item.className === '4B' || item.className === '4C' ? item.className : '4A';
          currentRecords = upsertStudentRecord(
            {
              name: item.name,
              className: cls,
              score: Number(item.score) || 0,
              door1Done: Number(item.door1Done) || 0,
              door2Done: Number(item.door2Done) || 0,
              projectDone: Boolean(item.projectDone),
              accuracy: Number(item.accuracy) || 100,
              completedAt: item.completedAt || formatIndonesianTimestamp(),
              isDemo: false,
            },
            true
          );
          importedCount++;
        }
      }
    } catch {
      // Not valid JSON
    }
  }

  return { importedCount, records: currentRecords };
}

/**
 * Automatically check URL query string (?skor=SM4-... or ?cloud=...) on page load
 * so teachers clicking a student's score link on GitHub Pages automatically collect the score.
 */
export function consumeUrlScoreAndCloudParams(): {
  importedStudentName: string | null;
  records: LeaderboardRecord[];
} {
  try {
    const url = new URL(window.location.href);
    const cloudParam = url.searchParams.get('cloud');
    if (cloudParam && /^https?:\/\//i.test(cloudParam)) {
      setCloudSyncUrl(cloudParam);
    }

    const skorParam = url.searchParams.get('skor');
    if (skorParam) {
      const { importedCount, records } = importScoreTokensFromText(skorParam);
      if (importedCount > 0) {
        const decoded = decodeScoreToken(skorParam);
        url.searchParams.delete('skor');
        window.history.replaceState({}, document.title, url.toString());
        return {
          importedStudentName: decoded?.name || 'Murid',
          records,
        };
      }
    }
  } catch {
    // Ignore URL parsing errors
  }
  return { importedStudentName: null, records: loadRecordsFromStorage() };
}

/**
 * Optional Cloud / Google Spreadsheet Apps Script Webhook Sync for GitHub Pages
 */
export function getCloudSyncUrl(): string {
  try {
    return localStorage.getItem(CLOUD_WEBHOOK_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setCloudSyncUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (trimmed) {
      localStorage.setItem(CLOUD_WEBHOOK_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(CLOUD_WEBHOOK_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}

export async function pushRecordToCloud(record: LeaderboardRecord): Promise<boolean> {
  const endpoint = getCloudSyncUrl();
  if (!endpoint || !/^https?:\/\//i.test(endpoint)) return false;

  try {
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'upsert_score',
        record,
        token: encodeScoreToken(record),
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function pullRecordsFromCloud(): Promise<{
  syncedCount: number;
  records: LeaderboardRecord[];
}> {
  const endpoint = getCloudSyncUrl();
  if (!endpoint || !/^https?:\/\//i.test(endpoint)) {
    return { syncedCount: 0, records: loadRecordsFromStorage() };
  }

  try {
    const res = await fetch(endpoint, { method: 'GET' });
    const text = await res.text();
    const { importedCount, records } = importScoreTokensFromText(text);
    return { syncedCount: importedCount, records };
  } catch {
    return { syncedCount: 0, records: loadRecordsFromStorage() };
  }
}
