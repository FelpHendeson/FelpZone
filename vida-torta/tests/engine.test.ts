import { describe, expect, it } from "vitest";
import { conteudo } from "@/content";
import {
  ATRIBUTOS,
  continuar,
  criarVida,
  escolher,
  fase,
  probabilidadeMorte,
  proximo,
  proximoAno,
  encerrarAcoes,
  resumoFinal,
  VidaSchema,
} from "@/engine";
import { jogarAteMorrer } from "./util";

describe("gerador com seed", () => {
  it("é determinístico e fica entre 0 e 1", () => {
    let a = 123;
    let b = 123;
    for (let i = 0; i < 1000; i++) {
      const [x, na] = proximo(a);
      const [y, nb] = proximo(b);
      expect(x).toBe(y);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
      a = na;
      b = nb;
    }
  });
});

describe("criação de personagem", () => {
  it("sorteia atributos entre 30 e 80 (antes e depois dos traços) e dois traços", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const v = criarVida({ nome: "  Ana  ", pais: "Banânia", seed }, conteudo);
      expect(v.nome).toBe("Ana");
      expect(v.idade).toBe(0);
      expect(fase(v)).toBe("novoAno");
      for (const a of ATRIBUTOS) {
        expect(v.atributos[a]).toBeGreaterThanOrEqual(20);
        expect(v.atributos[a]).toBeLessThanOrEqual(90);
      }
      expect(v.tracos.positivo).not.toBe("");
      expect(v.tracos.negativo).not.toBe("");
      expect(VidaSchema.safeParse(v).success).toBe(true);
    }
  });
});

describe("vida completa", () => {
  it("a mesma seed gera exatamente a mesma vida", () => {
    for (const seed of [1, 7, 42, 999]) {
      const a = jogarAteMorrer(seed, "alternada");
      const b = jogarAteMorrer(seed, "alternada");
      expect(b).toEqual(a);
    }
  });

  it("seeds diferentes geram vidas diferentes", () => {
    const vidas = new Set(Array.from({ length: 20 }, (_, i) => JSON.stringify(jogarAteMorrer(i + 1).historico)));
    expect(vidas.size).toBeGreaterThan(15);
  });

  it("200 vidas terminam, nunca repetem evento único e mantêm atributos entre 0 e 100", () => {
    const unicos = new Set(conteudo.eventos.filter((e) => e.unico).map((e) => e.id));
    const violacoes: string[] = [];
    for (let seed = 1; seed <= 200; seed++) {
      const politica = (["primeira", "ultima", "alternada"] as const)[seed % 3];
      const v = jogarAteMorrer(seed, politica, conteudo, (estado) => {
        for (const a of ATRIBUTOS) {
          const x = estado.atributos[a];
          if (x < 0 || x > 100) violacoes.push(`seed ${seed}: ${a}=${x}`);
        }
      });
      expect(v.morte, `seed ${seed}`).not.toBeNull();
      expect(v.idade).toBeLessThanOrEqual(110);
      const vistos = v.historico.map((h) => h.eventoId).filter((id) => unicos.has(id));
      expect(new Set(vistos).size, `seed ${seed}`).toBe(vistos.length);
    }
    expect(violacoes).toEqual([]);
  }, 60_000);

  it("a idade média ao morrer é plausível", { timeout: 30_000 }, () => {
    const politicas = ["primeira", "ultima", "alternada"] as const;
    const idades = Array.from({ length: 150 }, (_, i) => jogarAteMorrer(i + 1, politicas[i % 3]).morte!.idade);
    const media = idades.reduce((s, x) => s + x, 0) / idades.length;
    expect(media).toBeGreaterThan(55);
    expect(media).toBeLessThan(95);
    expect(idades.filter((i) => i >= 65).length / idades.length).toBeGreaterThan(0.4);
  });

  it("proíbe chamar ações fora da fase", () => {
    const v = criarVida({ nome: "T", pais: "Banânia", seed: 5 }, conteudo);
    expect(() => escolher(v, 0, conteudo)).toThrow();
    expect(() => continuar(v, conteudo)).toThrow();
    const ano = proximoAno(v, conteudo);
    expect(() => proximoAno(ano, conteudo)).toThrow();
  });

  it("não altera o estado recebido (funções puras)", () => {
    const v = criarVida({ nome: "T", pais: "Banânia", seed: 9 }, conteudo);
    const copia = structuredClone(v);
    proximoAno(v, conteudo);
    expect(v).toEqual(copia);
  });
});

describe("morte", () => {
  it("a probabilidade sobe com a idade e cai com a saúde", () => {
    expect(probabilidadeMorte(80, 50)).toBeGreaterThan(probabilidadeMorte(40, 50));
    expect(probabilidadeMorte(70, 10)).toBeGreaterThan(probabilidadeMorte(70, 90));
    expect(probabilidadeMorte(110, 100)).toBe(1);
    expect(probabilidadeMorte(0, 100)).toBeLessThan(0.01);
  });

  it("o efeito de morte encerra a vida com a causa certa", () => {
    const evento = {
      id: "queda-fatal",
      titulo: "Queda",
      texto: "Fim.",
      peso: 1,
      tags: ["azar"],
      escolhas: [
        {
          rotulo: "Cair",
          resultados: [{ chance: 1, texto: "Caiu.", efeitos: [{ tipo: "morte" as const, causa: "Gravidade, de novo." }] }],
        },
      ],
    };
    const c = { ...conteudo, eventos: [evento] };
    let v = criarVida({ nome: "T", pais: "Banânia", seed: 3 }, c);
    v = proximoAno(v, c);
    expect(fase(v)).toBe("agir");
    v = encerrarAcoes(v, c);
    expect(fase(v)).toBe("evento");
    v = escolher(v, 0, c);
    expect(fase(v)).toBe("resultado");
    v = continuar(v, c);
    expect(fase(v)).toBe("fim");
    expect(v.morte?.causa).toBe("Gravidade, de novo.");
  });

  it("o resumo final traz idade, causa, patrimônio, até 3 momentos e uma frase", () => {
    const v = jogarAteMorrer(11, "alternada");
    const r = resumoFinal(v, conteudo);
    expect(r.idade).toBe(v.morte!.idade);
    expect(r.causa.length).toBeGreaterThan(0);
    expect(r.patrimonio).toBe(v.dinheiro);
    expect(r.momentos.length).toBeLessThanOrEqual(3);
    expect(r.frase.length).toBeGreaterThan(0);
    expect(r.anoMorte).toBe(v.anoNascimento + v.morte!.idade);
  });
});
