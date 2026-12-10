import { z } from "zod";

export const ATRIBUTOS = ["saude", "felicidade", "inteligencia", "aparencia", "carisma"] as const;
export const ESTAGIOS = ["bebe", "crianca", "adolescente", "adulto", "idoso"] as const;

export const AtributoSchema = z.enum(ATRIBUTOS);
export const EstagioSchema = z.enum(ESTAGIOS);
export type Atributo = z.infer<typeof AtributoSchema>;
export type Estagio = z.infer<typeof EstagioSchema>;

const limites = { min: z.number().optional(), max: z.number().optional() };

export const CondicaoSchema = z.discriminatedUnion("tipo", [
  z.strictObject({ tipo: z.literal("atributo"), atributo: AtributoSchema, ...limites }),
  z.strictObject({ tipo: z.literal("dinheiro"), ...limites }),
  z.strictObject({ tipo: z.literal("flag"), flag: z.string().min(1), valor: z.boolean() }),
  z.strictObject({ tipo: z.literal("carreira"), id: z.string().min(1).optional() }),
  z.strictObject({ tipo: z.literal("estagio"), estagio: EstagioSchema }),
]);
export type Condicao = z.infer<typeof CondicaoSchema>;

export const EfeitoSchema = z.discriminatedUnion("tipo", [
  z.strictObject({ tipo: z.literal("atributo"), atributo: AtributoSchema, delta: z.number() }),
  z.strictObject({ tipo: z.literal("dinheiro"), delta: z.number() }),
  z.strictObject({ tipo: z.literal("flag"), flag: z.string().min(1), valor: z.boolean() }),
  z.strictObject({ tipo: z.literal("relacao"), quem: z.string().min(1), delta: z.number() }),
  z.strictObject({ tipo: z.literal("morte"), causa: z.string().min(1).max(120) }),
]);
export type Efeito = z.infer<typeof EfeitoSchema>;

export const ResultadoSchema = z.strictObject({
  chance: z.number().min(0).max(1),
  texto: z.string().min(1).max(280),
  efeitos: z.array(EfeitoSchema),
});
export type Resultado = z.infer<typeof ResultadoSchema>;

export const EscolhaSchema = z.strictObject({
  rotulo: z.string().min(1).max(60),
  requisitos: z.array(CondicaoSchema).optional(),
  resultados: z.array(ResultadoSchema).min(1),
});
export type Escolha = z.infer<typeof EscolhaSchema>;

export const EventoSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  titulo: z.string().min(1).max(60),
  texto: z.string().min(1).max(280),
  idadeMin: z.number().int().min(0).optional(),
  idadeMax: z.number().int().min(0).optional(),
  requisitos: z.array(CondicaoSchema).optional(),
  peso: z.number().positive(),
  unico: z.boolean().optional(),
  tags: z.array(z.string().min(1)).min(1),
  imagem: z.string().optional(),
  escolhas: z.array(EscolhaSchema).min(1),
});
export type Evento = z.infer<typeof EventoSchema>;
export const EventosSchema = z.array(EventoSchema);

export const TracoSchema = z.strictObject({
  id: z.string().min(1),
  nome: z.string().min(1),
  descricao: z.string().min(1),
  tipo: z.enum(["positivo", "negativo"]),
  atributo: AtributoSchema,
  delta: z.number(),
});
export type Traco = z.infer<typeof TracoSchema>;

export const FinalSchema = z.strictObject({
  id: z.string().min(1),
  texto: z.string().min(1).max(200),
  minIdade: z.number().optional(),
  maxIdade: z.number().optional(),
  minDinheiro: z.number().optional(),
  maxDinheiro: z.number().optional(),
});
export type Final = z.infer<typeof FinalSchema>;

export type Conteudo = { eventos: Evento[]; tracos: Traco[]; finais: Final[] };

const AtributosSchema = z.strictObject({
  saude: z.number(),
  felicidade: z.number(),
  inteligencia: z.number(),
  aparencia: z.number(),
  carisma: z.number(),
});

export const HistoricoSchema = z.strictObject({
  idade: z.number().int(),
  eventoId: z.string(),
  titulo: z.string(),
  escolha: z.string(),
  texto: z.string(),
  impacto: z.number(),
});
export type EntradaHistorico = z.infer<typeof HistoricoSchema>;

export const VidaSchema = z.strictObject({
  versao: z.literal(1),
  seed: z.number().int(),
  rng: z.number().int(),
  nome: z.string().min(1),
  pais: z.string().min(1),
  anoNascimento: z.number().int(),
  idade: z.number().int().min(0),
  anos: z.number().int().min(0),
  atributos: AtributosSchema,
  dinheiro: z.number(),
  flags: z.record(z.string(), z.boolean()),
  relacoes: z.record(z.string(), z.number()),
  carreira: z.string().nullable(),
  tracos: z.strictObject({ positivo: z.string(), negativo: z.string() }),
  vistos: z.array(z.string()),
  fila: z.array(z.string()),
  atual: z.string().nullable(),
  resultado: z
    .strictObject({ eventoId: z.string(), texto: z.string(), efeitos: z.array(EfeitoSchema) })
    .nullable(),
  historico: z.array(HistoricoSchema),
  morte: z.strictObject({ idade: z.number().int(), causa: z.string() }).nullable(),
});
export type Vida = z.infer<typeof VidaSchema>;
