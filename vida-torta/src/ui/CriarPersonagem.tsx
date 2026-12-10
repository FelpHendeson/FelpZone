"use client";

import { useState } from "react";
import { conteudo, paises } from "@/content";
import type { Genero } from "@/engine";
import { useJogo } from "@/state/store";
import estilos from "./Jogo.module.css";

export default function CriarPersonagem() {
  const nascer = useJogo((s) => s.nascer);
  const [nome, setNome] = useState("");
  const [pais, setPais] = useState(paises[0].nome);
  const [genero, setGenero] = useState<Genero>("m");

  const sortearNome = () => {
    const lista = conteudo.nomes[genero];
    setNome(lista[Math.floor(Math.random() * lista.length)]);
  };
  const sortearPais = () => setPais(paises[Math.floor(Math.random() * paises.length)].nome);

  return (
    <form
      className={estilos.tela}
      onSubmit={(e) => {
        e.preventDefault();
        nascer(nome, pais, genero);
      }}
    >
      <h1 className={estilos.titulo}>Vida Torta</h1>
      <p className={estilos.subtitulo}>
        Uma vida inteira, um ano por vez. Os atributos e os traços são sorteados na hora de nascer.
      </p>

      <div className={estilos.campo}>
        <label htmlFor="nome">Nome</label>
        <div className={estilos.linha}>
          <input
            id="nome"
            className={estilos.entrada}
            value={nome}
            maxLength={30}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Como vão te chamar?"
            autoComplete="off"
          />
          <button type="button" className={estilos.botao} onClick={sortearNome}>
            Sortear
          </button>
        </div>
      </div>

      <div className={estilos.campo} role="radiogroup" aria-label="Gênero">
        <span>Gênero</span>
        <div className={estilos.linha}>
          {(["m", "f"] as const).map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={genero === g}
              className={`${estilos.botao} ${genero === g ? estilos.abaAtiva : ""}`}
              onClick={() => setGenero(g)}
            >
              {g === "m" ? "Masculino" : "Feminino"}
            </button>
          ))}
        </div>
      </div>

      <div className={estilos.campo}>
        <label htmlFor="pais">País de nascimento</label>
        <div className={estilos.linha}>
          <select id="pais" className={estilos.seletor} value={pais} onChange={(e) => setPais(e.target.value)}>
            {paises.map((p) => (
              <option key={p.id} value={p.nome}>
                {p.nome}
              </option>
            ))}
          </select>
          <button type="button" className={estilos.botao} onClick={sortearPais}>
            Sortear
          </button>
        </div>
      </div>

      <button type="submit" className={`${estilos.botao} ${estilos.primario}`} disabled={nome.trim() === ""}>
        Nascer
      </button>
    </form>
  );
}
