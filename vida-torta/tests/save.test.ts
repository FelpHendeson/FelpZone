import { describe, expect, it } from "vitest";
import { conteudo } from "@/content";
import { criarVida, proximoAno } from "@/engine";
import { CHAVE_SAVE, carregarVida, limparSave, salvarVida, type Armazenamento } from "@/state/save";

function falso(): Armazenamento & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  return {
    dados,
    getItem: (k) => dados.get(k) ?? null,
    setItem: (k, v) => void dados.set(k, v),
    removeItem: (k) => void dados.delete(k),
  };
}

describe("save e load", () => {
  it("salva e recarrega a vida idêntica, inclusive no meio de um evento", () => {
    const st = falso();
    const v = proximoAno(criarVida({ nome: "Teste", pais: "Banânia", seed: 77 }, conteudo), conteudo);
    salvarVida(v, st);
    expect(carregarVida(st)).toEqual(v);
  });

  it("devolve null sem save, com JSON quebrado ou com formato inválido", () => {
    const st = falso();
    expect(carregarVida(st)).toBeNull();
    st.setItem(CHAVE_SAVE, "{não é json");
    expect(carregarVida(st)).toBeNull();
    st.setItem(CHAVE_SAVE, JSON.stringify({ versao: 1, vida: { nome: "x" } }));
    expect(carregarVida(st)).toBeNull();
  });

  it("limpa o save", () => {
    const st = falso();
    salvarVida(criarVida({ nome: "T", pais: "Banânia", seed: 1 }, conteudo), st);
    limparSave(st);
    expect(carregarVida(st)).toBeNull();
  });

  it("sem storage disponível, não quebra", () => {
    const v = criarVida({ nome: "T", pais: "Banânia", seed: 1 }, conteudo);
    expect(() => salvarVida(v, null)).not.toThrow();
    expect(carregarVida(null)).toBeNull();
  });
});
