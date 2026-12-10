import { VidaSchema, type Vida } from "@/engine";

export const CHAVE_SAVE = "vida-torta:save:v1";

export type Armazenamento = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function armazenamentoPadrao(): Armazenamento | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // navegação privada ou storage bloqueado
  }
}

export function salvarVida(vida: Vida, armazenamento: Armazenamento | null = armazenamentoPadrao()): void {
  try {
    armazenamento?.setItem(CHAVE_SAVE, JSON.stringify({ versao: 1, vida }));
  } catch {
    // cota cheia ou storage indisponível: o jogo segue sem salvar
  }
}

export function carregarVida(armazenamento: Armazenamento | null = armazenamentoPadrao()): Vida | null {
  try {
    const bruto = armazenamento?.getItem(CHAVE_SAVE);
    if (!bruto) return null;
    const lido = JSON.parse(bruto) as { vida?: unknown };
    const resultado = VidaSchema.safeParse(lido.vida);
    return resultado.success ? resultado.data : null;
  } catch {
    return null;
  }
}

export function limparSave(armazenamento: Armazenamento | null = armazenamentoPadrao()): void {
  try {
    armazenamento?.removeItem(CHAVE_SAVE);
  } catch {
    // sem storage: nada a limpar
  }
}

export const CHAVE_CONQUISTAS = "vida-torta:conquistas:v1";

/** Conquistas guardadas fora da vida atual (sobrevivem a "nascer de novo"). */
export function carregarConquistas(armazenamento: Armazenamento | null = armazenamentoPadrao()): string[] {
  try {
    const lido: unknown = JSON.parse(armazenamento?.getItem(CHAVE_CONQUISTAS) ?? "[]");
    return Array.isArray(lido) ? lido.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function salvarConquistas(ids: string[], armazenamento: Armazenamento | null = armazenamentoPadrao()): void {
  try {
    armazenamento?.setItem(CHAVE_CONQUISTAS, JSON.stringify(ids));
  } catch {
    // sem storage: as conquistas valem só nesta sessão
  }
}
