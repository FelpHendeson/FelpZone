"use client";

import { useEffect } from "react";
import { fase } from "@/engine";
import { useJogo } from "@/state/store";
import CriarPersonagem from "./CriarPersonagem";
import estilos from "./Jogo.module.css";
import TelaFinal from "./TelaFinal";
import TelaVida from "./TelaVida";

export default function Jogo() {
  const carregado = useJogo((s) => s.carregado);
  const vida = useJogo((s) => s.vida);
  const carregar = useJogo((s) => s.carregar);

  useEffect(() => {
    carregar();
  }, [carregar]);

  if (!carregado) return <p className={estilos.carregando}>Carregando…</p>;
  if (!vida) return <CriarPersonagem />;
  if (fase(vida) === "fim") return <TelaFinal vida={vida} />;
  return <TelaVida vida={vida} />;
}
