import { conteudo } from "@/content";
import {
  continuar,
  encerrarAcoes,
  fazerAcao,
  situacaoDasAcoes,
  criarVida,
  escolher,
  escolhasDisponiveis,
  fase,
  proximoAno,
  type Conteudo,
  type Vida,
} from "@/engine";

export type Politica = "primeira" | "ultima" | "alternada";

export function jogarAteMorrer(
  seed: number,
  politica: Politica = "primeira",
  c: Conteudo = conteudo,
  aCadaPasso?: (v: Vida) => void,
): Vida {
  let v = criarVida({ nome: "Teste", pais: "Banânia", seed }, c);
  let passo = 0;
  while (fase(v) !== "fim") {
    if (++passo > 5000) throw new Error(`Vida da seed ${seed} não terminou`);
    const f = fase(v);
    if (f === "novoAno") v = proximoAno(v, c);
    else if (f === "agir") {
      // "alternada" não age (só encerra); as outras gastam os pontos pelo início ou pelo fim da lista.
      const livres = situacaoDasAcoes(v, c.acoes).filter((x) => x.estado === "livre");
      if (politica === "alternada" || livres.length === 0) v = encerrarAcoes(v, c);
      else v = fazerAcao(v, (politica === "primeira" ? livres[0] : livres[livres.length - 1]).acao.id, c);
    }
    else if (f === "evento") {
      const evento = c.eventos.find((e) => e.id === v.atual)!;
      const n = escolhasDisponiveis(v, evento).length;
      const indice = politica === "primeira" ? 0 : politica === "ultima" ? n - 1 : passo % n;
      v = escolher(v, indice, c);
    } else v = continuar(v, c);
    aCadaPasso?.(v);
  }
  return v;
}
