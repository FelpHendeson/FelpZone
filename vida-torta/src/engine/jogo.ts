import { proximo } from "./rng";
import {
  aplicarEfeito,
  eventoElegivel,
  escolhasDisponiveis,
  impactoDosEfeitos,
  probabilidadeMorte,
} from "./regras";
import { ATRIBUTOS, type Conteudo, type EntradaHistorico, type Evento, type Vida } from "./tipos";

export type Fase = "novoAno" | "evento" | "resultado" | "fim";

export type OpcoesNovaVida = { nome: string; pais: string; seed: number };

function sortear(v: Vida): number {
  const [x, estado] = proximo(v.rng);
  v.rng = estado;
  return x;
}

function sortearDe<T>(v: Vida, lista: T[]): T {
  return lista[Math.min(lista.length - 1, Math.floor(sortear(v) * lista.length))];
}

function sortearPorPeso(v: Vida, lista: Evento[], quantos: number): Evento[] {
  const restantes = [...lista];
  const escolhidos: Evento[] = [];
  while (escolhidos.length < quantos && restantes.length > 0) {
    const total = restantes.reduce((soma, e) => soma + e.peso, 0);
    let alvo = sortear(v) * total;
    let indice = restantes.length - 1;
    for (let i = 0; i < restantes.length; i++) {
      alvo -= restantes[i].peso;
      if (alvo < 0) {
        indice = i;
        break;
      }
    }
    escolhidos.push(restantes[indice]);
    restantes.splice(indice, 1);
  }
  return escolhidos;
}

function morrer(v: Vida, causa: string): void {
  if (!v.morte) v.morte = { idade: v.idade, causa };
}

function causaNatural(v: Vida): string {
  if (v.atributos.saude < 25) return "Saúde frágil demais para a pressão do mundo.";
  if (v.idade < 18) return "Azar de calendário: o destino estava com pressa.";
  if (v.idade < 65) return "Um mal súbito, sem aviso prévio nem protocolo.";
  return "Velhice, com laudo, bengala e opinião formada.";
}

export function fase(v: Vida): Fase {
  if (v.resultado) return "resultado";
  if (v.morte) return "fim";
  if (v.atual) return "evento";
  return "novoAno";
}

export function criarVida(opcoes: OpcoesNovaVida, c: Conteudo): Vida {
  const semente = opcoes.seed >>> 0;
  const v: Vida = {
    versao: 1,
    seed: semente,
    rng: semente,
    nome: opcoes.nome.trim().slice(0, 30) || "Sem Nome",
    pais: opcoes.pais,
    anoNascimento: 0,
    idade: 0,
    anos: 0,
    atributos: { saude: 0, felicidade: 0, inteligencia: 0, aparencia: 0, carisma: 0 },
    dinheiro: 0,
    flags: {},
    relacoes: {},
    carreira: null,
    tracos: { positivo: "", negativo: "" },
    vistos: [],
    fila: [],
    atual: null,
    resultado: null,
    historico: [],
    morte: null,
  };
  for (const a of ATRIBUTOS) v.atributos[a] = 30 + Math.floor(sortear(v) * 51);
  const positivo = sortearDe(v, c.tracos.filter((t) => t.tipo === "positivo"));
  const negativo = sortearDe(v, c.tracos.filter((t) => t.tipo === "negativo"));
  for (const t of [positivo, negativo]) {
    aplicarEfeito(v, { tipo: "atributo", atributo: t.atributo, delta: t.delta });
  }
  v.tracos = { positivo: positivo.id, negativo: negativo.id };
  v.anoNascimento = 1960 + Math.floor(sortear(v) * 60);
  return v;
}

function desgastePassivo(v: Vida): void {
  if (v.idade <= 34) {
    // o corpo jovem se recupera sozinho: mais rápido até os 25
    aplicarEfeito(v, { tipo: "atributo", atributo: "saude", delta: v.idade <= 25 ? 2 : 1 });
  }
  if (v.idade >= 35) {
    const delta = -(1 + Math.floor((v.idade - 35) / 20));
    aplicarEfeito(v, { tipo: "atributo", atributo: "saude", delta });
  }
  if (v.idade >= 45) aplicarEfeito(v, { tipo: "atributo", atributo: "aparencia", delta: -1 });
}

function finalizarAno(v: Vida): void {
  if (v.morte) return;
  if (v.atributos.saude <= 0) {
    morrer(v, "Saúde esgotada.");
    return;
  }
  if (sortear(v) < probabilidadeMorte(v.idade, v.atributos.saude)) morrer(v, causaNatural(v));
}

function avancarFila(v: Vida, c: Conteudo): Vida {
  while (v.fila.length > 0) {
    const id = v.fila.shift() as string;
    const e = c.eventos.find((x) => x.id === id);
    if (e && eventoElegivel(v, e, { ignorarVistos: true })) {
      v.atual = id;
      return v;
    }
  }
  v.atual = null;
  finalizarAno(v);
  return v;
}

/** Passos 1 a 3 do algoritmo do ano: envelhece, aplica desgaste e sorteia os eventos. */
export function proximoAno(vida: Vida, c: Conteudo): Vida {
  if (fase(vida) !== "novoAno") throw new Error("proximoAno só vale na fase novoAno");
  const v = structuredClone(vida);
  if (v.anos > 0) {
    v.idade += 1;
    desgastePassivo(v);
  }
  v.anos += 1;
  if (v.atributos.saude <= 0) {
    morrer(v, "Saúde esgotada.");
    return v;
  }
  const elegiveis = c.eventos.filter((e) => eventoElegivel(v, e));
  const r = sortear(v);
  const desejados = r < 0.3 ? 1 : r < 0.8 ? 2 : 3;
  const quantos = v.idade <= 2 ? 1 : desejados;
  const sorteados = sortearPorPeso(v, elegiveis, quantos);
  for (const e of sorteados) if (e.unico) v.vistos.push(e.id);
  v.fila = sorteados.map((e) => e.id);
  return avancarFila(v, c);
}

/** Passo 4: o indice vale sobre `escolhasDisponiveis(vida, evento)`. */
export function escolher(vida: Vida, indice: number, c: Conteudo): Vida {
  if (fase(vida) !== "evento") throw new Error("escolher só vale na fase evento");
  const v = structuredClone(vida);
  const evento = c.eventos.find((e) => e.id === v.atual);
  if (!evento) throw new Error(`Evento atual não encontrado: ${v.atual}`);
  const escolha = escolhasDisponiveis(v, evento)[indice];
  if (!escolha) throw new Error(`Escolha inexistente: ${indice}`);
  const r = sortear(v);
  let acumulado = 0;
  let resultado = escolha.resultados[escolha.resultados.length - 1];
  for (const candidato of escolha.resultados) {
    acumulado += candidato.chance;
    if (r < acumulado) {
      resultado = candidato;
      break;
    }
  }
  for (const ef of resultado.efeitos) aplicarEfeito(v, ef);
  if (v.atributos.saude <= 0) morrer(v, "Saúde esgotada.");
  const entrada: EntradaHistorico = {
    idade: v.idade,
    eventoId: evento.id,
    titulo: evento.titulo,
    escolha: escolha.rotulo,
    texto: resultado.texto,
    impacto: impactoDosEfeitos(resultado.efeitos),
  };
  v.historico.push(entrada);
  v.resultado = { eventoId: evento.id, texto: resultado.texto, efeitos: resultado.efeitos };
  v.atual = null;
  return v;
}

/** Passos 5 e 6: fecha o resultado, passa ao próximo evento do ano ou checa a morte natural. */
export function continuar(vida: Vida, c: Conteudo): Vida {
  if (fase(vida) !== "resultado") throw new Error("continuar só vale na fase resultado");
  const v = structuredClone(vida);
  v.resultado = null;
  if (v.morte) {
    v.fila = [];
    return v;
  }
  return avancarFila(v, c);
}

export type ResumoFinal = {
  nome: string;
  pais: string;
  idade: number;
  causa: string;
  patrimonio: number;
  anoNascimento: number;
  anoMorte: number;
  momentos: EntradaHistorico[];
  frase: string;
};

export function resumoFinal(v: Vida, c: Conteudo): ResumoFinal {
  const morte = v.morte ?? { idade: v.idade, causa: "Ainda em andamento." };
  const topo = [...v.historico]
    .map((h, i) => ({ h, i }))
    .sort((a, b) => b.h.impacto - a.h.impacto || a.i - b.i)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.h);
  const candidatas = c.finais.filter(
    (f) =>
      (f.minIdade === undefined || morte.idade >= f.minIdade) &&
      (f.maxIdade === undefined || morte.idade <= f.maxIdade) &&
      (f.minDinheiro === undefined || v.dinheiro >= f.minDinheiro) &&
      (f.maxDinheiro === undefined || v.dinheiro <= f.maxDinheiro),
  );
  const frase =
    candidatas.length > 0
      ? candidatas[(v.seed + morte.idade) % candidatas.length].texto
      : "Fim. Sem bis, sem reembolso.";
  return {
    nome: v.nome,
    pais: v.pais,
    idade: morte.idade,
    causa: morte.causa,
    patrimonio: v.dinheiro,
    anoNascimento: v.anoNascimento,
    anoMorte: v.anoNascimento + morte.idade,
    momentos: topo,
    frase,
  };
}

