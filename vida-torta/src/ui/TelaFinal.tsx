"use client";

import { useEffect } from "react";
import { conteudo } from "@/content";
import { conquistasDaVida, resumoFinal, type Vida } from "@/engine";
import { useJogo } from "@/state/store";
import estilos from "./Jogo.module.css";
import LinhaDoTempo from "./LinhaDoTempo";
import { ROTULO_ESTILO, ROTULO_FAMILIA, formatarDinheiro } from "./rotulos";

export default function TelaFinal({ vida }: { vida: Vida }) {
  const novaVida = useJogo((s) => s.novaVida);
  const resumo = resumoFinal(vida, conteudo);
  const registrar = useJogo((s) => s.registrarConquistas);
  const total = useJogo((s) => s.conquistas.length);
  const novas = useJogo((s) => s.novasConquistas);
  const dela = conquistasDaVida(vida, conteudo);

  useEffect(() => {
    registrar(vida);
  }, [registrar, vida]);

  return (
    <div className={estilos.tela}>
      <h1 className={estilos.titulo}>Fim de {resumo.nome}</h1>
      <p className={estilos.frase}>{resumo.frase}</p>

      <section className={estilos.painel} aria-label="Resumo da vida">
        <dl className={estilos.dados}>
          <dt>Viveu</dt>
          <dd>
            {resumo.idade} {resumo.idade === 1 ? "ano" : "anos"} ({resumo.anoNascimento}–{resumo.anoMorte})
          </dd>
          <dt>País</dt>
          <dd>{resumo.pais}</dd>
          <dt>Causa</dt>
          <dd>{resumo.causa}</dd>
          <dt>Patrimônio</dt>
          <dd>{formatarDinheiro(resumo.patrimonio)}</dd>
          <dt>Criação</dt>
          <dd>
            {ROTULO_ESTILO[vida.criacao.estilo]}, em família {ROTULO_FAMILIA[vida.criacao.condicao]}
          </dd>
          <dt>Afeto</dt>
          <dd>{Math.round(vida.ocultos.afeto)}</dd>
          <dt>Disciplina</dt>
          <dd>{Math.round(vida.ocultos.disciplina)}</dd>
          <dt>Índole</dt>
          <dd>{Math.round(vida.ocultos.indole)} (0 correto, 100 malandro)</dd>
        </dl>
      </section>

      {resumo.momentos.length > 0 && (
        <section aria-label="Momentos marcantes">
          <h2 className={estilos.subtitulo}>Momentos marcantes</h2>
          <LinhaDoTempo historico={resumo.momentos} />
        </section>
      )}

      <section aria-label="Conquistas">
        <h2 className={estilos.subtitulo}>
          Conquistas ({total} de {conteudo.conquistas.length})
        </h2>
        {dela.length === 0 ? (
          <p className={estilos.tracos}>Nenhuma conquista desta vez. A vida foi discreta.</p>
        ) : (
          <ul className={estilos.conquistas}>
            {dela.map((q) => (
              <li key={q.id} className={estilos.conquista}>
                <strong>{q.nome}</strong>
                {novas.includes(q.id) && <span className={estilos.novo}>novo</span>}
                <span>{q.descricao}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button className={`${estilos.botao} ${estilos.primario}`} onClick={novaVida}>
        Nascer de novo
      </button>
    </div>
  );
}
