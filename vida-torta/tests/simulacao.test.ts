import { describe, expect, it } from "vitest";
import { conteudo } from "@/content";
import {
  ATRIBUTOS,
  continuar,
  criarVida,
  encerrarAcoes,
  fazerAcao,
  situacaoDasAcoes,
  HABILIDADES,
  escolher,
  escolhasDisponiveis,
  fase,
  interpolar,
  proximo,
  proximoAno,
  type Vida,
} from "@/engine";

/** Teste de simulação em massa: um bot joga muitas vidas e confere as invariantes do jogo. */
const VIDAS_POR_ESTRATEGIA = Number(process.env.SIM_VIDAS ?? 500);
const ESTRATEGIAS = ["primeira", "ultima", "aleatoria"] as const;
type Estrategia = (typeof ESTRATEGIAS)[number];

const PATRIMONIO_MINIMO = -20_000;
const PATRIMONIO_MAXIMO = 2_000_000;
const IDADE_MAXIMA = 130;

const eventoPorId = new Map(conteudo.eventos.map((e) => [e.id, e]));
const nomesDe = { m: new Set(conteudo.nomes.m), f: new Set(conteudo.nomes.f) };
const RUIM = /undefined|NaN|\[object|\{[^}]*\}|null/;

function conferirTexto(texto: string, contexto: string, erros: string[]): void {
  if (RUIM.test(texto)) erros.push(`${contexto}: texto com marcador não resolvido ou valor inválido: "${texto}"`);
}

function conferirEstado(v: Vida, erros: string[], contexto: string): void {
  for (const a of ATRIBUTOS) {
    const x = v.atributos[a];
    if (!Number.isFinite(x) || x < 0 || x > 100) erros.push(`${contexto}: atributo ${a} fora de 0 a 100 (${x})`);
  }
  if (!Number.isFinite(v.dinheiro)) erros.push(`${contexto}: dinheiro inválido (${v.dinheiro})`);
  if (v.dinheiro < PATRIMONIO_MINIMO || v.dinheiro > PATRIMONIO_MAXIMO)
    erros.push(`${contexto}: patrimônio absurdo (${v.dinheiro}) aos ${v.idade} anos`);
  for (const h of HABILIDADES) {
    const x = v.habilidades[h];
    if (!Number.isFinite(x) || x < 0 || x > 100) erros.push(`${contexto}: habilidade ${h} fora de 0 a 100 (${x})`);
  }
  for (const o of ["afeto", "disciplina", "indole"] as const) {
    const x = v.ocultos[o];
    if (!Number.isFinite(x) || x < 0 || x > 100) erros.push(`${contexto}: ${o} fora de 0 a 100 (${x})`);
  }
  if (v.genero !== "m" && v.genero !== "f") erros.push(`${contexto}: jogador sem gênero`);
  if (v.agir.pontos < 0) erros.push(`${contexto}: pontos de tempo negativos`);
  for (const p of v.pessoas) {
    if (p.genero !== "m" && p.genero !== "f") erros.push(`${contexto}: ${p.nome} sem gênero`);
    else if (!nomesDe[p.genero].has(p.nome)) erros.push(`${contexto}: nome "${p.nome}" não é da lista do gênero ${p.genero}`);
    if (p.papel === "mae" && p.genero !== "f") erros.push(`${contexto}: mãe com gênero ${p.genero}`);
    if (p.papel === "pai" && p.genero !== "m") erros.push(`${contexto}: pai com gênero ${p.genero}`);
    if (p.relacao < 0 || p.relacao > 100) erros.push(`${contexto}: relação fora de 0 a 100 (${p.relacao})`);
  }
}

function jogar(seed: number, estrategia: Estrategia): { v: Vida; erros: string[] } {
  const erros: string[] = [];
  let v = criarVida({ nome: "Bot", pais: "Banânia", seed }, conteudo);
  let sorteio = seed ^ 0x9e3779b9;
  const sortear = () => {
    const [x, s] = proximo(sorteio >>> 0);
    sorteio = s;
    return x;
  };
  const contexto = `seed ${seed}/${estrategia}`;
  const unicosVistos = new Set<string>();
  let passos = 0;
  while (fase(v) !== "fim") {
    if (++passos > 6000) {
      erros.push(`${contexto}: a vida não terminou`);
      break;
    }
    const f = fase(v);
    if (f === "novoAno") v = proximoAno(v, conteudo);
    else if (f === "agir") {
      const livres = situacaoDasAcoes(v, conteudo.acoes).filter((x) => x.estado === "livre");
      const escolhida =
        estrategia === "primeira" ? livres[0] : estrategia === "ultima" ? livres[livres.length - 1] : livres[Math.floor(sortear() * livres.length)];
      // a estratégia aleatória também passa o ano sem gastar tudo, às vezes
      if (!escolhida || (estrategia === "aleatoria" && sortear() < 0.15)) v = encerrarAcoes(v, conteudo);
      else v = fazerAcao(v, escolhida.acao.id, conteudo);
    }
    else if (f === "evento") {
      const e = eventoPorId.get(v.atual!)!;
      if (e.unico) {
        if (unicosVistos.has(e.id)) erros.push(`${contexto}: evento único repetido (${e.id})`);
        unicosVistos.add(e.id);
      }
      try {
        conferirTexto(interpolar(v, e.titulo, true), `${contexto} título de ${e.id}`, erros);
        conferirTexto(interpolar(v, e.texto, true), `${contexto} texto de ${e.id}`, erros);
        for (const c of escolhasDisponiveis(v, e)) conferirTexto(interpolar(v, c.rotulo, true), `${contexto} rótulo em ${e.id}`, erros);
      } catch (err) {
        erros.push(`${contexto} ${e.id}: ${(err as Error).message}`);
      }
      const n = escolhasDisponiveis(v, e).length;
      if (n === 0) {
        erros.push(`${contexto}: evento ${e.id} sem escolha disponível`);
        break;
      }
      const indice = estrategia === "primeira" ? 0 : estrategia === "ultima" ? n - 1 : Math.floor(sortear() * n);
      v = escolher(v, indice, conteudo);
    } else {
      if (v.resultado) conferirTexto(v.resultado.texto, `${contexto} resultado de ${v.resultado.eventoId}`, erros);
      v = continuar(v, conteudo);
    }
    conferirEstado(v, erros, contexto);
    if (v.idade > IDADE_MAXIMA) {
      erros.push(`${contexto}: idade absurda (${v.idade})`);
      break;
    }
    if (erros.length > 5) break;
  }
  if (!v.morte && fase(v) === "fim") erros.push(`${contexto}: vida terminou sem morte registrada`);
  return { v, erros };
}

describe("variedade e economia", () => {
  it("as mortes têm causas variadas e poucas vidas terminam no vermelho", () => {
    const causas = new Map<string, number>();
    let vermelho = 0;
    const total = 300;
    for (let seed = 1; seed <= total; seed++) {
      const { v } = jogar(seed * 31 + 5, "aleatoria");
      causas.set(v.morte!.causa, (causas.get(v.morte!.causa) ?? 0) + 1);
      if (v.dinheiro < -10_000) vermelho++;
    }
    expect(causas.size).toBeGreaterThanOrEqual(12);
    expect(Math.max(...causas.values()) / total).toBeLessThan(0.4);
    expect(vermelho / total).toBeLessThan(0.05);
  }, 120_000);
});

describe("simulação em massa", () => {
  for (const estrategia of ESTRATEGIAS) {
    it(`${VIDAS_POR_ESTRATEGIA} vidas na estratégia "${estrategia}" respeitam as invariantes`, () => {
      const todos: string[] = [];
      for (let seed = 1; seed <= VIDAS_POR_ESTRATEGIA; seed++) {
        const { erros } = jogar(seed * 7919 + estrategia.length, estrategia);
        todos.push(...erros);
        if (todos.length > 15) break;
      }
      expect(todos, todos.slice(0, 15).join("\n")).toEqual([]);
    }, 240_000);
  }
});
