import { describe, expect, it } from "vitest";
import { conteudo } from "@/content";
import {
  GATILHOS,
  PAPEIS,
  aplicarEfeito,
  condicaoOk,
  criarVida,
  eventoElegivel,
  interpolar,
  proximoAno,
  fase,
  type Condicao,
  type Efeito,
  type Vida,
} from "@/engine";
import { jogarAteMorrer } from "./util";

const novaVida = (seed = 7): Vida => criarVida({ nome: "Teste", pais: "Banânia", seed }, conteudo);
const gerar = () => ({ nome: "Fulano", traco: "teimoso", genero: "m" as const });
const efeitosDe = () =>
  conteudo.eventos.flatMap((e) => e.escolhas.flatMap((c) => c.resultados.flatMap((r) => r.efeitos)));
const condicoesDe = (): Condicao[] =>
  conteudo.eventos.flatMap((e) => [...(e.requisitos ?? []), ...e.escolhas.flatMap((c) => c.requisitos ?? [])]);

describe("conteúdo do M2", () => {
  it("tem pelo menos 40 eventos novos ligados a escola, carreira, dinheiro e relações", () => {
    const sistemas = conteudo.eventos.filter((e) => e.tags.some((t) => ["escola", "trabalho", "dinheiro", "familia", "relacionamento"].includes(t)));
    expect(conteudo.eventos.length).toBeGreaterThanOrEqual(70);
    expect(sistemas.length).toBeGreaterThanOrEqual(45);
  });

  it("todo gatilho do motor tem pelo menos um evento, e todo evento de gatilho usa um gatilho conhecido", () => {
    for (const g of GATILHOS) expect(conteudo.eventos.some((e) => e.gatilho === g), g).toBe(true);
    for (const e of conteudo.eventos) if (e.gatilho) expect(GATILHOS as readonly string[]).toContain(e.gatilho);
  });

  it("eventos de gatilho nunca são sorteados", () => {
    const v = novaVida();
    for (const e of conteudo.eventos.filter((x) => x.gatilho)) expect(eventoElegivel(v, e)).toBe(false);
  });

  it("quem entra numa carreira exige a formação dela", () => {
    const ordem = ["nenhuma", "fundamental", "medio", "superior"];
    for (const e of conteudo.eventos) {
      for (const esc of e.escolhas) {
        for (const r of esc.resultados) {
          for (const ef of r.efeitos) {
            if (ef.tipo !== "carreira" || ef.acao !== "entrar") continue;
            const def = conteudo.carreiras.find((c) => c.id === ef.id);
            expect(def, `${e.id}: carreira ${ef.id}`).toBeDefined();
            const reqs = [...(e.requisitos ?? []), ...(esc.requisitos ?? [])];
            const minimo = Math.max(0, ...reqs.map((c) => (c.tipo === "formacao" && c.min ? ordem.indexOf(c.min) : 0)));
            expect(minimo, `${e.id} / ${esc.rotulo}`).toBeGreaterThanOrEqual(ordem.indexOf(def!.formacaoMin));
          }
        }
      }
    }
  });

  it("pessoas citadas em condições, efeitos e textos existem como papel conhecido", () => {
    const base = new Set<string>(PAPEIS);
    const ids = (id: string) => base.has(id.replace(/-\d+$/, "") as never);
    for (const c of condicoesDe()) if (c.tipo === "relacao") expect(ids(c.quem), c.quem).toBe(true);
    for (const ef of efeitosDe()) {
      if (ef.tipo === "relacao") expect(ids(ef.quem), ef.quem).toBe(true);
      if (ef.tipo === "pessoa") expect(ids(ef.id), ef.id).toBe(true);
    }
    for (const e of conteudo.eventos) {
      const textos = [e.titulo, e.texto, ...e.escolhas.flatMap((c) => [c.rotulo, ...c.resultados.map((r) => r.texto)])];
      for (const t of textos) for (const m of t.matchAll(/\{([a-z0-9-]+)\}/g)) expect(ids(m[1]), `${e.id}: {${m[1]}}`).toBe(true);
    }
  });

  it("carreiras têm salários crescentes por nível", () => {
    expect(conteudo.carreiras.length).toBeGreaterThanOrEqual(6);
    for (const c of conteudo.carreiras) {
      for (let i = 1; i < c.niveis.length; i++) expect(c.niveis[i].salario, c.id).toBeGreaterThan(c.niveis[i - 1].salario);
    }
  });
});

describe("família, escola e carreira", () => {
  it("sorteia a família no nascimento: mãe sempre, pai e irmão às vezes, 1 traço cada", () => {
    const vidas = Array.from({ length: 60 }, (_, i) => novaVida(i + 1));
    for (const v of vidas) {
      expect(v.pessoas.some((p) => p.id === "mae")).toBe(true);
      for (const p of v.pessoas) {
        expect(p.relacao).toBeGreaterThanOrEqual(0);
        expect(p.relacao).toBeLessThanOrEqual(100);
        expect(conteudo.temperamentos.some((t) => t.id === p.traco)).toBe(true);
      }
    }
    expect(vidas.some((v) => v.pessoas.some((p) => p.id === "pai"))).toBe(true);
    expect(vidas.some((v) => v.pessoas.some((p) => p.id === "irmao"))).toBe(true);
    expect(vidas.some((v) => !v.pessoas.some((p) => p.id === "irmao"))).toBe(true);
  });

  it("a escola começa aos 6, termina o fundamental aos 15 e o médio aos 18 (quando as notas deixam)", () => {
    let conferidos = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const marcos: Record<number, string> = {};
      jogarAteMorrer(seed, "primeira", conteudo, (v) => {
        if (v.idade === 6 || v.idade === 15 || v.idade === 18) marcos[v.idade] ??= `${v.escola.etapa}/${v.formacao}`;
      });
      // quem morre cedo não chega ao marco; os demais precisam cumpri-lo
      if (marcos[6]) {
        conferidos++;
        expect(marcos[6]).toBe("fundamental/nenhuma");
      }
      if (marcos[15]) expect(marcos[15]).toBe("medio/fundamental");
      if (marcos[18]) expect(["nenhuma/medio", "nenhuma/fundamental"]).toContain(marcos[18]);
    }
    expect(conferidos).toBeGreaterThan(15);
  });

  it("pessoa adicionada ganha nome e traço; filhos ganham ids únicos; relação some se a pessoa sai", () => {
    const v = novaVida();
    aplicarEfeito(v, { tipo: "pessoa", acao: "adicionar", id: "parceiro", papel: "parceiro" }, gerar);
    aplicarEfeito(v, { tipo: "pessoa", acao: "adicionar", id: "filho", papel: "filho" }, gerar);
    aplicarEfeito(v, { tipo: "pessoa", acao: "adicionar", id: "filho", papel: "filho" }, gerar);
    expect(v.pessoas.filter((p) => p.papel === "filho").map((p) => p.id)).toEqual(["filho", "filho-2"]);
    aplicarEfeito(v, { tipo: "relacao", quem: "parceiro", delta: 100 }, gerar);
    expect(v.pessoas.find((p) => p.id === "parceiro")?.relacao).toBe(100);
    expect(condicaoOk(v, { tipo: "relacao", quem: "parceiro", min: 90 })).toBe(true);
    aplicarEfeito(v, { tipo: "pessoa", acao: "remover", id: "parceiro" });
    expect(condicaoOk(v, { tipo: "relacao", quem: "parceiro", existe: false })).toBe(true);
    expect(condicaoOk(v, { tipo: "relacao", quem: "parceiro", min: 0 })).toBe(false);
  });

  it("interpola nomes nos textos e usa 'alguém' quando a pessoa não existe", () => {
    const v = novaVida();
    const nome = v.pessoas.find((p) => p.id === "mae")!.nome;
    expect(interpolar(v, "Ligue para {mae}.")).toBe(`Ligue para ${nome}.`);
    expect(interpolar(v, "Fale com {parceiro}.")).toBe("Fale com alguém.");
  });

  it("carreira só começa com a formação exigida; promoção sobe o nível uma vez por vez", () => {
    const v = novaVida();
    const entrar: Efeito = { tipo: "carreira", acao: "entrar", id: "programador" };
    aplicarEfeito(v, entrar, gerar, conteudo.carreiras);
    expect(v.carreira).toBeNull();
    v.formacao = "superior";
    aplicarEfeito(v, entrar, gerar, conteudo.carreiras);
    expect(v.carreira).toEqual({ id: "programador", nivel: 0, anos: 0 });
    const promover: Efeito = { tipo: "carreira", acao: "promover" };
    for (let i = 0; i < 5; i++) aplicarEfeito(v, promover, gerar, conteudo.carreiras);
    expect(v.carreira?.nivel).toBe(conteudo.carreiras.find((c) => c.id === "programador")!.niveis.length - 1);
  });

  it("matrícula na faculdade só vale com ensino médio e sem estar estudando", () => {
    const v = novaVida();
    aplicarEfeito(v, { tipo: "escola", acao: "matricular" }, gerar);
    expect(v.escola.etapa).toBe("nenhuma");
    v.formacao = "medio";
    aplicarEfeito(v, { tipo: "escola", acao: "matricular" }, gerar);
    expect(v.escola.etapa).toBe("superior");
  });

  it("o salário entra e o custo de vida sai todo ano de adulto", () => {
    const v = novaVida();
    v.idade = 30;
    v.anos = 31;
    v.atributos = { saude: 90, felicidade: 90, inteligencia: 90, aparencia: 50, carisma: 90 };
    v.formacao = "medio";
    v.carreira = { id: "vendedor", nivel: 0, anos: 0 };
    v.dinheiro = 0;
    v.pessoas = v.pessoas.filter((p) => p.papel !== "mae" && p.papel !== "pai");
    expect(fase(v)).toBe("novoAno");
    const depois = proximoAno(v, conteudo);
    // salário 2000 − custo de vida 1200, antes de qualquer evento do ano
    expect(depois.carreira?.anos).toBe(1);
    expect(depois.dinheiro).toBe(800);
  });

  it("aposenta aos 65 com pensão de 60% do último salário", () => {
    const v = novaVida();
    v.idade = 64;
    v.anos = 65;
    v.atributos = { saude: 95, felicidade: 80, inteligencia: 80, aparencia: 50, carisma: 80 };
    v.formacao = "superior";
    v.carreira = { id: "programador", nivel: 2, anos: 1 };
    v.pessoas = [];
    const depois = proximoAno(v, conteudo);
    expect(depois.flags.aposentado).toBe(true);
    expect(depois.carreira).toBeNull();
    expect(depois.pensao).toBe(Math.round(8500 * 0.6));
  });

  it("os pais podem morrer e deixam de contar como relação viva, mas o nome continua nos textos", () => {
    let achou = false;
    for (let seed = 1; seed <= 40 && !achou; seed++) {
      jogarAteMorrer(seed, "primeira", conteudo, (v) => {
        const mae = v.pessoas.find((p) => p.id === "mae");
        if (mae?.falecida && !achou) {
          achou = true;
          expect(condicaoOk(v, { tipo: "relacao", quem: "mae", min: 0 })).toBe(false);
          expect(interpolar(v, "{mae}")).toBe(mae.nome);
          expect(v.flags["perdeu-mae"]).toBe(true);
        }
      });
    }
    expect(achou).toBe(true);
  });
});

describe("plausibilidade com os sistemas", () => {
  it("a maioria trabalha, parte faz faculdade, e ninguém termina com valores fora do limite", () => {
    let trabalharam = 0;
    let superior = 0;
    const n = 60;
    for (let seed = 1; seed <= n; seed++) {
      const v = jogarAteMorrer(seed, "primeira");
      if (v.flags["ja-trabalhou"]) trabalharam++;
      if (v.formacao === "superior") superior++;
      for (const p of v.pessoas) {
        expect(p.relacao).toBeGreaterThanOrEqual(0);
        expect(p.relacao).toBeLessThanOrEqual(100);
      }
      expect(Number.isFinite(v.dinheiro)).toBe(true);
    }
    expect(trabalharam / n).toBeGreaterThan(0.8);
    expect(superior / n).toBeGreaterThan(0.1);
    expect(superior / n).toBeLessThan(0.8);
  }, 60000);
});
