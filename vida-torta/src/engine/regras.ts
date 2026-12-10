import { FORMACOES, type Condicao, type Efeito, type Escolha, type Estagio, type Evento, type Carreira, type Formacao, type Genero, type Papel, type Vida } from "./tipos";

export const limitar = (n: number): number => Math.max(0, Math.min(100, n));

export function estagioDaIdade(idade: number): Estagio {
  if (idade <= 2) return "bebe";
  if (idade <= 11) return "crianca";
  if (idade <= 17) return "adolescente";
  if (idade <= 64) return "adulto";
  return "idoso";
}

export const nivelFormacao = (f: Formacao): number => FORMACOES.indexOf(f);

export function pessoaDe(v: Vida, id: string) {
  return v.pessoas.find((p) => p.id === id && !p.falecida);
}

/** Marcadores de gênero: {o:amigo} vira "o" ou "a" conforme a pessoa. Maiúscula na chave capitaliza. */
export const MARCADORES: Record<string, [string, string]> = {
  o: ["o", "a"],
  do: ["do", "da"],
  no: ["no", "na"],
  ao: ["ao", "à"],
  pelo: ["pelo", "pela"],
  ele: ["ele", "ela"],
  dele: ["dele", "dela"],
  um: ["um", "uma"],
};

/**
 * Troca {id} pelo nome da pessoa e {o:id}, {do:id}, {ele:id}... pelo artigo ou pronome do gênero dela.
 * Pessoa ausente vira "alguém" (ou lança erro no modo estrito, usado nos testes de simulação).
 */
export function interpolar(v: Vida, texto: string, estrito = false): string {
  return texto.replace(/\{(?:([A-Za-z]+):)?([a-z0-9-]+)\}/g, (todo, chave: string | undefined, id: string) => {
    const pessoa = id === "eu" ? { nome: v.nome, genero: v.genero } : v.pessoas.find((p) => p.id === id);
    if (!pessoa && estrito) throw new Error(`Pessoa ausente em "${todo}"`);
    if (!chave) return pessoa?.nome ?? "alguém";
    const par = MARCADORES[chave.toLowerCase()];
    if (!par) {
      if (estrito) throw new Error(`Marcador desconhecido "${todo}"`);
      return todo;
    }
    const palavra = par[pessoa?.genero === "f" ? 1 : 0];
    return chave[0] === chave[0].toUpperCase() ? palavra[0].toUpperCase() + palavra.slice(1) : palavra;
  });
}

export function condicaoOk(v: Vida, c: Condicao): boolean {
  switch (c.tipo) {
    case "atributo": {
      const x = v.atributos[c.atributo];
      return (c.min === undefined || x >= c.min) && (c.max === undefined || x <= c.max);
    }
    case "dinheiro":
      return (c.min === undefined || v.dinheiro >= c.min) && (c.max === undefined || v.dinheiro <= c.max);
    case "habilidade": {
      const x = v.habilidades[c.habilidade] ?? 0;
      return (c.min === undefined || x >= c.min) && (c.max === undefined || x <= c.max);
    }
    case "oculto": {
      const x = v.ocultos[c.variavel];
      return (c.min === undefined || x >= c.min) && (c.max === undefined || x <= c.max);
    }
    case "criacao":
      return (c.estilo === undefined || v.criacao.estilo === c.estilo) && (c.condicao === undefined || v.criacao.condicao === c.condicao);
    case "flag":
      return (v.flags[c.flag] ?? false) === c.valor;
    case "carreira": {
      const tem = v.carreira !== null;
      if (c.existe === false) return !tem;
      if (!v.carreira) return false;
      if (c.id !== undefined && v.carreira.id !== c.id) return false;
      return c.nivelMin === undefined || v.carreira.nivel >= c.nivelMin;
    }
    case "formacao": {
      const n = nivelFormacao(v.formacao);
      return (c.min === undefined || n >= nivelFormacao(c.min)) && (c.max === undefined || n <= nivelFormacao(c.max));
    }
    case "escola":
      return v.escola.etapa === c.etapa;
    case "relacao": {
      const p = pessoaDe(v, c.quem);
      if (c.existe === false) return !p;
      if (!p) return false;
      return (c.min === undefined || p.relacao >= c.min) && (c.max === undefined || p.relacao <= c.max);
    }
    case "estagio":
      return estagioDaIdade(v.idade) === c.estagio;
  }
}

export function requisitosOk(v: Vida, reqs?: Condicao[]): boolean {
  return (reqs ?? []).every((c) => condicaoOk(v, c));
}

type OpcoesElegibilidade = { ignorarVistos?: boolean; permitirGatilho?: boolean };

export function eventoElegivel(v: Vida, e: Evento, op: OpcoesElegibilidade = {}): boolean {
  if (e.idadeMin !== undefined && v.idade < e.idadeMin) return false;
  if (e.idadeMax !== undefined && v.idade > e.idadeMax) return false;
  if (e.soPorAcao && !op.permitirGatilho) return false;
  if (e.gatilho && !op.permitirGatilho) return false; // só o motor dispara (e a fila do motor pode exibir)
  if (e.unico && !op.ignorarVistos && v.vistos.includes(e.id)) return false;
  return requisitosOk(v, e.requisitos);
}

/** Escolhas que o jogador pode ver agora (as de requisito atendido). */
export function escolhasDisponiveis(v: Vida, e: Evento): Escolha[] {
  return e.escolhas.filter((c) => requisitosOk(v, c.requisitos));
}

export type GeradorDePessoa = (papel: Papel) => { nome: string; traco: string; genero: Genero };

export function aplicarEfeito(v: Vida, ef: Efeito, gerar?: GeradorDePessoa, carreiras?: Carreira[]): void {
  switch (ef.tipo) {
    case "atributo":
      v.atributos[ef.atributo] = limitar(v.atributos[ef.atributo] + ef.delta);
      return;
    case "dinheiro":
      v.dinheiro += ef.delta;
      return;
    case "habilidade":
      v.habilidades[ef.habilidade] = limitar((v.habilidades[ef.habilidade] ?? 0) + ef.delta);
      return;
    case "oculto":
      v.ocultos[ef.variavel] = limitar(v.ocultos[ef.variavel] + ef.delta);
      return;
    case "flag":
      v.flags[ef.flag] = ef.valor;
      return;
    case "relacao": {
      const p = pessoaDe(v, ef.quem);
      if (p) p.relacao = limitar(p.relacao + ef.delta);
      return;
    }
    case "pessoa": {
      if (ef.acao === "remover") {
        v.pessoas = v.pessoas.filter((p) => p.id !== ef.id);
        return;
      }
      if (!gerar || !ef.papel) return;
      let id = ef.id;
      if (ef.papel === "filho") {
        let n = 1;
        while (pessoaDe(v, id)) id = `filho-${++n}`;
      }
      if (pessoaDe(v, id)) return;
      const g = gerar(ef.papel);
      v.pessoas.push({ id, nome: g.nome, genero: g.genero, papel: ef.papel, relacao: ef.relacao ?? 60, traco: g.traco, idade: ef.papel === "filho" ? 0 : Math.max(0, v.idade + (ef.papel === "colega" ? 0 : 1)) });
      return;
    }
    case "carreira": {
      if (ef.acao === "sair") {
        v.carreira = null;
      } else if (ef.acao === "promover") {
        const def = carreiras?.find((c) => c.id === v.carreira?.id);
        if (v.carreira && def && v.carreira.nivel < def.niveis.length - 1) {
          v.carreira.nivel += 1;
          v.carreira.anos = 0;
        }
      } else if (ef.id) {
        const def = carreiras?.find((c) => c.id === ef.id);
        if (def && nivelFormacao(v.formacao) >= nivelFormacao(def.formacaoMin)) {
          v.carreira = { id: def.id, nivel: 0, anos: 0 };
          v.flags["ja-trabalhou"] = true;
          v.ultimaCarreira = def.id;
        }
      }
      return;
    }
    case "nota":
      v.escola.nota = limitar(v.escola.nota + ef.delta);
      return;
    case "escola":
      if (ef.acao === "matricular") {
        if (v.escola.etapa === "nenhuma" && v.formacao === "medio") {
          v.escola = { etapa: "superior", nota: v.atributos.inteligencia, anos: 0 };
        }
      } else if (v.escola.etapa !== "nenhuma") {
        v.escola = { etapa: "nenhuma", nota: 0, anos: 0 };
      }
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
    else if (ef.tipo === "habilidade") total += Math.abs(ef.delta) / 2;
    else if (ef.tipo === "carreira" && ef.acao !== "sair") total += 10;
    else if (ef.tipo === "pessoa" && ef.acao === "adicionar") total += 10;
    else if (ef.tipo === "morte") total += 100;
  }
  return total;
}
