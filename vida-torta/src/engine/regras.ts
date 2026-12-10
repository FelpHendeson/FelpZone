import type { Condicao, Efeito, Escolha, Estagio, Evento, Vida } from "./tipos";

export const limitar = (n: number): number => Math.max(0, Math.min(100, n));

export function estagioDaIdade(idade: number): Estagio {
  if (idade <= 2) return "bebe";
  if (idade <= 11) return "crianca";
  if (idade <= 17) return "adolescente";
  if (idade <= 64) return "adulto";
  return "idoso";
}

export function condicaoOk(v: Vida, c: Condicao): boolean {
  switch (c.tipo) {
    case "atributo": {
      const x = v.atributos[c.atributo];
      return (c.min === undefined || x >= c.min) && (c.max === undefined || x <= c.max);
    }
    case "dinheiro":
      return (c.min === undefined || v.dinheiro >= c.min) && (c.max === undefined || v.dinheiro <= c.max);
    case "flag":
      return (v.flags[c.flag] ?? false) === c.valor;
    case "carreira":
      return c.id === undefined ? v.carreira !== null : v.carreira === c.id;
    case "estagio":
      return estagioDaIdade(v.idade) === c.estagio;
  }
}

export function requisitosOk(v: Vida, reqs?: Condicao[]): boolean {
  return (reqs ?? []).every((c) => condicaoOk(v, c));
}

type OpcoesElegibilidade = { ignorarVistos?: boolean };

export function eventoElegivel(v: Vida, e: Evento, op: OpcoesElegibilidade = {}): boolean {
  if (e.idadeMin !== undefined && v.idade < e.idadeMin) return false;
  if (e.idadeMax !== undefined && v.idade > e.idadeMax) return false;
  if (e.unico && !op.ignorarVistos && v.vistos.includes(e.id)) return false;
  return requisitosOk(v, e.requisitos);
}

/** Escolhas que o jogador pode ver agora (as de requisito atendido). */
export function escolhasDisponiveis(v: Vida, e: Evento): Escolha[] {
  return e.escolhas.filter((c) => requisitosOk(v, c.requisitos));
}

export function aplicarEfeito(v: Vida, ef: Efeito): void {
  switch (ef.tipo) {
    case "atributo":
      v.atributos[ef.atributo] = limitar(v.atributos[ef.atributo] + ef.delta);
      return;
    case "dinheiro":
      v.dinheiro += ef.delta;
      return;
    case "flag":
      v.flags[ef.flag] = ef.valor;
      return;
    case "relacao":
      v.relacoes[ef.quem] = limitar((v.relacoes[ef.quem] ?? 50) + ef.delta);
      return;
    case "morte":
      if (!v.morte) v.morte = { idade: v.idade, causa: ef.causa };
      return;
  }
}

/** Probabilidade de morte natural ao fim do ano: sobe com a idade e cai com a saúde. */
export function probabilidadeMorte(idade: number, saude: number): number {
  if (idade >= 110) return 1;
  const base = 0.001 + Math.max(0, idade - 45) ** 2 * 0.00004;
  const fatorSaude = 1 + (100 - saude) / 50;
  return Math.min(0.95, base * fatorSaude);
}

export function impactoDosEfeitos(efeitos: Efeito[]): number {
  let total = 0;
  for (const ef of efeitos) {
    if (ef.tipo === "atributo") total += Math.abs(ef.delta);
    else if (ef.tipo === "dinheiro") total += Math.abs(ef.delta) / 100;
    else if (ef.tipo === "relacao") total += Math.abs(ef.delta) / 2;
    else if (ef.tipo === "morte") total += 100;
  }
  return total;
}
