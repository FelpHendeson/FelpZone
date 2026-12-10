import { conteudo } from "@/content";
import type { Condicao, Efeito, Estagio, Vida } from "@/engine";

export const ROTULO_ATRIBUTO = {
  saude: "Saúde",
  felicidade: "Felicidade",
  inteligencia: "Inteligência",
  aparencia: "Aparência",
  carisma: "Carisma",
} as const;

export const ROTULO_HABILIDADE = {
  estudos: "Estudos",
  teatro: "Teatro",
  musica: "Música",
  esportes: "Esportes",
  informatica: "Informática",
  cozinha: "Cozinha",
  rua: "Rua",
  artes: "Artes",
  lideranca: "Liderança",
  idiomas: "Idiomas",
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
    else if (ef.tipo === "habilidade") lista.push({ rotulo: ROTULO_HABILIDADE[ef.habilidade], delta: ef.delta });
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

const ROTULO_PAPEL = {
  mae: ["Mãe", "Mãe"],
  pai: ["Pai", "Pai"],
  irmao: ["Irmão", "Irmã"],
  amigo: ["Amigo", "Amiga"],
  parceiro: ["Parceiro", "Parceira"],
  filho: ["Filho", "Filha"],
  colega: ["Colega", "Colega"],
} as const;

export const rotuloDoPapel = (papel: keyof typeof ROTULO_PAPEL, genero: "m" | "f"): string =>
  ROTULO_PAPEL[papel][genero === "f" ? 1 : 0];

const ROTULO_PAPEL_REQ: Record<string, string> = {
  mae: "mãe", pai: "pai", irmao: "irmão ou irmã", amigo: "amigo ou amiga",
  parceiro: "parceiro ou parceira", filho: "filho ou filha", colega: "colega",
};
const FORMACAO_REQ = { nenhuma: "sem escolaridade", fundamental: "fundamental", medio: "ensino médio", superior: "ensino superior" } as const;
const ETAPA_REQ = { nenhuma: "fora da escola", fundamental: "no fundamental", medio: "no ensino médio", superior: "na faculdade" } as const;

/** Texto curto, em português, do que falta para liberar uma escolha. */
export function descreverCondicao(c: Condicao): string {
  const faixa = (nome: string, min?: number, max?: number, f: (n: number) => string = String) =>
    min !== undefined && max !== undefined ? `${nome} entre ${f(min)} e ${f(max)}` : min !== undefined ? `${nome} de ${f(min)} ou mais` : `${nome} de até ${f(max ?? 0)}`;
  switch (c.tipo) {
    case "atributo": return faixa(ROTULO_ATRIBUTO[c.atributo], c.min, c.max);
    case "habilidade": return faixa(ROTULO_HABILIDADE[c.habilidade], c.min, c.max);
    case "oculto": {
      const alto = c.min !== undefined;
      if (c.variavel === "indole") return alto ? "ter um jeito malandro" : "ter um jeito correto";
      if (c.variavel === "afeto") return alto ? "ter crescido com carinho" : "ter crescido com pouco carinho";
      return alto ? "ter crescido com disciplina" : "ter crescido sem disciplina";
    }
    case "criacao":
      return c.estilo ? `ter sido criado de um jeito ${ROTULO_ESTILO[c.estilo].toLowerCase()}` : `família ${ROTULO_FAMILIA[c.condicao ?? "remediada"]}`;
    case "dinheiro": return faixa("Dinheiro", c.min, c.max, (n) => formatarDinheiro(n));
    case "flag": return c.valor ? "ter vivido algo antes" : "não ter vivido algo antes";
    case "carreira":
      if (c.existe === false) return "estar sem emprego";
      return c.id ? `trabalhar na carreira certa${c.nivelMin ? ` (nível ${c.nivelMin + 1}+)` : ""}` : "ter um emprego";
    case "estagio": return `ser ${ROTULO_ESTAGIO[c.estagio].toLowerCase()}`;
    case "formacao":
      return c.min && c.max ? `formação entre ${FORMACAO_REQ[c.min]} e ${FORMACAO_REQ[c.max]}` : c.min ? `formação: ${FORMACAO_REQ[c.min]} ou mais` : `formação de até ${FORMACAO_REQ[c.max ?? "nenhuma"]}`;
    case "escola": return `estar ${ETAPA_REQ[c.etapa]}`;
    case "relacao": {
      const quem = ROTULO_PAPEL_REQ[c.quem] ?? "essa pessoa";
      if (c.existe === false) return `não ter ${quem}`;
      return c.min !== undefined && c.min > 1 ? `boa relação com ${quem}` : `ter ${quem}`;
    }
  }
}

export const ROTULO_ESTILO = { carinhoso: "Carinhoso", rigido: "Rígido", negligente: "Negligente", superprotetor: "Superprotetor", instavel: "Instável" } as const;
export const ROTULO_FAMILIA = { apertada: "apertada", remediada: "remediada", folgada: "folgada" } as const;

/** Pistas qualitativas da criação; os números só aparecem na tela final. */
export function pistasDaCriacao(v: Vida): string[] {
  const { afeto, disciplina, indole } = v.ocultos;
  const pistas: string[] = [];
  if (v.idade < 18) {
    if (afeto >= 70) pistas.push("Seus pais parecem sempre ter um colo disponível.");
    else if (afeto <= 35) pistas.push("Seus pais parecem cansados demais para te ouvir.");
    if (disciplina >= 70) pistas.push("Em casa, a regra é clara e o horário também.");
    else if (disciplina <= 35) pistas.push("Em casa, regra é sugestão e horário é folclore.");
  }
  if (indole >= 70) pistas.push("Você tem jeito para os atalhos e para as sombras.");
  else if (indole <= 25) pistas.push("Você parece incapaz de enganar até um semáforo.");
  return pistas;
}
