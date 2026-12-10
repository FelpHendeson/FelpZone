import type { Efeito, Estagio } from "@/engine";

export const ROTULO_ATRIBUTO = {
  saude: "Saúde",
  felicidade: "Felicidade",
  inteligencia: "Inteligência",
  aparencia: "Aparência",
  carisma: "Carisma",
} as const;

export const ROTULO_ESTAGIO: Record<Estagio, string> = {
  bebe: "Bebê",
  crianca: "Criança",
  adolescente: "Adolescente",
  adulto: "Adulto",
  idoso: "Idoso",
};

export const formatarDinheiro = (n: number): string =>
  `${n < 0 ? "−" : ""}R$ ${Math.abs(n).toLocaleString("pt-BR")}`;

export type Mudanca = { rotulo: string; delta: number; dinheiro?: boolean };

/** Resume só o que o jogador sente: atributos e dinheiro. */
export function mudancasVisiveis(efeitos: Efeito[]): Mudanca[] {
  const lista: Mudanca[] = [];
  for (const ef of efeitos) {
    if (ef.tipo === "atributo") lista.push({ rotulo: ROTULO_ATRIBUTO[ef.atributo], delta: ef.delta });
    else if (ef.tipo === "dinheiro") lista.push({ rotulo: "Dinheiro", delta: ef.delta, dinheiro: true });
  }
  return lista;
}
