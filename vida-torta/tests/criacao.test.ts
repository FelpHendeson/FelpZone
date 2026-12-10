import { describe, expect, it } from "vitest";
import { conteudo } from "@/content";
import {
  AJUDA_DA_FAMILIA,
  BASE_DA_CRIACAO,
  ESTILOS,
  criarVida,
  escolhasDisponiveis,
  fazerAcao,
  interpolar,
  proximoAno,
  type Estilo,
  type Vida,
} from "@/engine";
import { pistasDaCriacao } from "@/ui/rotulos";

const vida = (seed: number, genero?: "m" | "f"): Vida => criarVida({ nome: "Teste", pais: "Banânia", seed, genero }, conteudo);

function comEstilo(estilo: Estilo, idade = 0): Vida {
  const v = vida(5, "f");
  v.criacao.estilo = estilo;
  v.ocultos = { ...BASE_DA_CRIACAO[estilo] };
  v.idade = idade;
  v.anos = idade;
  return proximoAno(v, conteudo);
}

describe("criação e família", () => {
  it("sorteia estilo e condição, com ocultos perto da base do estilo", () => {
    const estilos = new Set<string>();
    const condicoes = new Set<string>();
    for (let seed = 1; seed <= 80; seed++) {
      const v = vida(seed);
      estilos.add(v.criacao.estilo);
      condicoes.add(v.criacao.condicao);
      const base = BASE_DA_CRIACAO[v.criacao.estilo];
      expect(Math.abs(v.ocultos.afeto - base.afeto)).toBeLessThanOrEqual(8);
      expect(Math.abs(v.ocultos.indole - base.indole)).toBeLessThanOrEqual(8);
    }
    expect(estilos.size).toBe(ESTILOS.length);
    expect(condicoes.size).toBe(3);
  });
  it("respeita o gênero escolhido e os pais têm nome coerente", () => {
    const v = vida(7, "f");
    expect(v.genero).toBe("f");
    expect(interpolar(v, "{Ele:eu} {o:eu}")).toBe("Ela a");
    expect(v.pessoas.find((p) => p.id === "mae")?.genero).toBe("f");
  });
  it("a reação dos pais depende do estilo e mexe nos ocultos", () => {
    const carinhoso = fazerAcao(comEstilo("carinhoso"), "chorar-por-comida", conteudo);
    const negligente = fazerAcao(comEstilo("negligente"), "chorar-por-comida", conteudo);
    expect(carinhoso.ocultos.afeto).toBeGreaterThan(BASE_DA_CRIACAO.carinhoso.afeto);
    expect(negligente.ocultos.afeto).toBeLessThan(BASE_DA_CRIACAO.negligente.afeto);
    expect(negligente.ocultos.indole).toBeGreaterThan(BASE_DA_CRIACAO.negligente.indole);
    expect(carinhoso.agir.notas[0]).not.toBe(negligente.agir.notas[0]);
  });
  it("duas criações diferentes recebem opções diferentes no mesmo evento", () => {
    const carteira = conteudo.eventos.find((e) => e.id === "carteira-do-vizinho")!;
    const malandro = comEstilo("negligente");
    const correto = comEstilo("carinhoso");
    malandro.ocultos.indole = 70;
    correto.ocultos.indole = 20;
    const rotulos = (v: Vida) => escolhasDisponiveis(v, carteira).map((c) => c.rotulo);
    expect(rotulos(malandro)).toContain("Pegar a carteira");
    expect(rotulos(correto)).not.toContain("Pegar a carteira");
    expect(rotulos(correto)).toContain("Contar para a mãe");
    expect(rotulos(malandro)).not.toContain("Contar para a mãe");
  });
  it("as pistas da criação aparecem sem números", () => {
    const v = comEstilo("negligente", 8);
    const pistas = pistasDaCriacao(v);
    expect(pistas.length).toBeGreaterThan(0);
    expect(pistas.join(" ")).not.toMatch(/\d/);
  });
  it("a família ajuda ao virar adulto conforme a condição", () => {
    for (const condicao of ["apertada", "remediada", "folgada"] as const) {
      const v = vida(9, "m");
      v.criacao.condicao = condicao;
      v.idade = 17;
      v.anos = 18;
      v.pessoas = [];
      v.dinheiro = 0;
      const depois = proximoAno(v, conteudo);
      expect(depois.dinheiro - AJUDA_DA_FAMILIA[condicao]).toBeLessThanOrEqual(0);
      expect(depois.dinheiro).toBeGreaterThanOrEqual(AJUDA_DA_FAMILIA[condicao] - 1500);
    }
  });
});
