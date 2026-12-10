import {
  ATRIBUTOS,
  HABILIDADES,
  type Acao,
  type Atributo,
  type Escolha,
  type Estagio,
  type Habilidade,
  type Teste,
  type Vida,
} from "./tipos";
import { estagioDaIdade, pessoaDe, requisitosOk } from "./regras";

/** Pontos de tempo por ano (valor inicial; ajustar no balanceamento). */
export const PONTOS_POR_ESTAGIO: Record<Estagio, number> = { bebe: 2, crianca: 3, adolescente: 4, adulto: 4, idoso: 3 };

/** Até onde as ações levam uma habilidade em cada estágio (eventos não têm esse teto). */
export const TETO_POR_ESTAGIO: Record<Estagio, number> = { bebe: 40, crianca: 40, adolescente: 70, adulto: 100, idoso: 100 };

/** Atributo que cada habilidade empurra, devagar, até um teto que cresce com ela. */
export const ATRIBUTO_DA_HABILIDADE: Record<Habilidade, Atributo> = {
  estudos: "inteligencia",
  teatro: "carisma",
  musica: "felicidade",
  esportes: "saude",
  informatica: "inteligencia",
  cozinha: "saude",
  rua: "carisma",
  artes: "aparencia",
  lideranca: "carisma",
  idiomas: "inteligencia",
};

export const MINIMO_DA_HABILIDADE_PARA_BONUS = 20;

export const habilidadesZeradas = (): Record<Habilidade, number> =>
  Object.fromEntries(HABILIDADES.map((h) => [h, 0])) as Record<Habilidade, number>;

/** Ganho real de uma habilidade numa ação: cai com o nível e para no teto do estágio. */
export function ganhoDeHabilidade(atual: number, delta: number, teto: number): number {
  if (delta <= 0) return delta;
  if (atual >= teto) return 0;
  return Math.min(teto - atual, Math.max(1, Math.round(delta * (1 - atual / 100))));
}

export function acoesDoEstagio(v: Vida, acoes: Acao[]): Acao[] {
  const estagio = estagioDaIdade(v.idade);
  return acoes.filter((a) => a.estagios.includes(estagio));
}

export type SituacaoDaAcao = { acao: Acao; estado: "livre" | "feita" | "sem-pontos" | "bloqueada" };

export function situacaoDasAcoes(v: Vida, acoes: Acao[]): SituacaoDaAcao[] {
  return acoesDoEstagio(v, acoes).map((acao) => {
    if (v.agir.feitas.includes(acao.id)) return { acao, estado: "feita" as const };
    if (!requisitosOk(v, acao.requisitos)) return { acao, estado: "bloqueada" as const };
    if (acao.custo > v.agir.pontos) return { acao, estado: "sem-pontos" as const };
    return { acao, estado: "livre" as const };
  });
}

const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));

type Fator = { rotulo: string; efeito: number };

const ROTULO_ATRIBUTO_DICA: Record<Atributo, string> = {
  saude: "Saúde",
  felicidade: "Felicidade",
  inteligencia: "Inteligência",
  aparencia: "Aparência",
  carisma: "Carisma",
};
const ROTULO_HABILIDADE_DICA: Record<Habilidade, string> = {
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
};

const ROTULO_OCULTO_DICA = { afeto: "Sua criação", disciplina: "Sua disciplina", indole: "Seu jeito malandro" } as const;

function fatoresDoTeste(v: Vida, t: Teste): Fator[] {
  const f: Fator[] = [];
  for (const a of t.atributos ?? [])
    f.push({ rotulo: ROTULO_ATRIBUTO_DICA[a.atributo], efeito: a.peso * (v.atributos[a.atributo] - 50) * 0.004 });
  for (const h of t.habilidades ?? [])
    f.push({ rotulo: ROTULO_HABILIDADE_DICA[h.habilidade], efeito: h.peso * (v.habilidades[h.habilidade] ?? 0) * 0.003 });
  for (const o of t.ocultos ?? []) f.push({ rotulo: ROTULO_OCULTO_DICA[o.variavel], efeito: o.peso * (v.ocultos[o.variavel] - 50) * 0.003 });
  if (t.relacao) {
    const p = pessoaDe(v, t.relacao.quem);
    if (p) f.push({ rotulo: p.nome, efeito: t.relacao.peso * (p.relacao - 50) * 0.003 });
  }
  return f;
}

/** Chance de sucesso do teste, entre 5% e 95%. Nunca é mostrada ao jogador. */
export function chanceDoTeste(v: Vida, t: Teste): number {
  const soma = fatoresDoTeste(v, t).reduce((s, f) => s + f.efeito, 0);
  return clamp(t.base + soma, 0.05, 0.95);
}

/** Dicas qualitativas do que pesa a favor ou contra, sem números. */
export function dicasDoTeste(v: Vida, e: Escolha): string[] {
  if (!e.teste) return [];
  const dicas: string[] = [];
  const t = e.teste;
  for (const f of fatoresDoTeste(v, t)) {
    const ehPessoa = t.relacao && pessoaDe(v, t.relacao.quem)?.nome === f.rotulo;
    if (f.efeito >= 0.03) dicas.push(ehPessoa ? `${f.rotulo} gosta de você` : `${f.rotulo} ajuda`);
    else if (f.efeito <= -0.03) dicas.push(ehPessoa ? `${f.rotulo} não vai com a sua cara` : `${f.rotulo} atrapalha`);
  }
  return dicas;
}

/** Caminhos abertos: habilidades que já passaram de um nível que o jogador sente. */
export function habilidadesEmDestaque(v: Vida): { habilidade: Habilidade; nivel: number }[] {
  return HABILIDADES.map((h) => ({ habilidade: h, nivel: v.habilidades[h] ?? 0 }))
    .filter((x) => x.nivel > 0)
    .sort((a, b) => b.nivel - a.nivel);
}

export { ATRIBUTOS };
