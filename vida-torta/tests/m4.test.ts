import { describe, expect, it } from "vitest";
import { conteudo } from "@/content";
import { conquistasDaVida, resumoFinal, type Efeito } from "@/engine";
import { jogarAteMorrer } from "./util";

const efeitos = (): Efeito[] =>
  conteudo.eventos.flatMap((e) => e.escolhas.flatMap((c) => c.resultados.flatMap((r) => r.efeitos)));

// flags que o próprio motor liga (jogo.ts / regras.ts), além das ligadas por eventos
const FLAGS_DO_MOTOR = ["ja-trabalhou", "largou-faculdade", "evadiu-medio", "perdeu-mae", "perdeu-pai"];

describe("M4: volume e variedade de conteúdo", () => {
  it("chega a 150 eventos, 12 carreiras e finais variados", () => {
    expect(conteudo.eventos.length).toBeGreaterThanOrEqual(150);
    expect(conteudo.carreiras.length).toBeGreaterThanOrEqual(12);
    expect(conteudo.finais.length).toBeGreaterThanOrEqual(20);
    expect(conteudo.conquistas.length).toBeGreaterThanOrEqual(20);
  });

  it("toda carreira tem pelo menos um evento que entra nela", () => {
    const entradas = new Set(efeitos().flatMap((ef) => (ef.tipo === "carreira" && ef.acao === "entrar" && ef.id ? [ef.id] : [])));
    for (const c of conteudo.carreiras) expect(entradas.has(c.id), c.id).toBe(true);
  });

  it("ids de finais e conquistas são únicos", () => {
    for (const lista of [conteudo.finais, conteudo.conquistas]) {
      const ids = lista.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("flags usadas por finais e conquistas existem em algum efeito ou no motor", () => {
    const ligadas = new Set([
      ...FLAGS_DO_MOTOR,
      ...efeitos().flatMap((ef) => (ef.tipo === "flag" && ef.valor ? [ef.flag] : [])),
    ]);
    for (const f of conteudo.finais) if (f.flag) expect(ligadas.has(f.flag), f.id).toBe(true);
    for (const q of conteudo.conquistas)
      for (const c of q.condicoes) if (c.tipo === "flag" && c.valor) expect(ligadas.has(c.flag), q.id).toBe(true);
  });

  it("carreiras citadas por finais existem", () => {
    const ids = new Set(conteudo.carreiras.map((c) => c.id));
    for (const f of conteudo.finais) if (f.carreira) expect(ids.has(f.carreira), f.id).toBe(true);
  });

  it("títulos de eventos e textos de resultado não se repetem", () => {
    const titulos = conteudo.eventos.map((e) => e.titulo);
    expect(new Set(titulos).size).toBe(titulos.length);
    const textos = conteudo.eventos.flatMap((e) => e.escolhas.flatMap((c) => c.resultados.map((r) => r.texto)));
    const repetidos = textos.filter((t, i) => textos.indexOf(t) !== i);
    expect(repetidos).toEqual([]);
  });
});

describe("M4: conquistas e finais em vidas completas", () => {
  it("vida em andamento não conquista nada", () => {
    const v = jogarAteMorrer(1);
    expect(conquistasDaVida({ ...v, morte: null }, conteudo)).toEqual([]);
  });

  it("conquistas são determinísticas e as vidas variam", () => {
    const vistas = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const v = jogarAteMorrer(seed, seed % 2 ? "primeira" : "alternada");
      const a = conquistasDaVida(v, conteudo).map((q) => q.id);
      expect(conquistasDaVida(v, conteudo).map((q) => q.id)).toEqual(a);
      a.forEach((id) => vistas.add(id));
    }
    expect(vistas.size).toBeGreaterThanOrEqual(8);
  });

  it("a frase final varia entre vidas e sempre existe", () => {
    const frases = new Set<string>();
    for (let seed = 1; seed <= 80; seed++) {
      const v = jogarAteMorrer(seed, "alternada");
      const r = resumoFinal(v, conteudo);
      expect(r.frase.length).toBeGreaterThan(0);
      frases.add(r.frase);
    }
    expect(frases.size).toBeGreaterThanOrEqual(6);
  });
});

describe("eventos de gatilho aparecem de verdade nas vidas", () => {
  it("formaturas, promoção, demissão, aposentadoria e luto são exibidos", () => {
    const vistos = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const v = jogarAteMorrer(seed, seed % 2 ? "primeira" : "alternada");
      for (const h of v.historico) vistos.add(conteudo.eventos.find((e) => e.id === h.eventoId)?.gatilho ?? "");
    }
    for (const g of ["formatura-fundamental", "formatura-medio", "aposentadoria", "demissao", "promocao", "perda-mae"])
      expect(vistos.has(g), g).toBe(true);
  }, 60_000);
});
