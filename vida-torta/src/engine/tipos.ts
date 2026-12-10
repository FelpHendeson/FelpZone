import { z } from "zod";

export const ATRIBUTOS = ["saude", "felicidade", "inteligencia", "aparencia", "carisma"] as const;
export const ESTAGIOS = ["bebe", "crianca", "adolescente", "adulto", "idoso"] as const;

export const HABILIDADES = ["estudos", "teatro", "musica", "esportes", "informatica", "cozinha", "rua", "artes", "lideranca", "idiomas"] as const;
export const HabilidadeSchema = z.enum(HABILIDADES);
export type Habilidade = z.infer<typeof HabilidadeSchema>;

export const ESTILOS = ["carinhoso", "rigido", "negligente", "superprotetor", "instavel"] as const;
export const CONDICOES_FAMILIA = ["apertada", "remediada", "folgada"] as const;
export const OCULTOS = ["afeto", "disciplina", "indole"] as const;
export const EstiloSchema = z.enum(ESTILOS);
export const CondicaoFamiliaSchema = z.enum(CONDICOES_FAMILIA);
export const OcultoSchema = z.enum(OCULTOS);
export type Estilo = z.infer<typeof EstiloSchema>;
export type CondicaoFamilia = z.infer<typeof CondicaoFamiliaSchema>;
export type Oculto = z.infer<typeof OcultoSchema>;

export const FORMACOES = ["nenhuma", "fundamental", "medio", "superior"] as const;
export const ETAPAS_ESCOLA = ["nenhuma", "fundamental", "medio", "superior"] as const;
export const PAPEIS = ["mae", "pai", "irmao", "amigo", "parceiro", "filho", "colega"] as const;
export const GENEROS = ["m", "f"] as const;
export const GeneroSchema = z.enum(GENEROS);
export type Genero = z.infer<typeof GeneroSchema>;
export const FormacaoSchema = z.enum(FORMACOES);
export const EtapaEscolaSchema = z.enum(ETAPAS_ESCOLA);
export const PapelSchema = z.enum(PAPEIS);
export type Formacao = z.infer<typeof FormacaoSchema>;
export type EtapaEscola = z.infer<typeof EtapaEscolaSchema>;
export type Papel = z.infer<typeof PapelSchema>;

export const AtributoSchema = z.enum(ATRIBUTOS);
export const EstagioSchema = z.enum(ESTAGIOS);
export type Atributo = z.infer<typeof AtributoSchema>;
export type Estagio = z.infer<typeof EstagioSchema>;

const limites = { min: z.number().optional(), max: z.number().optional() };

export const CondicaoSchema = z.discriminatedUnion("tipo", [
  z.strictObject({ tipo: z.literal("atributo"), atributo: AtributoSchema, ...limites }),
  z.strictObject({ tipo: z.literal("dinheiro"), ...limites }),
  z.strictObject({ tipo: z.literal("habilidade"), habilidade: HabilidadeSchema, ...limites }),
  z.strictObject({ tipo: z.literal("oculto"), variavel: OcultoSchema, ...limites }),
  z.strictObject({ tipo: z.literal("criacao"), estilo: EstiloSchema.optional(), condicao: CondicaoFamiliaSchema.optional() }),
  z.strictObject({ tipo: z.literal("flag"), flag: z.string().min(1), valor: z.boolean() }),
  z.strictObject({
    tipo: z.literal("carreira"),
    id: z.string().min(1).optional(),
    nivelMin: z.number().int().min(0).optional(),
    existe: z.boolean().optional(),
  }),
  z.strictObject({ tipo: z.literal("estagio"), estagio: EstagioSchema }),
  z.strictObject({ tipo: z.literal("formacao"), min: FormacaoSchema.optional(), max: FormacaoSchema.optional() }),
  z.strictObject({ tipo: z.literal("escola"), etapa: EtapaEscolaSchema }),
  z.strictObject({ tipo: z.literal("relacao"), quem: z.string().min(1), existe: z.boolean().optional(), ...limites }),
]);
export type Condicao = z.infer<typeof CondicaoSchema>;

export const EfeitoSchema = z.discriminatedUnion("tipo", [
  z.strictObject({ tipo: z.literal("atributo"), atributo: AtributoSchema, delta: z.number() }),
  z.strictObject({ tipo: z.literal("dinheiro"), delta: z.number() }),
  z.strictObject({ tipo: z.literal("habilidade"), habilidade: HabilidadeSchema, delta: z.number() }),
  z.strictObject({ tipo: z.literal("oculto"), variavel: OcultoSchema, delta: z.number() }),
  z.strictObject({ tipo: z.literal("flag"), flag: z.string().min(1), valor: z.boolean() }),
  z.strictObject({ tipo: z.literal("relacao"), quem: z.string().min(1), delta: z.number() }),
  z.strictObject({
    tipo: z.literal("pessoa"),
    acao: z.enum(["adicionar", "remover"]),
    id: z.string().min(1),
    papel: PapelSchema.optional(),
    relacao: z.number().min(0).max(100).optional(),
  }),
  z.strictObject({
    tipo: z.literal("carreira"),
    acao: z.enum(["entrar", "sair", "promover"]),
    id: z.string().min(1).optional(),
  }),
  z.strictObject({ tipo: z.literal("nota"), delta: z.number() }),
  z.strictObject({ tipo: z.literal("escola"), acao: z.enum(["matricular", "abandonar"]) }),
  z.strictObject({ tipo: z.literal("morte"), causa: z.string().min(1).max(120) }),
]);
export type Efeito = z.infer<typeof EfeitoSchema>;

export const ResultadoSchema = z.strictObject({
  chance: z.number().min(0).max(1),
  texto: z.string().min(1).max(280),
  efeitos: z.array(EfeitoSchema),
});
export type Resultado = z.infer<typeof ResultadoSchema>;

/** Teste de escolha: a chance de sucesso sobe com atributos, habilidades e relação que pesam nela. */
export const TesteSchema = z.strictObject({
  base: z.number().min(0).max(1),
  atributos: z.array(z.strictObject({ atributo: AtributoSchema, peso: z.number() })).optional(),
  habilidades: z.array(z.strictObject({ habilidade: HabilidadeSchema, peso: z.number() })).optional(),
  relacao: z.strictObject({ quem: z.string().min(1), peso: z.number() }).optional(),
  ocultos: z.array(z.strictObject({ variavel: OcultoSchema, peso: z.number() })).optional(),
});
export type Teste = z.infer<typeof TesteSchema>;

export const EscolhaSchema = z
  .strictObject({
    rotulo: z.string().min(1).max(60),
    requisitos: z.array(CondicaoSchema).optional(),
    /** Com teste: sucesso sorteia entre `resultados`; falha usa `falha`. */
    teste: TesteSchema.optional(),
    falha: ResultadoSchema.optional(),
    resultados: z.array(ResultadoSchema).min(1),
  })
  .refine((e) => !e.teste === !e.falha, { message: "teste e falha andam juntos" });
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
  /** Evento só disparado pelo motor (formatura, promoção, demissão, luto), nunca sorteado. */
  gatilho: z.string().min(1).optional(),
  /** Evento que não entra no sorteio do ano: só uma ação (tag) pode disparar. */
  soPorAcao: z.boolean().optional(),
  imagem: z.string().optional(),
  escolhas: z.array(EscolhaSchema).min(1),
});
export type Evento = z.infer<typeof EventoSchema>;
export const EventosSchema = z.array(EventoSchema);

export const AcaoSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  rotulo: z.string().min(1).max(40),
  descricao: z.string().min(1).max(120),
  estagios: z.array(EstagioSchema).min(1),
  custo: z.number().int().min(1).max(3),
  requisitos: z.array(CondicaoSchema).optional(),
  /** Ganhos pequenos e garantidos (atributos, habilidades, dinheiro, relação). */
  ganhos: z.array(EfeitoSchema),
  /** Eventos com essa tag entram na fila do ano com essa chance. */
  /** Como os pais reagem, conforme o estilo de criação (só bebê e criança). */
  reacoes: z.array(z.strictObject({ estilo: EstiloSchema, texto: z.string().min(1).max(120), ganhos: z.array(EfeitoSchema) })).optional(),
  dispara: z.array(z.strictObject({ tag: z.string().min(1), chance: z.number().min(0).max(1) })).optional(),
});
export type Acao = z.infer<typeof AcaoSchema>;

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
  /** Flag que precisa estar ativa na vida. */
  flag: z.string().min(1).optional(),
  /** Carreira que o personagem tinha ao morrer (ou aposentado dela). */
  carreira: z.string().min(1).optional(),
  minFelicidade: z.number().optional(),
  maxFelicidade: z.number().optional(),
});
export type Final = z.infer<typeof FinalSchema>;

export const ConquistaSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  nome: z.string().min(1).max(40),
  descricao: z.string().min(1).max(120),
  /** Idade mínima/máxima ao morrer. */
  minIdade: z.number().optional(),
  maxIdade: z.number().optional(),
  /** Todas as condições valem sobre a vida no momento da morte. */
  condicoes: z.array(CondicaoSchema),
});
export type Conquista = z.infer<typeof ConquistaSchema>;

export const NivelSchema = z.strictObject({ titulo: z.string().min(1), salario: z.number().positive() });
export const CarreiraSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  nome: z.string().min(1),
  formacaoMin: FormacaoSchema,
  niveis: z.array(NivelSchema).min(2),
});
export type Carreira = z.infer<typeof CarreiraSchema>;

export const TemperamentoSchema = z.strictObject({ id: z.string().min(1), nome: z.string().min(1) });
export type Temperamento = z.infer<typeof TemperamentoSchema>;

export type Conteudo = {
  eventos: Evento[];
  acoes: Acao[];
  tracos: Traco[];
  finais: Final[];
  conquistas: Conquista[];
  carreiras: Carreira[];
  nomes: Record<Genero, string[]>;
  temperamentos: Temperamento[];
};

export const PessoaSchema = z.strictObject({
  id: z.string().min(1),
  nome: z.string().min(1),
  genero: GeneroSchema,
  papel: PapelSchema,
  relacao: z.number().min(0).max(100),
  traco: z.string().min(1),
  idade: z.number().int().min(0),
  falecida: z.boolean().optional(),
});
export type Pessoa = z.infer<typeof PessoaSchema>;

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
  versao: z.literal(5),
  genero: GeneroSchema,
  criacao: z.strictObject({ estilo: EstiloSchema, condicao: CondicaoFamiliaSchema }),
  /** Afeto e disciplina vêm da criação; índole vai de 0 (correto) a 100 (malandro). */
  ocultos: z.strictObject({ afeto: z.number(), disciplina: z.number(), indole: z.number() }),
  seed: z.number().int(),
  rng: z.number().int(),
  nome: z.string().min(1),
  pais: z.string().min(1),
  anoNascimento: z.number().int(),
  idade: z.number().int().min(0),
  anos: z.number().int().min(0),
  atributos: AtributosSchema,
  dinheiro: z.number(),
  habilidades: z.record(HabilidadeSchema, z.number()),
  /** Fase Agir do ano: pontos de tempo que sobram e o que já foi feito. */
  agir: z.strictObject({ ativo: z.boolean(), pontos: z.number().int(), feitas: z.array(z.string()), notas: z.array(z.string()) }),
  /** Habilidades treinadas no ano que passou (as outras sofrem desuso na vida adulta). */
  treinadas: z.array(HabilidadeSchema),
  flags: z.record(z.string(), z.boolean()),
  pessoas: z.array(PessoaSchema),
  formacao: FormacaoSchema,
  escola: z.strictObject({ etapa: EtapaEscolaSchema, nota: z.number(), anos: z.number().int().min(0) }),
  carreira: z.strictObject({ id: z.string(), nivel: z.number().int().min(0), anos: z.number().int().min(0) }).nullable(),
  pensao: z.number(),
  /** Última carreira exercida (para a frase final). */
  ultimaCarreira: z.string().optional(),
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
