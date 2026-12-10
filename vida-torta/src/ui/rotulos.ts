import { conteudo } from "@/content";
import type { Efeito, Estagio, Vida } from "@/engine";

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

const ROTULO_FORMACAO = {
  nenhuma: "sem escolaridade",
  fundamental: "fundamental completo",
  medio: "ensino médio completo",
  superior: "ensino superior completo",
} as const;

const ROTULO_ETAPA = { fundamental: "no fundamental", medio: "no ensino médio", superior: "na faculdade" } as const;

/** Uma linha com escola e trabalho: o que a pessoa estuda ou faz agora. */
export function situacaoProfissional(v: Vida): string {
  const partes: string[] = [];
  if (v.escola.etapa !== "nenhuma") partes.push(`Estudando ${ROTULO_ETAPA[v.escola.etapa]} (nota ${v.escola.nota})`);
  else partes.push(`Formação: ${ROTULO_FORMACAO[v.formacao]}`);
  const def = v.carreira && conteudo.carreiras.find((c) => c.id === v.carreira?.id);
  if (v.carreira && def) partes.push(`${def.niveis[v.carreira.nivel].titulo}, ganha ${formatarDinheiro(def.niveis[v.carreira.nivel].salario)}/ano`);
  else if (v.flags.aposentado) partes.push(`Aposentado, pensão ${formatarDinheiro(v.pensao)}/ano`);
  else if (v.idade >= 18) partes.push("Sem emprego fixo");
  return partes.join(" · ");
}

export const ROTULO_PAPEL = {
  mae: "Mãe",
  pai: "Pai",
  irmao: "Irmão(ã)",
  amigo: "Amigo(a)",
  parceiro: "Parceiro(a)",
  filho: "Filho(a)",
  colega: "Colega",
} as const;
