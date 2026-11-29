import { CONTENT_VERSION, SCHEMA_VERSION } from './constants';
import { hashValue } from './hash';
import type { GameState } from './types';

export const SAVE_FORMAT = 'eof-save';
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024;

/** Envelope portátil (TDD-03 / XP-06). */
export interface SaveEnvelope {
  format: typeof SAVE_FORMAT;
  formatVersion: 1;
  schemaVersion: number;
  contentVersion: string;
  savedAt: string;
  profileId: string;
  label: string;
  hash: string;
  state: GameState;
}

export function makeEnvelope(state: GameState, profileId: string, label: string, savedAt = new Date().toISOString()): SaveEnvelope {
  return { format: SAVE_FORMAT, formatVersion: 1, schemaVersion: state.schemaVersion, contentVersion: state.contentVersion, savedAt, profileId, label, hash: hashValue(state), state };
}

export interface SaveIssue { path: string; message: string }

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Valida envelope importado: tamanho, formato, versão, ids e integridade. Erros com caminho (QA-11/13). */
export function validateEnvelope(raw: string): { ok: true; envelope: SaveEnvelope } | { ok: false; issues: SaveIssue[] } {
  const issues: SaveIssue[] = [];
  if (raw.length > MAX_IMPORT_BYTES) return { ok: false, issues: [{ path: '$', message: 'arquivo excede 10 MiB' }] };
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return { ok: false, issues: [{ path: '$', message: 'JSON inválido' }] }; }
  if (!isObj(data)) return { ok: false, issues: [{ path: '$', message: 'raiz deve ser objeto' }] };
  if (data.format !== SAVE_FORMAT) issues.push({ path: '$.format', message: 'não é um save de Echoes of Fate' });
  if (data.formatVersion !== 1) issues.push({ path: '$.formatVersion', message: 'versão de formato desconhecida' });
  if (data.schemaVersion !== SCHEMA_VERSION) issues.push({ path: '$.schemaVersion', message: `schema ${String(data.schemaVersion)} não suportado (esperado ${SCHEMA_VERSION})` });
  if (typeof data.contentVersion !== 'string') issues.push({ path: '$.contentVersion', message: 'ausente' });
  const st = data.state;
  if (!isObj(st)) { issues.push({ path: '$.state', message: 'ausente' }); return { ok: false, issues }; }
  if (!Number.isInteger(st.tick) || (st.tick as number) < 0) issues.push({ path: '$.state.tick', message: 'inteiro ≥ 0' });
  if (!Number.isInteger(st.seed)) issues.push({ path: '$.state.seed', message: 'inteiro obrigatório' });
  if (!Array.isArray(st.rngState) || st.rngState.length !== 4) issues.push({ path: '$.state.rngState', message: 'estado de RNG inválido' });
  if (!isObj(st.entities)) issues.push({ path: '$.state.entities', message: 'objeto obrigatório' });
  else for (const [k, e] of Object.entries(st.entities)) {
    if (!isObj(e) || e.id !== k) issues.push({ path: `$.state.entities.${k}`, message: 'id inconsistente' });
    else if (typeof e.hp !== 'number' || e.hp < 0) issues.push({ path: `$.state.entities.${k}.hp`, message: 'vida inválida' });
  }
  if (!Array.isArray(st.inventory)) issues.push({ path: '$.state.inventory', message: 'lista obrigatória' });
  else st.inventory.forEach((it, i) => {
    if (!isObj(it) || !Number.isInteger(it.qty) || (it.qty as number) < 0) issues.push({ path: `$.state.inventory[${i}].qty`, message: 'quantidade inválida' });
  });
  if (!['creation', 'symptoms', 'nightmare', 'evaluation', 'awakened', 'ended'].includes(String(st.phase))) issues.push({ path: '$.state.phase', message: 'fase inválida' });
  if (issues.length === 0 && hashValue(st) !== data.hash) issues.push({ path: '$.hash', message: 'integridade falhou (arquivo alterado ou corrompido)' });
  if (issues.length) return { ok: false, issues };
  return { ok: true, envelope: data as unknown as SaveEnvelope };
}

/** Migrações de schema (vazia em v1; ponto de extensão documentado). */
export function migrate(state: GameState): GameState {
  if (state.schemaVersion === SCHEMA_VERSION) return state;
  throw new Error(`sem migração de ${state.schemaVersion} para ${SCHEMA_VERSION}`);
}

export { CONTENT_VERSION };
