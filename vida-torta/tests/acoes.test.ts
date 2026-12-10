import { describe, expect, it } from "vitest";
import { conteudo } from "@/content";
import {
  ESTAGIOS,
  HABILIDADES,
  PONTOS_POR_ESTAGIO,
  TETO_POR_ESTAGIO,
  chanceDoTeste,
  criarVida,
  dicasDoTeste,
  encerrarAcoes,
  estagioDaIdade,
  fase,
  fazerAcao,
  ganhoDeHabilidade,
  proximoAno,
  situacaoDasAcoes,
  type Vida,
} from "@/engine";

const novaVida = (seed = 11): Vida => criarVida({ nome: "T", pais: "Banânia", seed }, conteudo);

function ate(idade: number, seed = 11): Vida {
  const v = novaVida(seed);
  v.idade = idade;
  v.anos = idade;
  return proximoAno(v, conteudo);
}

describe("catálogo de ações", () => {
  it("cada estágio tem de 5 a 11 ações", () => {
    for (const e of ESTAGIOS) {
      const n = conteudo.acoes.filter((a) => a.estagios.includes(e)).length;
      expect(n, e).toBeGreaterThanOrEqual(5);
      expect(n, e).toBeLessThanOrEqual(11);
    }
  });
  it("toda tag disparada tem evento, e toda habilidade sobe por alguma ação", () => {
    const tags = new Set(conteudo.eventos.filter((e) => !e.gatilho).flatMap((e) => e.tags));
    for (const a of conteudo.acoes) for (const d of a.dispara ?? []) expect(tags.has(d.tag), `${a.id}: ${d.tag}`).toBe(true);
    for (const h of HABILIDADES)
      expect(conteudo.acoes.some((a) => a.ganhos.some((g) => g.tipo === "habilidade" && g.habilidade === h)), h).toBe(true);
  });
  it("evento só por ação é alcançável por alguma tag de ação", () => {
    const tags = new Set(conteudo.acoes.flatMap((a) => (a.dispara ?? []).map((d) => d.tag)));
    for (const e of conteudo.eventos.filter((x) => x.soPorAcao)) expect(e.tags.some((t) => tags.has(t)), e.id).toBe(true);
  });
});

describe("fase Agir", () => {
  it("abre com os pontos do estágio e gasta o custo", () => {
    for (const idade of [1, 8, 15, 30, 70]) {
      const v = ate(idade);
      expect(fase(v)).toBe("agir");
      expect(v.agir.pontos).toBe(PONTOS_POR_ESTAGIO[estagioDaIdade(idade)]);
    }
    let v = ate(8);
    const livre = situacaoDasAcoes(v, conteudo.acoes).find((x) => x.estado === "livre")!;
    v = fazerAcao(v, livre.acao.id, conteudo);
    expect(v.agir.pontos).toBe(PONTOS_POR_ESTAGIO.crianca - livre.acao.custo);
  });
  it("não repete a ação no mesmo ano nem passa dos pontos", () => {
    let v = ate(8);
    const id = situacaoDasAcoes(v, conteudo.acoes).find((x) => x.estado === "livre")!.acao.id;
    v = fazerAcao(v, id, conteudo);
    expect(() => fazerAcao(v, id, conteudo)).toThrow();
    for (;;) {
      const prox = situacaoDasAcoes(v, conteudo.acoes).find((x) => x.estado === "livre");
      if (!prox) break;
      v = fazerAcao(v, prox.acao.id, conteudo);
    }
    expect(v.agir.pontos).toBeGreaterThanOrEqual(0);
  });
  it("encerrar leva aos eventos do ano", () => {
    const v = encerrarAcoes(ate(20), conteudo);
    expect(["evento", "fim"]).toContain(fase(v));
  });
  it("ação de adulto que exige emprego fica bloqueada sem carreira", () => {
    const v = ate(30);
    v.carreira = null;
    const s = situacaoDasAcoes(v, conteudo.acoes).find((x) => x.acao.id === "trabalhar-mais")!;
    expect(s.estado).toBe("bloqueada");
  });
});

describe("habilidades", () => {
  it("ganho cai com o nível e para no teto do estágio", () => {
    expect(ganhoDeHabilidade(0, 6, 40)).toBe(6);
    expect(ganhoDeHabilidade(50, 6, 100)).toBe(3);
    expect(ganhoDeHabilidade(38, 6, 40)).toBe(2);
    expect(ganhoDeHabilidade(40, 6, 40)).toBe(0);
    expect(TETO_POR_ESTAGIO.crianca).toBe(40);
    expect(TETO_POR_ESTAGIO.adolescente).toBe(70);
  });
  it("na infância a ação de teatro não passa de 40", () => {
    let v = ate(8);
    v.habilidades.teatro = 38;
    v = fazerAcao(v, "aula-de-teatro", conteudo);
    expect(v.habilidades.teatro).toBe(40);
    v = ate(9);
    v.habilidades.teatro = 40;
    v = fazerAcao(v, "aula-de-teatro", conteudo);
    expect(v.habilidades.teatro).toBe(40);
  });
  it("sem treino, na vida adulta, a habilidade perde 1 por ano", () => {
    const v = novaVida();
    v.idade = 29;
    v.anos = 30;
    v.habilidades.teatro = 50;
    v.habilidades.musica = 50;
    v.treinadas = ["musica"];
    const depois = proximoAno(v, conteudo);
    expect(depois.habilidades.teatro).toBe(49);
    expect(depois.habilidades.musica).toBe(50);
  });
});

describe("teste de escolha", () => {
  const pedido = conteudo.eventos.find((e) => e.id === "pedir-aumento")!.escolhas[0];
  it("Teatro alto melhora o pedido de aumento e a tela dá dica sem número", () => {
    const sem = novaVida();
    const com = novaVida();
    sem.atributos.carisma = 50;
    com.atributos.carisma = 50;
    sem.habilidades.teatro = 0;
    com.habilidades.teatro = 60;
    expect(chanceDoTeste(com, pedido.teste!)).toBeGreaterThan(chanceDoTeste(sem, pedido.teste!) + 0.1);
    expect(dicasDoTeste(com, pedido)).toContain("Teatro ajuda");
    expect(dicasDoTeste(sem, pedido).join(" ")).not.toMatch(/\d/);
  });
  it("a chance fica sempre entre 5% e 95%", () => {
    const v = novaVida();
    for (const h of HABILIDADES) v.habilidades[h] = 100;
    for (const a of ["saude", "felicidade", "inteligencia", "aparencia", "carisma"] as const) v.atributos[a] = 100;
    for (const e of conteudo.eventos)
      for (const c of e.escolhas)
        if (c.teste) {
          const x = chanceDoTeste(v, c.teste);
          expect(x).toBeGreaterThanOrEqual(0.05);
          expect(x).toBeLessThanOrEqual(0.95);
        }
  });
  it("o discurso da formatura só aparece com Teatro 30", () => {
    const ev = conteudo.eventos.find((e) => e.id === "formatura-do-medio")!;
    const discurso = ev.escolhas.find((c) => c.rotulo.includes("discurso"))!;
    expect(discurso.requisitos).toEqual([{ tipo: "habilidade", habilidade: "teatro", min: 30 }]);
  });
});
