import { create } from "zustand";
import { conteudo } from "@/content";
import { continuar, criarVida, escolher, proximoAno, type Vida } from "@/engine";
import { carregarVida, limparSave, salvarVida } from "./save";

type Estado = {
  vida: Vida | null;
  carregado: boolean;
  carregar: () => void;
  nascer: (nome: string, pais: string) => void;
  envelhecer: () => void;
  escolher: (indice: number) => void;
  continuar: () => void;
  novaVida: () => void;
};

/** Um save só vale se os eventos que ele cita ainda existem no conteúdo atual. */
function saveCompativel(v: Vida): boolean {
  const ids = new Set(conteudo.eventos.map((e) => e.id));
  return [...v.fila, ...(v.atual ? [v.atual] : [])].every((id) => ids.has(id));
}

export const useJogo = create<Estado>((set, get) => {
  const atualizar = (vida: Vida) => {
    salvarVida(vida);
    set({ vida });
  };
  return {
    vida: null,
    carregado: false,
    carregar: () => {
      const salva = carregarVida();
      set({ vida: salva && saveCompativel(salva) ? salva : null, carregado: true });
    },
    nascer: (nome, pais) => {
      const seed = Math.floor(Math.random() * 2 ** 32);
      atualizar(criarVida({ nome, pais, seed }, conteudo));
    },
    envelhecer: () => {
      const { vida } = get();
      if (vida) atualizar(proximoAno(vida, conteudo));
    },
    escolher: (indice) => {
      const { vida } = get();
      if (vida) atualizar(escolher(vida, indice, conteudo));
    },
    continuar: () => {
      const { vida } = get();
      if (vida) atualizar(continuar(vida, conteudo));
    },
    novaVida: () => {
      limparSave();
      set({ vida: null });
    },
  };
});
