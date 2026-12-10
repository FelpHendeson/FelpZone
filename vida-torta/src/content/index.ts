import { z } from "zod";
import { AcaoSchema, CarreiraSchema, ConquistaSchema, EventosSchema, FinalSchema, TemperamentoSchema, TracoSchema, type Conteudo } from "@/engine";
import acoesJson from "./acoes.json";
import carreirasJson from "./carreiras.json";
import conquistasJson from "./conquistas.json";
import eventosJson from "./eventos.json";
import finaisJson from "./finais.json";
import nomesJson from "./nomes.json";
import paisesJson from "./paises.json";
import temperamentosJson from "./temperamentos.json";
import tracosJson from "./tracos.json";

const PaisSchema = z.strictObject({ id: z.string().min(1), nome: z.string().min(1) });

// Validado ao carregar: conteúdo inválido falha aqui (e nos testes), nunca no meio de uma vida.
export const conteudo: Conteudo = {
  eventos: EventosSchema.parse(eventosJson),
  acoes: z.array(AcaoSchema).parse(acoesJson),
  tracos: z.array(TracoSchema).parse(tracosJson),
  finais: z.array(FinalSchema).parse(finaisJson),
  conquistas: z.array(ConquistaSchema).parse(conquistasJson),
  carreiras: z.array(CarreiraSchema).parse(carreirasJson),
  nomes: z.strictObject({ m: z.array(z.string().min(1)).min(10), f: z.array(z.string().min(1)).min(10) }).parse(nomesJson),
  temperamentos: z.array(TemperamentoSchema).parse(temperamentosJson),
};

export const paises = z.array(PaisSchema).parse(paisesJson);
export const nomes = [...conteudo.nomes.m, ...conteudo.nomes.f];
