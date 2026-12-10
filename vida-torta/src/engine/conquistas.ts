import { condicaoOk } from "./regras";
import type { Conquista, Conteudo, Vida } from "./tipos";

/** Conquistas que esta vida (já terminada) merece. Vida em andamento não conquista nada. */
export function conquistasDaVida(v: Vida, c: Conteudo): Conquista[] {
  if (!v.morte) return [];
  const idade = v.morte.idade;
  return c.conquistas.filter(
    (q) =>
      (q.minIdade === undefined || idade >= q.minIdade) &&
      (q.maxIdade === undefined || idade <= q.maxIdade) &&
      q.condicoes.every((cond) => condicaoOk(v, cond)),
  );
}
