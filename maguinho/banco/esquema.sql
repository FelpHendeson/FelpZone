-- Dados do jogo no Postgres (esquema "jogo"). As contas e os saves ficam no esquema public (api/_db.js).
-- As tabelas são o rascunho: mudar uma linha não afeta ninguém. jogo.publicar() confere tudo e gera um pacote com versão,
-- que é o que o jogo baixa (api/dados.js). Veja banco/LEIAME.md.
-- O id é a chave que os saves guardam: não mude nem apague um id já publicado.
create schema if not exists jogo;

create table if not exists jogo.esquema (versao int primary key, aplicado timestamptz not null default now());

create table if not exists jogo.regras (
  id text primary key, ordem int not null default 1000, valor numeric not null, descricao text not null);

create table if not exists jogo.itens (
  id text primary key check (id ~ '^[a-z][a-z0-9_]{1,29}$'), ordem int not null default 1000,
  nome text not null, tipo text not null check (tipo in ('nucleo','material','planta','comida','pocao','tocha','prato')),
  cor text not null check (cor ~ '^#[0-9a-f]{6}$'),
  valor_venda int not null default 0 check (valor_venda >= 0),
  preco_compra int check (preco_compra > 0),               -- vazio: não está à venda na hospedaria
  fome int check (fome >= 0), sede int check (sede >= 0),  -- comida e prato
  cura text check (cura in ('vida','mana')), cura_quanto int check (cura_quanto > 0),
  check (tipo not in ('comida','prato') or (fome is not null and sede is not null)),
  check ((tipo = 'pocao') = (cura is not null) and (cura is null) = (cura_quanto is null)));

create table if not exists jogo.monstros (
  id text primary key check (id ~ '^[a-z][a-z0-9_]{1,29}$'), ordem int not null default 1000,
  nome text, plural text, nome_chefe text,                 -- nome_chefe preenchido: é chefe
  desenho text not null,                                   -- qual folha de sprites usar (jogo.codigo, tipo 'desenho')
  vida int not null check (vida > 0), velocidade numeric not null check (velocidade >= 0),
  dano numeric not null check (dano >= 0), xp int not null default 0 check (xp >= 0),
  escala numeric not null default 1 check (escala > 0), cor text not null check (cor ~ '^#[0-9a-f]{6}$'),
  recuo int, voa boolean not null default false, noturno boolean not null default false, fixo boolean not null default false,
  -- comportamento (vazio: usa a inteligência própria, como os chefes)
  ia_chama numeric, ia_persegue numeric, ia_cerca numeric, ia_foge numeric, ia_parado boolean, ia_ataca_aliado boolean,
  -- golpe de perto: preparo, raio, recarga, recuperação, alcance; investida: velocidade e tempo
  golpe_preparo numeric check (golpe_preparo > 0), golpe_raio numeric check (golpe_raio > 0), golpe_recarga numeric check (golpe_recarga > 0),
  golpe_recuperacao numeric check (golpe_recuperacao >= 0), golpe_alcance numeric check (golpe_alcance > 0),
  golpe_investida numeric, golpe_investida_tempo numeric, golpe_em_volta boolean,
  -- bestiário (vazio: não aparece)
  bestiario_ordem int, bestiario_quando text, bestiario_dica text, bestiario_historia text, bestiario_ninho text,
  check (bestiario_ordem is null or (nome is not null and plural is not null and bestiario_quando is not null
    and bestiario_dica is not null and bestiario_historia is not null and bestiario_ninho is not null)),
  check ((ia_chama is null) = (ia_persegue is null)),
  check (num_nulls(golpe_preparo, golpe_raio, golpe_recarga, golpe_recuperacao, golpe_alcance) in (0, 5)),
  check ((golpe_investida is null) = (golpe_investida_tempo is null)));

create table if not exists jogo.monstro_itens (
  monstro text not null references jogo.monstros(id), item text not null references jogo.itens(id), ordem int not null default 1000,
  chance numeric not null check (chance > 0 and chance <= 1), quantidade int not null default 1 check (quantidade between 1 and 20),
  primary key (monstro, item));

create table if not exists jogo.areas (
  id text primary key, ordem int not null default 1000, nome text not null, nivel int not null check (nivel > 0),
  x int not null, y int not null, raio_x int not null check (raio_x > 0), raio_y int not null check (raio_y > 0),
  monstro text not null references jogo.monstros(id), monstro_noite text references jogo.monstros(id),
  maximo int not null check (maximo between 1 and 40), maximo_dia int, percepcao int not null check (percepcao > 0),
  renasce int, nivel_trava int, so_noite boolean not null default false,
  chao int[], chao2 int[], ambiente text,
  check (so_noite or (chao is not null and chao2 is not null)));

create table if not exists jogo.area_ninhos (
  area text not null references jogo.areas(id), ordem int not null, x int not null, y int not null, tipo text not null, raio int,
  primary key (area, ordem));

create table if not exists jogo.caminhos (
  id text primary key, ordem int not null default 1000, tipo text not null check (tipo in ('trilha','ronda')), nome text not null);
create table if not exists jogo.caminho_pontos (
  caminho text not null references jogo.caminhos(id), ordem int not null, x int not null, y int not null, primary key (caminho, ordem));

create table if not exists jogo.elementos (
  id text primary key, ordem int not null default 1000, nome text not null, cor text not null, angulo numeric not null);
-- ataque básico do elemento: dano e ritmo multiplicam os do mago (ritmo maior = mais devagar); velocidade é a do projétil (na Faísca, o alcance)
alter table jogo.elementos add column if not exists basico_nome text, add column if not exists basico_descricao text,
  add column if not exists basico_dano numeric check (basico_dano > 0), add column if not exists basico_ritmo numeric check (basico_ritmo > 0),
  add column if not exists basico_velocidade int check (basico_velocidade > 0), add column if not exists basico_cor1 text, add column if not exists basico_cor2 text,
  add column if not exists circulo2 text, add column if not exists circulo3 text, add column if not exists circulo4 text, add column if not exists circulo5 text;

create table if not exists jogo.magias (
  id text primary key, ordem int not null default 1000, elemento text not null references jogo.elementos(id),
  nome text not null, curto text not null, icone text not null, raiz boolean not null default false,
  exige text references jogo.magias(id), exige_nivel int check (exige_nivel between 1 and 12), nivel_heroi int not null check (nivel_heroi > 0),
  mira text check (mira in ('direcao','ponto')), custo numeric not null check (custo >= 0),
  recarga numeric check (recarga > 0), recarga_por_nivel numeric not null default 0,
  dano numeric, dano_por_nivel numeric,
  descricao text not null, melhora text not null, passiva numeric not null, passiva_texto text not null,
  bronze text not null, prata text not null, ouro text not null,
  check ((exige is null) = (exige_nivel is null)), check ((dano is null) = (dano_por_nivel is null)),
  check (recarga is null or recarga - 12 * recarga_por_nivel > 0));
-- ramificações, escolhidas na Prata: aqui ficam os nomes e os textos; o efeito fica no código (js/combate.js)
alter table jogo.magias add column if not exists ramo_a text, add column if not exists ramo_a_texto text, add column if not exists ramo_b text, add column if not exists ramo_b_texto text;
-- magia que só abre depois de romper este círculo do elemento
alter table jogo.magias add column if not exists circulo int check (circulo between 2 and 5);

create table if not exists jogo.atributos (id text primary key, ordem int not null default 1000, nome text not null, descricao text not null);

create table if not exists jogo.ranques (
  id text primary key, ordem int not null unique check (ordem >= 0), pontos int not null check (pontos >= 0), cor text not null);

create table if not exists jogo.dificuldades (
  id text primary key, ordem int not null default 1000, nome text not null, descricao text not null, cor text not null,
  vida numeric not null check (vida > 0), dano numeric not null check (dano > 0), invulneravel numeric not null check (invulneravel > 0),
  mana numeric not null, xp numeric not null, perde_xp numeric not null check (perde_xp between 0 and 1),
  perde_ouro numeric not null check (perde_ouro between 0 and 1), velocidade numeric not null check (velocidade > 0), preparo numeric not null check (preparo > 0));

create table if not exists jogo.cajados (
  id text primary key, ordem int not null default 1000, nome text not null, descricao text not null, preco int not null default 0 check (preco >= 0),
  ranque int not null default 0 references jogo.ranques(ordem), escondido boolean not null default false, cor_madeira text not null, cor_gema text not null,
  dano numeric not null default 0, mana int not null default 0, recarga numeric not null default 0 check (recarga between 0 and .45),
  volta_mana numeric not null default 0, invocacao numeric);

create table if not exists jogo.reliquias (
  id text primary key, ordem int not null default 1000, nome text not null, descricao text not null, preco int not null default 0 check (preco >= 0),
  ranque int not null default 0 references jogo.ranques(ordem), escondido boolean not null default false, cor text not null,
  elemento text not null references jogo.elementos(id), chefe text references jogo.monstros(id));

create table if not exists jogo.roupas (
  id text primary key, ordem int not null default 1000, nome text not null, cor text not null, escondida boolean not null default false,
  bonus text not null, como_ganhar text not null, paleta jsonb not null,
  tiro_cor1 text not null, tiro_cor2 text not null, tiro_velocidade int not null check (tiro_velocidade > 0), tiro_lento boolean not null default false);

create table if not exists jogo.missoes (
  id text primary key, ordem int not null default 1000, ranque int not null references jogo.ranques(ordem),
  derrotar text references jogo.monstros(id), entregar text references jogo.itens(id), quantidade int not null check (quantidade > 0),
  ouro int not null check (ouro >= 0), xp int not null check (xp >= 0), pontos int not null check (pontos >= 0),
  titulo text not null, descricao text not null, check (num_nonnulls(derrotar, entregar) = 1));

create table if not exists jogo.receitas (
  item text primary key references jogo.itens(id), ordem int not null default 1000, lugar text not null check (lugar in ('alquimia','cozinha')), descricao text not null);
create table if not exists jogo.receita_itens (
  receita text not null references jogo.receitas(item), item text not null references jogo.itens(id), ordem int not null default 1000,
  quantidade int not null check (quantidade > 0), primary key (receita, item));

create table if not exists jogo.lugares (
  id text primary key, ordem int not null default 1000, onde text not null,  -- "onde" completa a frase "está ..."
  x int, y int, raio int, raio_minimo int);
create table if not exists jogo.casas (id text primary key, ordem int not null default 1000, x int not null, y int not null);

create table if not exists jogo.moradores (
  id text primary key, ordem int not null default 1000, nome text not null, curto text not null, aparencia int not null, cor text not null,
  casa text not null references jogo.casas(id), guarda boolean not null default false, ronda_inicio int, velocidade int, falas text[]);
create table if not exists jogo.morador_rotina (
  morador text not null references jogo.moradores(id), hora numeric not null check (hora >= 0 and hora < 24),
  lugar text not null references jogo.lugares(id), primary key (morador, hora));

create table if not exists jogo.portoes (id text primary key, ordem int not null default 1000, nome text not null);
create table if not exists jogo.postos (
  portao text not null references jogo.portoes(id), ordem int not null, x int not null, y int not null,
  olha text not null check (olha in ('d','u','l','r')), primary key (portao, ordem));

create table if not exists jogo.pedidos (
  id text primary key, ordem int not null default 1000, morador text not null references jogo.moradores(id),
  tipo text not null check (tipo in ('derrotar','entregar','achar','visitar')),
  monstro text references jogo.monstros(id), item text references jogo.itens(id), quantidade int not null check (quantidade > 0), x int, y int,
  ouro int not null check (ouro >= 0), xp int not null check (xp >= 0), premio text references jogo.itens(id), premio_quantidade int check (premio_quantidade > 0),
  repete boolean not null default false, historia int, depois_de text references jogo.pedidos(id),
  titulo text not null, pede text[] not null, espera text not null, agradece text not null,
  check ((tipo = 'derrotar') = (monstro is not null)), check ((tipo = 'entregar') = (item is not null)),
  check ((tipo = 'achar') = (x is not null and y is not null)), check ((premio is null) = (premio_quantidade is null)));

create table if not exists jogo.personagens (id text primary key, ordem int not null default 1000, nome text not null, cor text not null);
create table if not exists jogo.falas (grupo text not null, ordem int not null, texto text not null, primary key (grupo, ordem));

create table if not exists jogo.diario (
  id text primary key, ordem int not null default 1000, categoria text not null check (categoria in ('livro','pista','pagina','relato','torre')),
  titulo text not null, origem text not null, texto text[] not null, x int, y int, check ((x is null) = (y is null)));
-- v57: escritos da torre
alter table jogo.diario drop constraint if exists diario_categoria_check;
alter table jogo.diario add constraint diario_categoria_check check (categoria in ('livro','pista','pagina','relato','torre','carta'));

create table if not exists jogo.conquistas (
  id text primary key, ordem int not null default 1000, nome text not null, descricao text not null,
  medida text not null, meta int check (meta > 0),         -- meta vazia: tudo o que existir (jogo.codigo, tipo 'medida')
  ouro int check (ouro > 0), pontos_magia int check (pontos_magia > 0), pontos_atributo int check (pontos_atributo > 0),
  item text references jogo.itens(id), item_quantidade int check (item_quantidade > 0), check ((item is null) = (item_quantidade is null)));

create table if not exists jogo.capitulo (id int primary key, titulo text not null, texto text not null);

create table if not exists jogo.aliados (
  id text primary key, ordem int not null default 1000, desenho text not null references jogo.monstros(id), velocidade numeric not null, alcance numeric not null,
  vida numeric, recarga numeric not null check (recarga > 0), escala numeric, voa boolean not null default false);

-- caminhos depois de Ladislau (v58): fama, organizações, cargos e trabalhos. As cenas de cada ordem ficam no código (js/ordens.js).
create table if not exists jogo.famas (
  id text primary key, ordem int not null unique check (ordem >= 0), nome text not null, pontos int not null check (pontos >= 0),
  desconto numeric not null default 0 check (desconto between 0 and .5));      -- desconto no Empório
create table if not exists jogo.organizacoes (
  id text primary key, ordem int not null default 1000, nome text not null, curto text not null, cor text not null check (cor ~ '^#[0-9a-f]{6}$'),
  secreta boolean not null default false, lema text not null, descricao text not null, contato text not null, onde text not null,
  rival text references jogo.organizacoes(id) deferrable initially deferred);
create table if not exists jogo.cargos (
  id text primary key, organizacao text not null references jogo.organizacoes(id), ordem int not null check (ordem between 1 and 9),
  nome text not null, respeito int not null check (respeito between 0 and 100),
  valor numeric not null check (valor >= 0), vantagem text not null, unique (organizacao, ordem));
create table if not exists jogo.trabalhos (
  id text primary key, organizacao text not null references jogo.organizacoes(id), ordem int not null default 1000,
  titulo text not null, descricao text not null, derrotar text references jogo.monstros(id), entregar text references jogo.itens(id),
  quantidade int not null check (quantidade > 0), cargo_minimo int not null default 0 check (cargo_minimo >= 0),
  fama_minima int not null default 0 check (fama_minima >= 0),
  promove boolean not null default false,                      -- prova: cumprida, dá o cargo seguinte ao cargo_minimo
  ouro int not null check (ouro >= 0), xp int not null check (xp >= 0), respeito int not null check (respeito between 0 and 100),
  fama int not null default 0 check (fama >= 0), check (num_nonnulls(derrotar, entregar) = 1));

-- classes (v60): a arma dá o ataque básico e a constelação (elemento). vida e defesa multiplicam (defesa menor = leva menos dano). O recurso fica no código (js/classes.js).
create table if not exists jogo.classes (
  id text primary key, ordem int not null default 1000, nome text not null, arma text not null, elemento text not null references jogo.elementos(id),
  cor text not null check (cor ~ '^#[0-9a-f]{6}$'), recurso text, recurso_texto text,
  vida numeric not null default 1 check (vida > 0), defesa numeric not null default 1 check (defesa between .3 and 2), velocidade int not null default 0,
  descricao text not null, basico_texto text not null, bronze text, prata text, ouro text);

-- caderno do caso e cartas (v61). Uma conclusão liga duas pistas do diário e se confirma com alguém (npc) ou num lugar, de noite (x, y).
-- Cada linha de fala é 'quem|texto'; quem é um personagem, um morador, n (narrador), eu (o herói) ou lv (quem escreveu a carta).
create table if not exists jogo.conclusoes (
  id text primary key, ordem int not null default 1000, titulo text not null,
  pista_a text not null references jogo.diario(id), pista_b text not null references jogo.diario(id) check (pista_a <> pista_b),
  certa boolean not null default true, texto text not null, rotulo text not null, npc text, x int, y int, fala text[] not null check (cardinality(fala) > 0),
  ouro int check (ouro > 0), xp int check (xp > 0), pontos_magia int check (pontos_magia > 0), item text references jogo.itens(id), item_quantidade int check (item_quantidade > 0), respeito int,
  check ((npc is null) = (x is not null)), check ((x is null) = (y is null)), check ((item is null) = (item_quantidade is null)));
-- quem recebe: classe, cargo numa ordem secreta (secreta, cargo_minimo), fama, suspeita, depois de Ladislau (heroi). repete: pode chegar de novo.
create table if not exists jogo.cartas (
  id text primary key, ordem int not null default 1000, titulo text not null, remetente text not null, cor text not null check (cor ~ '^#[0-9a-f]{6}$'), texto text[] not null check (cardinality(texto) > 0),
  classe text references jogo.classes(id), secreta boolean not null default false, cargo_minimo int, fama_minima int, suspeita_minima int, heroi boolean not null default false, repete boolean not null default false);
-- examina: só olha a carta de perto e volta às opções. encontro: o resto acontece na encruzilhada, de noite (emboscada pede monstro e quantidade).
create table if not exists jogo.carta_opcoes (
  carta text not null references jogo.cartas(id), ordem int not null, rotulo text not null, resposta text not null, examina boolean not null default false,
  encontro text check (encontro in ('conversa','emboscada')), encontro_fala text[], monstro text references jogo.monstros(id), quantidade int check (quantidade between 1 and 8),
  ouro int, xp int check (xp > 0), fama int, respeito int, suspeita int, item text references jogo.itens(id), item_quantidade int check (item_quantidade > 0),
  primary key (carta, ordem), check ((encontro is null) = (encontro_fala is null)), check ((monstro is null) = (quantidade is null)),
  check (coalesce(encontro, '') = 'emboscada' or monstro is null), check (coalesce(encontro, '') <> 'emboscada' or monstro is not null), check ((item is null) = (item_quantidade is null)));

-- O que o programa sabe fazer. Uma linha nova que dependa de algo fora desta lista precisa de uma versão nova do jogo.
create table if not exists jogo.codigo (tipo text not null, id text not null, primary key (tipo, id));

create table if not exists jogo.pacotes (
  versao int primary key, formato int not null, save int not null, tabelas jsonb not null, nota text not null default '', criado timestamptz not null default now());

-- junta todas as tabelas num JSON, sem os campos vazios
create or replace function jogo.montar() returns jsonb language plpgsql stable as $$
declare r jsonb := '{}'; t record; linhas jsonb;
begin
  for t in select * from (values
    ('regras','ordem, id'),('itens','ordem, id'),('monstros','ordem, id'),('monstro_itens','monstro, ordem, item'),('areas','ordem, id'),('area_ninhos','area, ordem'),
    ('caminhos','ordem, id'),('caminho_pontos','caminho, ordem'),('elementos','ordem, id'),('magias','ordem, id'),('atributos','ordem, id'),('ranques','ordem'),
    ('dificuldades','ordem, id'),('cajados','ordem, id'),('reliquias','ordem, id'),('roupas','ordem, id'),('missoes','ordem, id'),('receitas','ordem, item'),
    ('receita_itens','receita, ordem, item'),('lugares','ordem, id'),('casas','ordem, id'),('moradores','ordem, id'),('morador_rotina','morador, hora'),
    ('portoes','ordem, id'),('postos','portao, ordem'),('pedidos','ordem, id'),('personagens','ordem, id'),('falas','grupo, ordem'),('diario','ordem, id'),
    ('conquistas','ordem, id'),('capitulo','id'),('aliados','ordem, id'),
    ('famas','ordem'),('organizacoes','ordem, id'),('cargos','organizacao, ordem'),('trabalhos','organizacao, ordem, id'),('classes','ordem, id'),('conclusoes','ordem, id'),('cartas','ordem, id'),('carta_opcoes','carta, ordem'),('codigo','tipo, id')) v(nome, ord)
  loop
    execute format('select coalesce(jsonb_agg(jsonb_strip_nulls(to_jsonb(q)) order by %s), ''[]'') from jogo.%I q', t.ord, t.nome) into linhas;
    r := r || jsonb_build_object(t.nome, linhas);
  end loop;
  return r;
end $$;

-- confere o rascunho e publica uma versão nova para os jogadores
create or replace function jogo.publicar(nota text default '') returns text language plpgsql as $$
declare novo jsonb; a jogo.pacotes; t text; chave text; ruim text; sv int; id_novo boolean := false; achou boolean;
begin
  lock table jogo.pacotes in share row exclusive mode;
  novo := jogo.montar();
  select * into a from jogo.pacotes order by versao desc limit 1;
  -- o que depende do programa
  select string_agg(x.erro, '; ') into ruim from (
    select format('monstro %s usa o desenho %s, que o jogo não tem', m.id, m.desenho) erro from jogo.monstros m where not exists (select 1 from jogo.codigo c where c.tipo='desenho' and c.id=m.desenho)
    union all select format('monstro %s é chefe, e chefe novo precisa de programação', m.id) from jogo.monstros m where m.nome_chefe is not null and not exists (select 1 from jogo.codigo c where c.tipo='chefe' and c.id=m.id)
    union all select format('magia %s não tem efeito programado', m.id) from jogo.magias m where not exists (select 1 from jogo.codigo c where c.tipo='magia' and c.id=m.id)
    union all select format('classe %s não tem golpes programados', m.id) from jogo.classes m where not exists (select 1 from jogo.codigo c where c.tipo='classe' and c.id=m.id)
    union all select format('roupa %s não tem desenho', m.id) from jogo.roupas m where not exists (select 1 from jogo.codigo c where c.tipo='roupa' and c.id=m.id)
    union all select format('área %s não tem terreno no mapa', m.id) from jogo.areas m where not exists (select 1 from jogo.codigo c where c.tipo='area' and c.id=m.id)
    union all select format('conquista %s usa a medida %s, que o jogo não conhece', m.id, m.medida) from jogo.conquistas m where not exists (select 1 from jogo.codigo c where c.tipo='medida' and c.id=m.medida)
    union all select format('morador %s usa a aparência %s, que o jogo não tem', m.id, m.aparencia) from jogo.moradores m where not exists (select 1 from jogo.codigo c where c.tipo='aparencia' and c.id=m.aparencia::text)
    union all select format('organização %s não tem cenas programadas', m.id) from jogo.organizacoes m where not exists (select 1 from jogo.codigo c where c.tipo='organizacao' and c.id=m.id)
    union all select format('os cargos de %s precisam ser 1, 2, 3... com respeito crescente (veja %s)', q.organizacao, q.id) from (select id, organizacao, ordem, respeito, row_number() over (partition by organizacao order by ordem) n, lag(respeito) over (partition by organizacao order by ordem) ant from jogo.cargos) q where q.ordem <> q.n or q.respeito < q.ant
    union all select format('as famas precisam ser 0, 1, 2... começando em 0 pontos (veja %s)', q.id) from (select id, ordem, pontos, row_number() over (order by ordem) - 1 n, lag(pontos) over (order by ordem) ant from jogo.famas) q where q.ordem <> q.n or q.pontos <= q.ant or (q.n = 0 and q.pontos <> 0)
    union all select format('conclusão %s termina com %s, que não existe', m.id, m.npc) from jogo.conclusoes m where m.npc is not null and not exists (select 1 from jogo.codigo c where c.tipo='pessoa' and c.id=m.npc) and not exists (select 1 from jogo.moradores c where c.id=m.npc)
    union all select format('duas conclusões ligam as mesmas pistas (veja %s)', m.id) from jogo.conclusoes m join jogo.conclusoes q on q.id < m.id and ((q.pista_a, q.pista_b) = (m.pista_a, m.pista_b) or (q.pista_a, q.pista_b) = (m.pista_b, m.pista_a))
    union all select format('carta %s precisa de pelo menos uma opção que não seja examinar', m.id) from jogo.cartas m where not exists (select 1 from jogo.carta_opcoes q where q.carta=m.id and not q.examina)
    union all select format('regra %s está fora do intervalo permitido', m.id) from jogo.regras m where m.valor <= 0
    -- o que o banco sozinho não pega
    union all select format('morador %s não tem rotina a partir da hora 0', m.id) from jogo.moradores m where not exists (select 1 from jogo.morador_rotina q where q.morador=m.id and q.hora=0)
    union all select format('morador %s não tem falas', m.id) from jogo.moradores m where not m.guarda and coalesce(cardinality(m.falas),0)=0
    union all select format('receita %s não tem ingredientes', m.item) from jogo.receitas m where not exists (select 1 from jogo.receita_itens q where q.receita=m.item)
    union all select format('monstro %s vive na área %s e precisa de golpe ou nome de chefe, e de bestiário', m.id, z.id) from jogo.areas z join jogo.monstros m on m.id in (z.monstro, z.monstro_noite)
      where m.bestiario_ordem is null or (m.nome_chefe is null and (m.golpe_preparo is null or m.ia_chama is null))
    union all select format('missão %s pede %s, que não está no bestiário', q.id, q.derrotar) from (select id, derrotar from jogo.missoes union all select id, monstro from jogo.pedidos) q join jogo.monstros m on m.id=q.derrotar where m.bestiario_ordem is null
    union all select format('os ranques precisam ser 0, 1, 2... com pontos crescentes (veja %s)', q.id) from (select id, ordem, pontos, row_number() over (order by ordem) - 1 n, lag(pontos) over (order by ordem) ant from jogo.ranques) q where q.ordem <> q.n or q.pontos <= q.ant) x;
  if ruim is not null then raise exception 'Não publiquei: %', ruim; end if;
  sv := coalesce(a.save, 4);
  if a.versao is not null then
    if a.tabelas = novo then return format('Nada mudou desde a versão %s.', a.versao); end if;
    -- ids publicados estão nos saves dos jogadores: não podem sumir
    for t in select jsonb_object_keys(a.tabelas) loop
      chave := case t when 'receitas' then 'item' else 'id' end;
      continue when not exists (select 1 from jsonb_array_elements(a.tabelas->t) e where e ? chave) or t in ('monstro_itens','receita_itens','codigo');
      select string_agg(e->>chave, ', ') into ruim from jsonb_array_elements(a.tabelas->t) e
        where not exists (select 1 from jsonb_array_elements(novo->t) n where n->>chave = e->>chave);
      if ruim is not null then raise exception 'Não publiquei: % sumiu de "%". Os saves guardam esse id. Traga a linha de volta e mude só os outros campos.', ruim, t; end if;
      select exists (select 1 from jsonb_array_elements(novo->t) n where not exists (select 1 from jsonb_array_elements(a.tabelas->t) e where n->>chave = e->>chave)) into achou;
      id_novo := id_novo or achou;
    end loop;
    -- com id novo, um jogo anterior à v51 perderia o que não conhece: o save passa para o formato 5, que ele não abre
    if id_novo then sv := greatest(sv, 5); end if;
  end if;
  insert into jogo.pacotes (versao, formato, save, tabelas, nota) values (coalesce(a.versao, 0) + 1, 1, sv, novo, publicar.nota);
  return format('Versão %s publicada. Os jogadores recebem em alguns minutos, na próxima vez que abrirem o jogo.', coalesce(a.versao, 0) + 1);
end $$;

-- republica uma versão antiga como a mais nova (o rascunho nas tabelas não muda)
create or replace function jogo.voltar(para int) returns text language plpgsql as $$
declare a jogo.pacotes; n int; sv int;
begin
  lock table jogo.pacotes in share row exclusive mode;
  select * into a from jogo.pacotes where versao = para;
  if a.versao is null then raise exception 'Não existe a versão %', para; end if;
  select max(versao) + 1, max(save) into n, sv from jogo.pacotes;
  insert into jogo.pacotes (versao, formato, save, tabelas, nota) values (n, a.formato, sv, a.tabelas, 'volta à versão ' || para);
  return format('Versão %s publicada, igual à %s.', n, para);
end $$;
