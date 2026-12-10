"use client";

import { useState } from "react";
import { conteudo } from "@/content";
import { ATRIBUTOS, condicaoOk, dicasDoTeste, estagioDaIdade, fase, habilidadesEmDestaque, interpolar, situacaoDasAcoes, type Vida } from "@/engine";
import { useJogo } from "@/state/store";
import estilos from "./Jogo.module.css";
import { cabecalhoDoEvento, iconeDe, iconeDinheiro, retratoDe } from "./imagens";
import LinhaDoTempo from "./LinhaDoTempo";
import Pessoas from "./Pessoas";
import { ROTULO_ATRIBUTO, ROTULO_HABILIDADE, descreverCondicao, ROTULO_ESTAGIO, formatarDinheiro, mudancasVisiveis, pistasDaCriacao, situacaoProfissional } from "./rotulos";

const ABAS = [
  { id: "vida", rotulo: "Vida" },
  { id: "pessoas", rotulo: "Pessoas" },
  { id: "linha", rotulo: "Linha do tempo" },
] as const;
type IdAba = (typeof ABAS)[number]["id"];

export default function TelaVida({ vida }: { vida: Vida }) {
  const envelhecer = useJogo((s) => s.envelhecer);
  const escolher = useJogo((s) => s.escolher);
  const continuar = useJogo((s) => s.continuar);
  const agir = useJogo((s) => s.agir);
  const encerrarAno = useJogo((s) => s.encerrarAno);
  const [aba, setAba] = useState<IdAba>("vida");
  const teclaDasAbas = (e: React.KeyboardEvent) => {
    const i = ABAS.findIndex((a) => a.id === aba);
    const passo = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!passo) return;
    e.preventDefault();
    const proxima = ABAS[(i + passo + ABAS.length) % ABAS.length].id;
    setAba(proxima);
    document.getElementById(`aba-${proxima}`)?.focus();
  };

  const etapa = fase(vida);
  const evento = vida.atual ? conteudo.eventos.find((e) => e.id === vida.atual) : undefined;
  const traco = (id: string) => conteudo.tracos.find((t) => t.id === id)?.nome ?? id;

  return (
    <div className={estilos.tela}>
      <header className={estilos.cabecalho}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={estilos.retrato} decoding="async" src={retratoDe(vida)} alt="" width={64} height={64} />
        <div className={estilos.cabecalhoTexto}>
          <h1 className={estilos.titulo}>{vida.nome}</h1>
          <p className={estilos.subtitulo}>
            {ROTULO_ESTAGIO[estagioDaIdade(vida.idade)]} · {vida.pais} · nasceu em {vida.anoNascimento}
          </p>
        </div>
        <span className={estilos.idade} aria-label={`${vida.idade} anos`}>
          {vida.idade}
        </span>
      </header>

      <section className={estilos.painel} aria-label="Atributos">
        <ul className={estilos.atributos}>
          {ATRIBUTOS.map((a) => (
            <li key={a} className={estilos.atributo}>
              <span className={estilos.rotuloAtributo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={iconeDe(a)} alt="" width={20} height={20} />
                {ROTULO_ATRIBUTO[a]}
              </span>
              <div className={estilos.barra} role="progressbar" aria-label={ROTULO_ATRIBUTO[a]} aria-valuemin={0} aria-valuemax={100} aria-valuenow={vida.atributos[a]}>
                <div className={estilos.barraCheia} style={{ width: `${vida.atributos[a]}%` }} />
              </div>
              <span className={estilos.valor}>{vida.atributos[a]}</span>
            </li>
          ))}
        </ul>
        <div className={estilos.dinheiro}>
          <span className={estilos.rotuloAtributo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={iconeDinheiro} alt="" width={20} height={20} />
            Dinheiro
          </span>
          <strong>{formatarDinheiro(vida.dinheiro)}</strong>
        </div>
        <p className={estilos.tracos}>{situacaoProfissional(vida)}</p>
        <p className={estilos.tracos}>
          Traços: {traco(vida.tracos.positivo)} e {traco(vida.tracos.negativo)}
        </p>
        {pistasDaCriacao(vida).map((t) => (
          <p key={t} className={estilos.tracos}>{t}</p>
        ))}
        {habilidadesEmDestaque(vida).length > 0 && (
          <ul className={estilos.habilidades} aria-label="Habilidades">
            {habilidadesEmDestaque(vida).map(({ habilidade, nivel }) => (
              <li key={habilidade} className={estilos.habilidade}>
                <span>{ROTULO_HABILIDADE[habilidade]}</span>
                <div className={estilos.barra} role="progressbar" aria-label={ROTULO_HABILIDADE[habilidade]} aria-valuemin={0} aria-valuemax={100} aria-valuenow={nivel}>
                  <div className={estilos.barraCheia} style={{ width: `${nivel}%` }} />
                </div>
                <span className={estilos.valor}>{nivel}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className={estilos.abas} role="tablist" aria-label="Seções" onKeyDown={teclaDasAbas}>
        {ABAS.map((a) => (
          <button
            key={a.id}
            id={`aba-${a.id}`}
            role="tab"
            aria-selected={aba === a.id}
            aria-controls="painel-aba"
            tabIndex={aba === a.id ? 0 : -1}
            className={`${estilos.botao} ${estilos.aba} ${aba === a.id ? estilos.abaAtiva : ""}`}
            onClick={() => setAba(a.id)}
          >
            {a.rotulo}
          </button>
        ))}
      </div>

      <div id="painel-aba" role="tabpanel" aria-labelledby={`aba-${aba}`}>
      {aba === "linha" ? (
        <LinhaDoTempo historico={vida.historico} />
      ) : aba === "pessoas" ? (
        <Pessoas pessoas={vida.pessoas} />
      ) : (
        <section className={estilos.painel} aria-live="polite">
          {etapa === "novoAno" && vida.anos === 0 && (
            <p>
              {vida.genero === "f" ? "Você nasceu, filha" : "Você nasceu, filho"} de{" "}
              {vida.pessoas.filter((p) => p.papel === "mae" || p.papel === "pai").map((p) => p.nome).join(" e ")}.
            </p>
          )}
          {etapa === "novoAno" && (
            <button className={`${estilos.botao} ${estilos.primario}`} onClick={envelhecer}>
              {vida.anos === 0 ? "Começar a vida" : "Envelhecer um ano"}
            </button>
          )}

          {etapa === "agir" && (
            <div className={estilos.evento}>
              <h2>Como você vai usar o tempo este ano?</h2>
              <p className={estilos.pontos} aria-live="polite">
                Tempo disponível: {vida.agir.pontos} {vida.agir.pontos === 1 ? "ponto" : "pontos"}
              </p>
              {vida.agir.notas.map((n) => (
                <p key={n} className={estilos.nota}>{n}</p>
              ))}
              <div className={estilos.escolhas}>
                {situacaoDasAcoes(vida, conteudo.acoes).map(({ acao, estado }) => {
                  const faltam = (acao.requisitos ?? []).filter((r) => !condicaoOk(vida, r));
                  const feita = estado === "feita";
                  return (
                    <button
                      key={acao.id}
                      className={`${estilos.botao} ${feita ? estilos.feita : ""}`}
                      disabled={estado !== "livre"}
                      aria-disabled={estado !== "livre"}
                      onClick={() => agir(acao.id)}
                    >
                      <span className={estilos.acaoTopo}>
                        {acao.rotulo}
                        <small className={estilos.custo}>{feita ? "feito" : `${acao.custo} ${acao.custo === 1 ? "ponto" : "pontos"}`}</small>
                      </span>
                      <small className={estilos.requisito}>{acao.descricao}</small>
                      {estado === "bloqueada" && faltam.length > 0 && (
                        <small className={estilos.requisito}>Requer: {faltam.map(descreverCondicao).join(" e ")}</small>
                      )}
                      {estado === "sem-pontos" && <small className={estilos.requisito}>Sem tempo suficiente este ano</small>}
                    </button>
                  );
                })}
              </div>
              <button className={`${estilos.botao} ${estilos.primario}`} onClick={encerrarAno}>
                {vida.agir.pontos > 0 ? "Passar o ano" : "Viver o ano"}
              </button>
            </div>
          )}

          {etapa === "evento" && evento && (
            <div className={estilos.evento}>
              {cabecalhoDoEvento(evento.tags) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className={estilos.cena} loading="lazy" decoding="async" src={cabecalhoDoEvento(evento.tags)!} alt="" width={1280} height={720} />
              )}
              <h2>{interpolar(vida, evento.titulo)}</h2>
              <p>{interpolar(vida, evento.texto)}</p>
              <div className={estilos.escolhas}>
                {(() => {
                  let proximaLivre = 0;
                  return evento.escolhas.map((c) => {
                    const faltam = (c.requisitos ?? []).filter((r) => !condicaoOk(vida, r));
                    if (faltam.length === 0) {
                      const indice = proximaLivre++;
                      return (
                        <button key={c.rotulo} className={estilos.botao} onClick={() => escolher(indice)}>
                          {interpolar(vida, c.rotulo)}
                          {dicasDoTeste(vida, c).length > 0 && <small className={estilos.requisito}>{dicasDoTeste(vida, c).join(" · ")}</small>}
                        </button>
                      );
                    }
                    return (
                      <button key={c.rotulo} className={estilos.botao} disabled aria-disabled="true">
                        {interpolar(vida, c.rotulo)}
                        <small className={estilos.requisito}>Requer: {faltam.map(descreverCondicao).join(" e ")}</small>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {etapa === "resultado" && vida.resultado && (
            <div>
              <p className={estilos.resultado}>{vida.resultado.texto}</p>
              <ul className={estilos.mudancas}>
                {mudancasVisiveis(vida.resultado.efeitos).map((m, i) => (
                  <li key={`${m.rotulo}-${i}`} className={`${estilos.chip} ${m.delta >= 0 ? estilos.sobe : estilos.desce}`}>
                    {m.rotulo} {m.delta >= 0 ? "+" : "−"}
                    {m.dinheiro ? formatarDinheiro(Math.abs(m.delta)).replace("−", "") : Math.abs(m.delta)}
                  </li>
                ))}
              </ul>
              <button className={`${estilos.botao} ${estilos.primario}`} onClick={continuar}>
                Continuar
              </button>
            </div>
          )}
        </section>
      )}
      </div>
    </div>
  );
}
