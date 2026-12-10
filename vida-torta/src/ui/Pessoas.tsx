import { conteudo } from "@/content";
import type { Pessoa } from "@/engine";
import estilos from "./Jogo.module.css";
import { rotuloDoPapel } from "./rotulos";

export default function Pessoas({ pessoas }: { pessoas: Pessoa[] }) {
  if (pessoas.length === 0) return <p className={estilos.subtitulo}>Você está sozinho no mundo. Por enquanto.</p>;
  return (
    <ul className={estilos.pessoas}>
      {pessoas.map((p) => (
        <li key={p.id} className={estilos.pessoa}>
          <div>
            <strong>{p.nome}</strong>
            <span className={estilos.subtitulo}>
              {" "}
              · {rotuloDoPapel(p.papel, p.genero)} · {p.idade} anos{p.falecida ? " · em memória" : ""}
            </span>
            <p className={estilos.tracos}>{conteudo.temperamentos.find((t) => t.id === p.traco)?.nome ?? p.traco}</p>
          </div>
          {!p.falecida && (
            <div className={estilos.barra} role="img" aria-label={`Relação ${p.relacao} de 100`}>
              <div className={estilos.barraCheia} style={{ width: `${p.relacao}%` }} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
