import { DEFAULT_BINDINGS, type Binding } from './input';

export interface Settings {
  quality: 'low' | 'high';
  reducedMotion: boolean;
  aimAssist: boolean;
  deadzone: number;
  textScale: number;
  hudScale: number;
  leftHanded: boolean;
  touchControls: 'auto' | 'on' | 'off';
  /** Diagnóstico: contador de FPS e handle de depuração (window.__eof). Desligado por padrão. */
  diagnostics: boolean;
  /** Tutorial prático e dicas contextuais. */
  hints: boolean;
  volume: { master: number; sfx: number; ambient: number; muted: boolean };
  bindings: Binding;
}

const prefersReduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowEnd = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 4;

export const DEFAULT_SETTINGS: Settings = {
  quality: lowEnd ? 'low' : 'high',
  reducedMotion: prefersReduced,
  aimAssist: true,
  deadzone: 0.15,
  textScale: 1,
  hudScale: 1,
  leftHanded: false,
  touchControls: 'auto',
  diagnostics: false,
  hints: true,
  volume: { master: 0.7, sfx: 0.8, ambient: 0.5, muted: false },
  bindings: DEFAULT_BINDINGS,
};

const KEY = 'eof.settings.v1';

/** Configurações em localStorage (síncrono no boot); tolerante a JSON inválido. */
export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const s = JSON.parse(raw) as Partial<Settings>;
    return {
      ...structuredClone(DEFAULT_SETTINGS),
      ...s,
      volume: { ...DEFAULT_SETTINGS.volume, ...(s.volume ?? {}) },
      bindings: { ...DEFAULT_BINDINGS, ...(s.bindings ?? {}) },
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings(s: Settings): void {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* armazenamento indisponível: segue em memória */ }
}

export function isTouchDevice(): boolean {
  return typeof matchMedia !== 'undefined' && (matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints ?? 0) > 0);
}
