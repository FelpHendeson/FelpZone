"use client";

import { useState } from "react";
import { nomes, paises } from "@/content";
import { useJogo } from "@/state/store";
import estilos from "./Jogo.module.css";

export default function CriarPersonagem() {
  const nascer = useJogo((s) => s.nascer);
  const [nome, setNome] = useState("");
  const [pais, setPais] = useState(paises[0].nome);

  const sortearNome = () => setNome(nomes[Math.floor(Math.random() * nomes.length)]);
  const sortearPais = () => setPais(paises[Math.floor(Math.random() * paises.length)].nome);

  return (
    <form
      className={estilos.tela}
      onSubmit={(e) => {
        e.preventDefault();
        nascer(nome, pais);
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
