import { describe, expect, it } from "vitest";
import { conteudo, paises, nomes } from "@/content";
import { ESTAGIOS, estagioDaIdade, eventoElegivel, criarVida, type Efeito, type Condicao } from "@/engine";

const { eventos } = conteudo;

describe("conteúdo dos eventos", () => {
  it("tem pelo menos 30 eventos e cada estágio de vida coberto", () => {
    expect(eventos.length).toBeGreaterThanOrEqual(30);
    for (const estagio of ESTAGIOS) {
      const cobre = eventos.filter((e) => {
        const idades = Array.from({ length: 121 }, (_, i) => i).filter(
          (i) => (e.idadeMin ?? 0) <= i && i <= (e.idadeMax ?? 120),
        );
        return idades.some((i) => estagioDaIdade(i) === estagio);
      });
      expect(cobre.length, `estágio ${estagio}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("a soma das chances de cada escolha é 1", () => {
    for (const e of eventos) {
      for (const esc of e.escolhas) {
        const soma = esc.resultados.reduce((s, r) => s + r.chance, 0);
        expect(Math.abs(soma - 1), `${e.id} / ${esc.rotulo}`).toBeLessThan(1e-9);
      }
    }
  });

  it("ids são únicos e em kebab-case", () => {
    const ids = eventos.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("respeita os limites de tamanho de texto (280) e rótulo (60)", () => {
    for (const e of eventos) {
      expect(e.texto.length, e.id).toBeLessThanOrEqual(280);
      for (const esc of e.escolhas) {
        expect(esc.rotulo.length, e.id).toBeLessThanOrEqual(60);
        for (const r of esc.resultados) expect(r.texto.length, e.id).toBeLessThanOrEqual(280);
      }
    }
  });

  it("toda flag exigida em uma condição é definida por algum efeito", () => {
    const definidas = new Set<string>();
    const exigidas = new Set<string>();
    const efeitos: Efeito[] = eventos.flatMap((e) =>
      e.escolhas.flatMap((c) => c.resultados.flatMap((r) => r.efeitos)),
    );
    for (const ef of efeitos) if (ef.tipo === "flag") definidas.add(ef.flag);
    const condicoes: Condicao[] = eventos.flatMap((e) => [
      ...(e.requisitos ?? []),
      ...e.escolhas.flatMap((c) => c.requisitos ?? []),
    ]);
    for (const c of condicoes) if (c.tipo === "flag") exigidas.add(c.flag);
    for (const f of exigidas) expect(definidas.has(f), `flag ${f}`).toBe(true);
  });

  it("todo evento tem ao menos uma escolha sem requisitos", () => {
    for (const e of eventos) {
      expect(e.escolhas.some((c) => !c.requisitos?.length), e.id).toBe(true);
    }
  });

  it("todo ano de 0 a 120 tem ao menos um evento elegível numa vida nova", () => {
    for (let idade = 0; idade <= 120; idade++) {
      const v = { ...criarVida({ nome: "T", pais: "Banânia", seed: 1 }, conteudo), idade };
      expect(eventos.some((e) => eventoElegivel(v, e)), `idade ${idade}`).toBe(true);
    }
  });

  it("traços, países e nomes existem", () => {
    expect(conteudo.tracos.filter((t) => t.tipo === "positivo").length).toBeGreaterThan(0);
    expect(conteudo.tracos.filter((t) => t.tipo === "negativo").length).toBeGreaterThan(0);
    expect(paises.length).toBeGreaterThan(1);
    expect(nomes.length).toBeGreaterThan(1);
  });
});
