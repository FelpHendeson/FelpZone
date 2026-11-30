import { isContinuable, makeEnvelope, validateEnvelope, type GameState, type SaveEnvelope, type SaveIssue } from '@eof/engine';

/**
 * Persistência local em IndexedDB (por origem e perfil). Escrita atômica por transação:
 * o slot anterior vira backup antes da gravação (TDD-03 / QA-13). Sem sync.
 */
const DB = 'echoes-of-fate';
const STORE = 'saves';
const VERSION = 1;

export type Slot = 'auto' | 'checkpoint' | 'manual';
export interface SaveRecord { key: string; slot: Slot; backup: boolean; envelope: SaveEnvelope }

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('IndexedDB indisponível')); return; }
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'key' });
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('falha ao abrir IndexedDB'));
  });
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

const keyOf = (profile: string, slot: Slot, backup = false) => `${profile}:${slot}${backup ? ':bak' : ''}`;

export async function writeSave(profile: string, slot: Slot, state: GameState, label: string): Promise<void> {
  // Snapshot síncrono ANTES de qualquer await: o jogo continua mutando o estado enquanto o
  // IndexedDB abre/clona. Sem isso o hash não bate com o conteúdo gravado (causa do QA-F41-01).
  const snapshot = JSON.parse(JSON.stringify(state)) as GameState;
  const envelope = makeEnvelope(snapshot, profile, label);
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const get = store.get(keyOf(profile, slot));
    get.onsuccess = () => {
      const prev = get.result as SaveRecord | undefined;
      if (prev) store.put({ ...prev, key: keyOf(profile, slot, true), backup: true });
      store.put({ key: keyOf(profile, slot), slot, backup: false, envelope } satisfies SaveRecord);
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('falha ao salvar'));
    tx.onabort = () => reject(tx.error ?? new Error('gravação abortada (armazenamento cheio?)'));
  });
}

/** Lê um slot; se o principal estiver corrompido, recorre ao backup. */
export async function readSave(profile: string, slot: Slot): Promise<{ envelope: SaveEnvelope; fromBackup: boolean } | null> {
  const db = await openDb();
  const get = (key: string) => new Promise<SaveRecord | undefined>((resolve, reject) => {
    const r = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
    r.onsuccess = () => resolve(r.result as SaveRecord | undefined);
    r.onerror = () => reject(r.error);
  });
  for (const backup of [false, true]) {
    const rec = await get(keyOf(profile, slot, backup));
    if (!rec) continue;
    const v = validateEnvelope(JSON.stringify(rec.envelope));
    if (v.ok) return { envelope: v.envelope, fromBackup: backup };
  }
  return null;
}

export async function latestSave(profile: string): Promise<{ slot: Slot; envelope: SaveEnvelope; fromBackup: boolean } | null> {
  let best: { slot: Slot; envelope: SaveEnvelope; fromBackup: boolean } | null = null;
  for (const slot of ['manual', 'auto', 'checkpoint'] as Slot[]) {
    const r = await readSave(profile, slot).catch(() => null);
    // Escolhe o registro mais novo ANTES de verificar se está vivo. Ignorar uma morte aqui
    // faria o menu ressuscitar a trajetória pelo save manual/checkpoint anterior.
    if (r && (!best || r.envelope.savedAt > best.envelope.savedAt
      || (r.envelope.savedAt === best.envelope.savedAt && !isContinuable(r.envelope.state)))) best = { slot, ...r };
  }
  return best && isContinuable(best.envelope.state) ? best : null;
}

export async function clearProfile(profile: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    for (const slot of ['auto', 'checkpoint', 'manual'] as Slot[]) for (const b of [false, true]) store.delete(keyOf(profile, slot, b));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function readSetting<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve) => {
    const r = db.transaction('settings', 'readonly').objectStore('settings').get(key);
    r.onsuccess = () => resolve(r.result as T | undefined);
    r.onerror = () => resolve(undefined);
  });
}

export async function writeSetting(key: string, value: unknown): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('settings', 'readwrite');
    tx.objectStore('settings').put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/** Pede persistência ao navegador quando suportado (não garantida). */
export async function requestPersistence(): Promise<boolean> {
  try { return (await navigator.storage?.persist?.()) ?? false; } catch { return false; }
}

// ---------------------------------------------------------------- export/import

export function exportFileName(state: GameState): string {
  const name = (state.character?.name ?? 'save').replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 24);
  return `echoes-of-fate_${name}_t${state.tick}.json`;
}

/** Exporta via Web Share (arquivos) quando suportado, senão download. */
export async function exportSave(state: GameState, profile: string): Promise<'shared' | 'downloaded'> {
  const env = makeEnvelope(state, profile, 'exportado');
  const text = JSON.stringify(env);
  const name = exportFileName(state);
  const file = typeof File !== 'undefined' ? new File([text], name, { type: 'application/json' }) : null;
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  if (coarse && file && nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title: 'Save — Echoes of Fate' }); return 'shared'; } catch { /* cancelado: cai no download */ }
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}

export async function readImportFile(file: File): Promise<{ ok: true; envelope: SaveEnvelope } | { ok: false; issues: SaveIssue[] }> {
  if (file.size > 10 * 1024 * 1024) return { ok: false, issues: [{ path: '$', message: 'arquivo excede 10 MiB' }] };
  return validateEnvelope(await file.text());
}
