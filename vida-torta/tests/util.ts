import { conteudo } from "@/content";
import {
  continuar,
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
