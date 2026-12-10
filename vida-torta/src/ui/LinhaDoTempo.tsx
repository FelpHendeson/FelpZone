import type { EntradaHistorico } from "@/engine";
import estilos from "./Jogo.module.css";

export default function LinhaDoTempo({ historico }: { historico: EntradaHistorico[] }) {
  if (historico.length === 0) {
    return <p className={estilos.subtitulo}>Nada aconteceu ainda. A vida está só começando.</p>;
  }
  return (
    <ol className={estilos.linhaTempo}>
      {[...historico].reverse().map((h, i) => (
        <li key={`${h.eventoId}-${historico.length - i}`} className={estilos.marco}>
          <span className={estilos.marcoIdade}>
            {h.idade} {h.idade === 1 ? "ano" : "anos"} — {h.titulo}
          </span>
          <p className={estilos.marcoEscolha}>Você: {h.escolha}</p>
          <p>{h.texto}</p>
        </li>
      ))}
    </ol>
  );
}
