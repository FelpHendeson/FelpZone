import type { Vida } from "@/engine";
import { estagioDaIdade } from "@/engine";

const base = "/img/";

export const iconeDe = (atributo: string): string => `${base}icone-${atributo}.webp`;
export const iconeDinheiro = `${base}icone-dinheiro.webp`;

/** Retrato do estágio de vida; a versão A ou B depende do ano de nascimento (estável durante a vida). */
export function retratoDe(v: Vida): string {
  const versao = v.anoNascimento % 2 === 0 ? "a" : "b";
  return `${base}retrato-${estagioDaIdade(v.idade)}-${versao}.webp`;
}

const CENA_POR_TAG: Record<string, string> = {
  escola: "escola",
  trabalho: "trabalho",
  saude: "hospital",
  festa: "festa",
  azar: "rua-noite",
  casa: "casa",
  familia: "casa",
  rotina: "casa",
  dinheiro: "tribunal",
  imaginacao: "viagem",
};

/** Cabeçalho do evento conforme a primeira tag conhecida; sem tag conhecida, sem imagem. */
export function cabecalhoDoEvento(tags: readonly string[] | undefined): string | null {
  for (const t of tags ?? []) if (CENA_POR_TAG[t]) return `${base}cabecalho-${CENA_POR_TAG[t]}.webp`;
  return null;
}
