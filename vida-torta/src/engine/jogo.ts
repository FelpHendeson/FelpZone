import { proximo } from "./rng";
import {
  aplicarEfeito,
  eventoElegivel,
  escolhasDisponiveis,
  impactoDosEfeitos,
  interpolar,
  limitar,
  probabilidadeMorte,
} from "./regras";
import {
  ATRIBUTO_DA_HABILIDADE,
  MINIMO_DA_HABILIDADE_PARA_BONUS,
  PONTOS_POR_ESTAGIO,
  TETO_POR_ESTAGIO,
  chanceDoTeste,
  ganhoDeHabilidade,
  habilidadesZeradas,
  situacaoDasAcoes,
} from "./acoes";
import { estagioDaIdade } from "./regras";
import { ATRIBUTOS, CONDICOES_FAMILIA, ESTILOS, HABILIDADES, type CondicaoFamilia, type Conteudo, type Estilo, type Efeito, type EntradaHistorico, type Evento, type Final, type Genero, type Papel, type Vida } from "./tipos";

/** Gatilhos que o motor dispara; cada um precisa de ao menos um evento no conteúdo. */
/** Anos que um evento sorteável espera antes de poder voltar. */
export const DESCANSO_DO_EVENTO = 10;

export const GATILHOS = [
  "formatura-fundamental",
  "formatura-medio",
  "evasao-medio",
  "formatura-superior",
  "largou-faculdade",
  "promocao",
  "demissao",
  "aposentadoria",
  "perda-mae",
  "perda-pai",
  "socorro",
] as const;
export type Gatilho = (typeof GATILHOS)[number];

export const CUSTO_DE_VIDA = 1200;
export const MENSALIDADE = 500;
export const CUSTO_POR_FILHO = 300;
export const RENDA_DE_BICO = 600;
export const PENSAO_MINIMA = 600;
export const LIMITE_DE_APERTO = -5000;
export const TETO_DE_DIVIDA = -15000;

/** Afeto, disciplina e índole de partida para cada estilo de criação. */
export const BASE_DA_CRIACAO: Record<Estilo, { afeto: number; disciplina: number; indole: number }> = {
  carinhoso: { afeto: 75, disciplina: 50, indole: 30 },
  rigido: { afeto: 45, disciplina: 80, indole: 35 },
  negligente: { afeto: 20, disciplina: 25, indole: 65 },
  superprotetor: { afeto: 70, disciplina: 70, indole: 35 },
  instavel: { afeto: 45, disciplina: 35, indole: 55 },
};

/** Ajuda da família ao virar adulto, conforme a condição financeira em que se nasceu. */
export const AJUDA_DA_FAMILIA: Record<CondicaoFamilia, number> = { apertada: 0, remediada: 1500, folgada: 5000 };

export type Fase = "novoAno" | "agir" | "evento" | "resultado" | "fim";

export type OpcoesNovaVida = { nome: string; pais: string; seed: number; genero?: Genero };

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

/** Mãe é mulher e pai é homem; os demais papéis sorteiam o gênero. O nome vem da lista do gênero. */
function gerador(v: Vida, c: Conteudo) {
  return (papel: Papel) => {
    const genero: Genero = papel === "mae" ? "f" : papel === "pai" ? "m" : sortear(v) < 0.5 ? "m" : "f";
    const lista = c.nomes[genero];
    const usados = new Set(v.pessoas.map((p) => p.nome));
    let nome = sortearDe(v, lista);
    for (let i = 0; i < 12 && usados.has(nome); i++) nome = sortearDe(v, lista);
    return { nome, genero, traco: sortearDe(v, c.temperamentos).id };
  };
}

function aplicar(v: Vida, c: Conteudo, ef: Efeito): void {
  aplicarEfeito(v, ef, gerador(v, c), c.carreiras);
}

function morrer(v: Vida, causa: string): void {
  if (!v.morte) v.morte = { idade: v.idade, causa };
}

const CAUSAS = {
  infancia: [
    "Uma febre que não cedeu, num ano de azar.",
    "Um tombo bobo que virou tragédia.",
    "Uma infecção rara, com nome comprido e desfecho curto.",
    "Um engasgo no pior momento possível.",
  ],
  jovem: [
    "Um acidente de moto, a velocidade maior que a pressa.",
    "Uma infecção mal curada, tratada na base do 'passa sozinho'.",
    "Um acidente de trânsito numa terça-feira qualquer.",
    "Um mal súbito, sem aviso prévio nem protocolo.",
    "Uma queda no lugar errado, na hora errada.",
  ],
  adulto: [
    "Infarto, com direito a mensagem de trabalho não lida.",
    "Um acidente doméstico que parecia piada.",
    "Um câncer descoberto tarde, depois de muito 'depois eu vejo'.",
    "Um acidente de carro na estrada de sempre.",
    "AVC, no meio de uma reunião que podia ser e-mail.",
    "Complicações de uma pneumonia que ninguém levou a sério.",
  ],
  idoso: [
    "Velhice, com laudo, bengala e opinião formada.",
    "Parada cardíaca, de madrugada, com a TV ligada.",
    "Uma queda no banheiro, o vilão clássico.",
    "Pneumonia, depois de um inverno rigoroso.",
    "Insuficiência de tudo um pouco, em ordem alfabética.",
    "Um sono tranquilo do qual não acordou.",
  ],
  fragil: [
    "Saúde frágil demais para a pressão do mundo.",
    "Um corpo cobrando juros de anos de descuido.",
    "Uma doença crônica que cansou de esperar.",
  ],
};

function causaNatural(v: Vida): string {
  if (v.atributos.saude < 25 && v.idade >= 18) return sortearDe(v, CAUSAS.fragil);
  if (v.idade < 18) return sortearDe(v, CAUSAS.infancia);
  if (v.idade < 35) return sortearDe(v, CAUSAS.jovem);
  if (v.idade < 65) return sortearDe(v, CAUSAS.adulto);
  return sortearDe(v, CAUSAS.idoso);
}

export function fase(v: Vida): Fase {
  if (v.resultado) return "resultado";
  if (v.morte) return "fim";
  if (v.agir.ativo) return "agir";
  if (v.atual) return "evento";
  return "novoAno";
}

export function criarVida(opcoes: OpcoesNovaVida, c: Conteudo): Vida {
  const semente = opcoes.seed >>> 0;
  const v: Vida = {
    versao: 5,
    seed: semente,
    rng: semente,
    nome: opcoes.nome.trim().slice(0, 30) || "Sem Nome",
    pais: opcoes.pais,
    anoNascimento: 0,
    idade: 0,
    anos: 0,
    atributos: { saude: 0, felicidade: 0, inteligencia: 0, aparencia: 0, carisma: 0 },
    genero: opcoes.genero ?? "m",
    criacao: { estilo: "carinhoso", condicao: "remediada" },
    ocultos: { afeto: 50, disciplina: 50, indole: 50 },
    dinheiro: 0,
    habilidades: habilidadesZeradas(),
    agir: { ativo: false, pontos: 0, feitas: [], notas: [] },
    treinadas: [],
    flags: {},
    pessoas: [],
    formacao: "nenhuma",
    escola: { etapa: "nenhuma", nota: 0, anos: 0 },
    carreira: null,
    pensao: 0,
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
  if (opcoes.genero === undefined) v.genero = sortear(v) < 0.5 ? "m" : "f";
  const estilo = sortearDe(v, [...ESTILOS]);
  const condicao = sortearDe(v, [...CONDICOES_FAMILIA]);
  v.criacao = { estilo, condicao };
  const base = BASE_DA_CRIACAO[estilo];
  const jitter = () => Math.floor(sortear(v) * 17) - 8;
  v.ocultos = { afeto: limitar(base.afeto + jitter()), disciplina: limitar(base.disciplina + jitter()), indole: limitar(base.indole + jitter()) };
  sortearFamilia(v, c);
  return v;
}

function sortearFamilia(v: Vida, c: Conteudo): void {
  const gerar = gerador(v, c);
  const faixa = (min: number, max: number) => min + Math.floor(sortear(v) * (max - min + 1));
  const novos: [string, "mae" | "pai" | "irmao", number][] = [["mae", "mae", faixa(20, 34)]];
  if (sortear(v) < 0.9) novos.push(["pai", "pai", faixa(22, 38)]);
  if (sortear(v) < 0.5) novos.push(["irmao", "irmao", faixa(0, 8)]);
  for (const [id, papel, idade] of novos) {
    const g = gerar(papel);
    v.pessoas.push({ id, nome: g.nome, genero: g.genero, papel, relacao: faixa(55, 90), traco: g.traco, idade });
  }
}

function forcar(v: Vida, c: Conteudo, gatilho: Gatilho, fila: string[]): void {
  const candidatos = c.eventos.filter((e) => e.gatilho === gatilho);
  if (candidatos.length > 0) fila.push(sortearDe(v, candidatos).id);
}

/** Escola: notas oscilam com a inteligência e as etapas fecham por idade. */
function escolaAnual(v: Vida, c: Conteudo, fila: string[]): void {
  const e = v.escola;
  if (v.idade === 6 && e.etapa === "nenhuma" && v.formacao === "nenhuma") {
    v.escola = { etapa: "fundamental", nota: v.atributos.inteligencia, anos: 0 };
  } else if (e.etapa !== "nenhuma") {
    e.anos += 1;
    const alvo = v.atributos.inteligencia + (sortear(v) - 0.5) * 30;
    e.nota = limitar(Math.round(e.nota * 0.65 + alvo * 0.35));
  }
  const atual = v.escola;
  if (atual.etapa === "fundamental" && v.idade >= 15) {
    v.formacao = "fundamental";
    v.escola = { etapa: "medio", nota: atual.nota, anos: 0 };
    forcar(v, c, "formatura-fundamental", fila);
  } else if (atual.etapa === "medio" && v.idade >= 18) {
    if (atual.nota >= 40) {
      v.formacao = "medio";
      forcar(v, c, "formatura-medio", fila);
    } else {
      v.flags["evadiu-medio"] = true;
      forcar(v, c, "evasao-medio", fila);
    }
    v.escola = { etapa: "nenhuma", nota: 0, anos: 0 };
  } else if (atual.etapa === "superior" && atual.anos >= 4) {
    if (atual.nota >= 45) {
      v.formacao = "superior";
      forcar(v, c, "formatura-superior", fila);
    } else {
      v.flags["largou-faculdade"] = true;
      forcar(v, c, "largou-faculdade", fila);
    }
    v.escola = { etapa: "nenhuma", nota: 0, anos: 0 };
  }
}

/** Trabalho e dinheiro: renda, custo de vida, promoção, demissão e aposentadoria. */
function economiaAnual(v: Vida, c: Conteudo, fila: string[]): void {
  if (v.idade < 18) return;
  const filhos = v.pessoas.filter((p) => p.papel === "filho" && p.idade < 18).length;
  let saldo = -(CUSTO_DE_VIDA + filhos * CUSTO_POR_FILHO);
  if (v.escola.etapa === "superior") saldo -= MENSALIDADE;
  if (v.idade >= 65) {
    if (!v.flags.aposentado) {
      v.flags.aposentado = true;
      const def = v.carreira && c.carreiras.find((x) => x.id === v.carreira?.id);
      v.pensao = def ? Math.round(def.niveis[v.carreira!.nivel].salario * 0.6) : PENSAO_MINIMA;
      v.carreira = null;
      forcar(v, c, "aposentadoria", fila);
    }
    saldo += v.pensao;
  } else if (v.carreira) {
    const def = c.carreiras.find((x) => x.id === v.carreira?.id);
    if (!def) {
      v.carreira = null;
    } else {
      saldo += def.niveis[v.carreira.nivel].salario;
      v.carreira.anos += 1;
      const a = v.atributos;
      const desempenho = (a.inteligencia + a.carisma + a.felicidade) / 3 + (sortear(v) - 0.5) * 30;
      if (desempenho < 35 && sortear(v) < 0.35) {
        v.carreira = null;
        forcar(v, c, "demissao", fila);
      } else if (v.carreira.anos >= 3 && desempenho >= 60 && v.carreira.nivel < def.niveis.length - 1 && sortear(v) < 0.5) {
        v.carreira.nivel += 1;
        v.carreira.anos = 0;
        forcar(v, c, "promocao", fila);
      }
    }
  } else if (v.escola.etapa === "nenhuma") {
    saldo += RENDA_DE_BICO;
  }
  v.dinheiro += saldo;
  // Aperto: dívida alta dispara um evento de socorro; abaixo do teto ela é renegociada.
  if (v.dinheiro < LIMITE_DE_APERTO) forcar(v, c, "socorro", fila);
  if (v.dinheiro < TETO_DE_DIVIDA) v.dinheiro = TETO_DE_DIVIDA;
}

/** Pessoas envelhecem, esfriam e (os pais) podem morrer. */
function pessoasAnuais(v: Vida, c: Conteudo, fila: string[]): void {
  for (const p of v.pessoas) {
    if (p.falecida) continue;
    p.idade += 1;
    if (p.papel === "amigo" || p.papel === "parceiro" || p.papel === "colega") p.relacao = limitar(p.relacao - 1);
    if ((p.papel === "mae" || p.papel === "pai") && sortear(v) < probabilidadeMorte(p.idade, 65)) {
      p.falecida = true;
      v.flags[`perdeu-${p.papel}`] = true;
      v.atributos.felicidade = limitar(v.atributos.felicidade - 8);
      forcar(v, c, p.papel === "mae" ? "perda-mae" : "perda-pai", fila);
    }
  }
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
    if (e && eventoElegivel(v, e, { ignorarVistos: true, permitirGatilho: true })) {
      v.atual = id;
      return v;
    }
  }
  v.atual = null;
  finalizarAno(v);
  return v;
}

/** Habilidades empurram devagar o atributo ligado a elas; sem treino, na vida adulta, enferrujam. */
function habilidadesAnuais(v: Vida): void {
  for (const h of HABILIDADES) {
    const nivel = v.habilidades[h] ?? 0;
    if (nivel >= MINIMO_DA_HABILIDADE_PARA_BONUS) {
      const atributo = ATRIBUTO_DA_HABILIDADE[h];
      if (v.atributos[atributo] < 50 + nivel / 2) aplicarEfeito(v, { tipo: "atributo", atributo, delta: 1 });
    }
    if (v.idade >= 18 && nivel > 0 && !v.treinadas.includes(h)) v.habilidades[h] = limitar(nivel - 1);
  }
  v.treinadas = [];
}

/** Passos 1 e 2 do ano: envelhece, aplica desgaste e abre a fase Agir com os pontos de tempo. */
export function proximoAno(vida: Vida, c: Conteudo): Vida {
  if (fase(vida) !== "novoAno") throw new Error("proximoAno só vale na fase novoAno");
  const v = structuredClone(vida);
  const forcados: string[] = [];
  if (v.anos > 0) {
    v.idade += 1;
    desgastePassivo(v);
    habilidadesAnuais(v);
    if (v.idade === 18) v.dinheiro += AJUDA_DA_FAMILIA[v.criacao.condicao];
    escolaAnual(v, c, forcados);
    economiaAnual(v, c, forcados);
    pessoasAnuais(v, c, forcados);
  }
  v.anos += 1;
  if (v.atributos.saude <= 0) {
    morrer(v, "Saúde esgotada.");
    return v;
  }
  v.fila = forcados;
  v.agir = { ativo: true, pontos: PONTOS_POR_ESTAGIO[estagioDaIdade(v.idade)], feitas: [], notas: [] };
  return v;
}

/** Fase Agir: gasta pontos de tempo numa ação do estágio. Cada ação vale uma vez por ano. */
export function fazerAcao(vida: Vida, acaoId: string, c: Conteudo): Vida {
  if (fase(vida) !== "agir") throw new Error("fazerAcao só vale na fase agir");
  const situacao = situacaoDasAcoes(vida, c.acoes).find((x) => x.acao.id === acaoId);
  if (!situacao || situacao.estado !== "livre") throw new Error(`Ação indisponível: ${acaoId}`);
  const v = structuredClone(vida);
  const acao = situacao.acao;
  v.agir.pontos -= acao.custo;
  v.agir.feitas.push(acao.id);
  const teto = TETO_POR_ESTAGIO[estagioDaIdade(v.idade)];
  for (const ef of acao.ganhos) {
    if (ef.tipo === "habilidade") {
      const ganho = ganhoDeHabilidade(v.habilidades[ef.habilidade] ?? 0, ef.delta, teto);
      if (ganho !== 0) aplicarEfeito(v, { ...ef, delta: ganho });
      if (ef.delta > 0 && !v.treinadas.includes(ef.habilidade)) v.treinadas.push(ef.habilidade);
    } else aplicar(v, c, ef);
  }
  const reacao = acao.reacoes?.find((r) => r.estilo === v.criacao.estilo);
  if (reacao) {
    for (const ef of reacao.ganhos) aplicar(v, c, ef);
    v.agir.notas.push(reacao.texto);
  }
  if (v.atributos.saude <= 0) morrer(v, "Saúde esgotada.");
  return v;
}

/** Passo 3: fecha as ações e sorteia os eventos do ano (por idade e disparados pelas ações). */
export function encerrarAcoes(vida: Vida, c: Conteudo): Vida {
  if (fase(vida) !== "agir") throw new Error("encerrarAcoes só vale na fase agir");
  const v = structuredClone(vida);
  const feitas = v.agir.feitas.map((id) => c.acoes.find((a) => a.id === id)).filter((a): a is NonNullable<typeof a> => !!a);
  v.agir = { ativo: false, pontos: 0, feitas: [], notas: [] };
  if (v.morte) return v;
  const recentes = (e: Evento) => v.historico.some((h) => h.eventoId === e.id && v.idade - h.idade < DESCANSO_DO_EVENTO);
  const todos = c.eventos.filter((e) => eventoElegivel(v, e));
  // Descanso: evento que já apareceu nos últimos anos espera, para a vida não repetir a mesma cena.
  const descansados = todos.filter((e) => !recentes(e));
  const elegiveis = descansados.length >= 3 ? descansados : todos;
  const r = sortear(v);
  const desejados = r < 0.3 ? 1 : r < 0.8 ? 2 : 3;
  const quantos = v.idade <= 2 ? 1 : desejados;
  const sorteados = sortearPorPeso(v, elegiveis, quantos);
  const escolhidos = new Set(sorteados.map((e) => e.id));
  const disparados: Evento[] = [];
  for (const acao of feitas) {
    for (const d of acao.dispara ?? []) {
      if (sortear(v) >= d.chance || disparados.length >= 2) continue;
      const pool = c.eventos.filter(
        (e) => !e.gatilho && e.tags.includes(d.tag) && !escolhidos.has(e.id) && eventoElegivel(v, e, { permitirGatilho: true }),
      );
      const frescos = pool.filter((e) => !recentes(e));
      const alvo = sortearPorPeso(v, frescos.length > 0 ? frescos : pool, 1)[0];
      if (alvo) {
        escolhidos.add(alvo.id);
        disparados.push(alvo);
      }
    }
  }
  for (const e of [...disparados, ...sorteados]) if (e.unico) v.vistos.push(e.id);
  v.fila = [...v.fila, ...disparados.map((e) => e.id), ...sorteados.map((e) => e.id)];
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
  const passou = !escolha.teste || sortear(v) < chanceDoTeste(v, escolha.teste);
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
  if (!passou && escolha.falha) resultado = escolha.falha;
  // remoções ficam para depois do texto, para o nome ainda aparecer na frase
  const remocao = (ef: Efeito) => ef.tipo === "pessoa" && ef.acao === "remover";
  for (const ef of resultado.efeitos) if (!remocao(ef)) aplicar(v, c, ef);
  const textoDoResultado = interpolar(v, resultado.texto);
  const rotuloEscolha = interpolar(v, escolha.rotulo);
  const tituloEvento = interpolar(v, evento.titulo);
  for (const ef of resultado.efeitos) if (remocao(ef)) aplicar(v, c, ef);
  if (v.atributos.saude <= 0) morrer(v, "Saúde esgotada.");
  const entrada: EntradaHistorico = {
    idade: v.idade,
    eventoId: evento.id,
    titulo: tituloEvento,
    escolha: rotuloEscolha,
    texto: textoDoResultado,
    impacto: impactoDosEfeitos(resultado.efeitos),
  };
  v.historico.push(entrada);
  v.resultado = { eventoId: evento.id, texto: textoDoResultado, efeitos: resultado.efeitos };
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
      (f.maxDinheiro === undefined || v.dinheiro <= f.maxDinheiro) &&
      (f.flag === undefined || v.flags[f.flag] === true) &&
      (f.carreira === undefined || v.ultimaCarreira === f.carreira) &&
      (f.minFelicidade === undefined || v.atributos.felicidade >= f.minFelicidade) &&
      (f.maxFelicidade === undefined || v.atributos.felicidade <= f.maxFelicidade),
  );
  // Frases mais específicas (mais condições) vencem as genéricas.
  const especificidade = (f: Final) => Object.keys(f).filter((k) => k !== "id" && k !== "texto").length;
  const melhor = Math.max(0, ...candidatas.map(especificidade));
  const topo2 = candidatas.filter((f) => especificidade(f) === melhor);
  const frase =
    topo2.length > 0 ? topo2[(v.seed + morte.idade) % topo2.length].texto : "Fim. Sem bis, sem reembolso.";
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

