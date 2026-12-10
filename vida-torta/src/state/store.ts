import { create } from "zustand";
import { conteudo } from "@/content";
import { conquistasDaVida, continuar, criarVida, encerrarAcoes, escolher, fazerAcao, proximoAno, type Genero, type Vida } from "@/engine";
import { carregarConquistas, carregarVida, limparSave, salvarConquistas, salvarVida } from "./save";

type Estado = {
  vida: Vida | null;
  carregado: boolean;
  conquistas: string[];
  /** Conquistas desbloqueadas ao fim da vida atual (para destacar na tela final). */
  novasConquistas: string[];
  /** Registra as conquistas da vida terminada; devolve só as novas. */
  registrarConquistas: (vida: Vida) => string[];
  carregar: () => void;
  nascer: (nome: string, pais: string, genero: Genero) => void;
  envelhecer: () => void;
  escolher: (indice: number) => void;
  agir: (acaoId: string) => void;
  encerrarAno: () => void;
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
    conquistas: [],
    novasConquistas: [],
    registrarConquistas: (vida) => {
      const ja = new Set(get().conquistas);
      const novas = conquistasDaVida(vida, conteudo).map((q) => q.id).filter((id) => !ja.has(id));
      if (novas.length > 0) {
        const todas = [...get().conquistas, ...novas];
        salvarConquistas(todas);
        set({ conquistas: todas, novasConquistas: novas });
      }
      return novas;
    },
    carregar: () => {
      const salva = carregarVida();
      set({ vida: salva && saveCompativel(salva) ? salva : null, carregado: true, conquistas: carregarConquistas() });
    },
    nascer: (nome, pais, genero) => {
      const seed = Math.floor(Math.random() * 2 ** 32);
      atualizar(criarVida({ nome, pais, seed, genero }, conteudo));
    },
    envelhecer: () => {
      const { vida } = get();
      if (vida) atualizar(proximoAno(vida, conteudo));
    },
    escolher: (indice) => {
      const { vida } = get();
      if (vida) atualizar(escolher(vida, indice, conteudo));
    },
    agir: (acaoId) => {
      const { vida } = get();
      if (vida) atualizar(fazerAcao(vida, acaoId, conteudo));
    },
    encerrarAno: () => {
      const { vida } = get();
      if (vida) atualizar(encerrarAcoes(vida, conteudo));
    },
    continuar: () => {
      const { vida } = get();
      if (vida) atualizar(continuar(vida, conteudo));
    },
    novaVida: () => {
      limparSave();
      set({ vida: null, novasConquistas: [] });
    },
  };
});
