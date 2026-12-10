import { z } from "zod";
import { EventosSchema, FinalSchema, TracoSchema, type Conteudo } from "@/engine";
import eventosJson from "./eventos.json";
import finaisJson from "./finais.json";
import nomesJson from "./nomes.json";
import paisesJson from "./paises.json";
import tracosJson from "./tracos.json";

const PaisSchema = z.strictObject({ id: z.string().min(1), nome: z.string().min(1) });

// Validado ao carregar: conteúdo inválido falha aqui (e nos testes), nunca no meio de uma vida.
export const conteudo: Conteudo = {
  eventos: EventosSchema.parse(eventosJson),
  tracos: z.array(TracoSchema).parse(tracosJson),
  finais: z.array(FinalSchema).parse(finaisJson),
};

export const paises = z.array(PaisSchema).parse(paisesJson);
export const nomes = z.array(z.string().min(1)).parse(nomesJson);
