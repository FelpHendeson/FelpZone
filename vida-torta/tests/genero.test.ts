import { describe, expect, it } from "vitest";
import { conteudo } from "@/content";
import { criarVida, interpolar, type Vida } from "@/engine";
import { descreverCondicao } from "@/ui/rotulos";

const VARIAVEIS = ["amigo", "irmao", "parceiro", "filho", "colega"];

function vidaCom(genero: "m" | "f"): Vida {
  const v = criarVida({ nome: "Teste", pais: "Banânia", seed: 1 }, conteudo);
  v.pessoas = [{ id: "amigo", nome: "Nome", genero, papel: "amigo", relacao: 60, traco: "teimoso", idade: 30 }];
  return v;
}

describe("marcadores de gênero", () => {
  it("concordam com o gênero da pessoa", () => {
    expect(interpolar(vidaCom("f"), "{o:amigo} {ele:amigo} {dele:amigo} brav{o:amigo}")).toBe("a ela dela brava");
    expect(interpolar(vidaCom("m"), "{o:amigo} {ele:amigo} {dele:amigo} brav{o:amigo}")).toBe("o ele dele bravo");
    expect(interpolar(vidaCom("f"), "{Ele:amigo} riu")).toBe("Ela riu");
  });
  it("modo estrito falha com pessoa ausente", () => {
    const v = vidaCom("m");
    v.pessoas = [];
    expect(() => interpolar(v, "{amigo}", true)).toThrow();
  });
  it("conteúdo não deixa artigo ou pronome fixo diante de papel de gênero variável", () => {
    const problemas: string[] = [];
    const fixo = new RegExp(`\\b(o|do|da|no|na|ao|à|pelo|pela|um|uma|seu|sua|ele|ela|dele|dela)\\s+\\{(${VARIAVEIS.join("|")})\\}`, "i");
    const pronome = /\b(ele|ela|dele|dela)\b/i;
    for (const e of conteudo.eventos) {
      const blocos = [e.titulo, e.texto, ...e.escolhas.flatMap((c) => [c.rotulo, ...c.resultados.map((r) => r.texto)])];
      for (const t of blocos) {
        if (fixo.test(t)) problemas.push(`${e.id}: artigo fixo em "${t}"`);
        const usaVariavel = VARIAVEIS.some((p) => t.includes(`{${p}}`));
        if (usaVariavel && pronome.test(t.replace(/\{[^}]*\}/g, ""))) problemas.push(`${e.id}: pronome fixo em "${t}"`);
      }
    }
    expect(problemas).toEqual([]);
  });
});

describe("requisitos visíveis", () => {
  it("toda condição usada no conteúdo tem descrição legível", () => {
    for (const e of conteudo.eventos)
      for (const c of e.escolhas)
        for (const r of c.requisitos ?? []) expect(descreverCondicao(r), e.id).toMatch(/\S/);
  });
});
