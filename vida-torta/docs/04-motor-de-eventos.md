# 4. Motor de Eventos

## Ideia
A cada ano o motor filtra os eventos elegíveis (idade, condições), sorteia 1 a 3 por peso, apresenta as escolhas, resolve o resultado (com chance) e aplica os efeitos.

## Schema (TypeScript, referência)
```ts
type Atributo = 'saude' | 'felicidade' | 'inteligencia' | 'aparencia' | 'carisma';

type Condicao =
  | { tipo: 'atributo'; atributo: Atributo; min?: number; max?: number }
  | { tipo: 'dinheiro'; min?: number; max?: number }
  | { tipo: 'flag'; flag: string; valor: boolean }
  | { tipo: 'carreira'; id?: string }
  | { tipo: 'estagio'; estagio: 'bebe' | 'crianca' | 'adolescente' | 'adulto' | 'idoso' };

type Efeito =
  | { tipo: 'atributo'; atributo: Atributo; delta: number }
  | { tipo: 'dinheiro'; delta: number }
  | { tipo: 'flag'; flag: string; valor: boolean }
  | { tipo: 'relacao'; quem: string; delta: number }
  | { tipo: 'morte'; causa: string };

type Resultado = {
  chance: number;          // 0 a 1; a soma por escolha deve dar 1
  texto: string;
  efeitos: Efeito[];
};

type Escolha = {
  rotulo: string;
  requisitos?: Condicao[]; // escolha só aparece se atender
  resultados: Resultado[];
};

type Evento = {
  id: string;              // kebab-case, único
  titulo: string;
  texto: string;
  idadeMin?: number;
  idadeMax?: number;
  requisitos?: Condicao[];
  peso: number;            // frequência relativa
  unico?: boolean;         // só pode ocorrer uma vez por vida
  tags: string[];          // ex.: escola, trabalho, familia, azar
  imagem?: string;         // id de asset opcional
  escolhas: Escolha[];     // mínimo 1 (evento sem escolha = 1 escolha 'Continuar')
};
```

## Algoritmo do ano
1. Incrementar idade; aplicar efeitos passivos (salário, custos, desgaste por idade).
2. Filtrar eventos elegíveis (idade, requisitos, não repetir os únicos já vistos).
3. Sortear de 1 a 3 eventos por peso (seed).
4. Para cada evento: mostrar, jogador escolhe, sortear resultado pela chance, aplicar efeitos.
5. Checar morte (por efeito `morte` ou por probabilidade baseada em idade e saúde).
6. Registrar no histórico da vida (linha do tempo).

## Testes obrigatórios
- Soma das chances de cada escolha = 1.
- IDs únicos, atributos válidos, flags usadas existem em algum efeito.
- Mesma seed gera a mesma vida.
- Evento `unico` nunca repete.
- Atributos ficam entre 0 e 100.

## Conteúdo inicial
Meta do M1: 30 eventos originais cobrindo cada estágio de vida. Escrever em tom ácido e curto (até 280 caracteres no texto, até 60 no rótulo da escolha).
