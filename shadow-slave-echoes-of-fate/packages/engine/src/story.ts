import type { GameState } from './types';

/**
 * F5.2 — fio pessoal da trajetória [O]. As experiências escolhidas na criação definem quem o personagem deixou do lado
 * de fora da triagem. Esse vínculo aparece na abertura, no bilhete da clínica, na lembrança do abrigo e na conclusão; é
 * também a voz que o Defeito "Vozes que se Apagam" apaga primeiro. Só texto: nenhum vínculo muda regras de combate.
 */
export interface Bond {
  id: string;
  /** nome próprio, usado em frases */
  name: string;
  /** "seu irmão mais novo" etc. */
  who: string;
  /** abertura: última imagem antes de apagar */
  seen: string;
  /** bilhete deixado na clínica */
  letter: string[];
  /** lembrança no abrigo da Bacia */
  memory: string;
  /** como o Defeito descreve a voz perdida */
  voice: string;
}

const BONDS: Record<string, Bond> = {
  exp_irmaos: {
    id: 'nico', name: 'Nico', who: 'seu irmão mais novo',
    seen: 'A última coisa que você viu antes de apagar foi Nico do lado de fora do vidro, segurando a sua ração da semana.',
    letter: ['Disseram que você tá dormindo de propósito. Eu sei que não.', 'Guardei a sua ração de quinta. Se demorar, eu como. Então não demora.', '— Nico'],
    memory: 'No silêncio do abrigo, você lembra de Nico contando as rações em voz alta, errando sempre o mesmo número.',
    voice: 'a voz de Nico',
  },
  exp_promessa: {
    id: 'rena', name: 'Rena', who: 'a amiga a quem você prometeu voltar',
    seen: 'Antes de apagar, você ainda viu Rena no portão da triagem, de braços cruzados, como quem cobra uma dívida.',
    letter: ['Você prometeu uma vez e cumpriu. Isso é um costume agora.', 'Não me faz ser a primeira pessoa que você decepciona.', '— Rena'],
    memory: 'No silêncio do abrigo, você ouve de novo Rena dizendo "promessa não tem prazo", do jeito irritado dela.',
    voice: 'a voz de Rena',
  },
  exp_arquivo: {
    id: 'aurelio', name: 'Aurélio', who: 'o velho arquivista do terminal',
    seen: 'A última coisa que você viu antes de apagar foi Aurélio, do arquivo do terminal, discutindo com a enfermeira para deixar você um caderno.',
    letter: ['Anote o que vir. Tudo. Do outro lado, a memória mente mais rápido que aqui.', 'Quem volta sem registro volta pela metade.', '— Aurélio, arquivo do terminal'],
    memory: 'No silêncio do abrigo, você lembra de Aurélio lendo registros velhos em voz baixa, como quem reza.',
    voice: 'a voz de Aurélio',
  },
  exp_enchente: {
    id: 'tula', name: 'Tula', who: 'a balseira que te esperou na outra margem',
    seen: 'Antes de apagar, você ainda viu Tula, a balseira, parada na rua como naquela noite da enchente: esperando você atravessar.',
    letter: ['Da outra vez você atravessou sozinho(a) e eu esperei na margem.', 'Faço igual. Atravessa.', '— Tula'],
    memory: 'No silêncio do abrigo, você lembra da voz de Tula gritando o seu nome por cima da água, naquela noite.',
    voice: 'a voz de Tula',
  },
  exp_telhados: {
    id: 'pipo', name: 'Pipo', who: 'o menino que corria pelos telhados com você',
    seen: 'A última coisa que você viu antes de apagar foi Pipo pendurado na calha do outro lado da rua, acenando como se fosse uma corrida.',
    letter: ['Ganhei de você no telhado da caixa d’água. Não vale, você tava com febre.', 'Volta pra revanche.', '— Pipo'],
    memory: 'No silêncio do abrigo, você lembra de Pipo rindo alto demais no meio da noite, lá no alto das caixas d’água.',
    voice: 'a voz de Pipo',
  },
  exp_silencio: {
    id: 'mara', name: 'Mara', who: 'a mulher que guardava o seu lugar na fila',
    seen: 'Antes de apagar, você ainda viu Mara, da fila de ração, segurando o seu lugar como fazia todo dia.',
    letter: ['Seu lugar na fila tá guardado. Ninguém passa na sua frente.', 'Mas eu não seguro pra sempre.', '— Mara'],
    memory: 'No silêncio do abrigo, você lembra de Mara sussurrando "agora, vai" quando a fila andava.',
    voice: 'a voz de Mara',
  },
};

const ORDER = ['exp_irmaos', 'exp_promessa', 'exp_enchente', 'exp_telhados', 'exp_arquivo', 'exp_silencio'];

/** Vínculo a partir das experiências (pura; usada também na tela de criação). */
export function bondForExperiences(exp: readonly string[]): Bond {
  const id = ORDER.find((e) => exp.includes(e)) ?? 'exp_silencio';
  return BONDS[id]!;
}

/** Vínculo principal: a primeira experiência escolhida que tem um vínculo (ordem estável). */
export function bondOf(state: GameState): Bond {
  return bondForExperiences(state.character?.experiences ?? []);
}

/** Vozes que o Defeito pode apagar, a do vínculo principal primeiro. */
export function bondVoices(state: GameState): string[] {
  const first = bondOf(state).voice;
  const exp = state.character?.experiences ?? [];
  const others = ORDER.filter((e) => exp.includes(e)).map((e) => BONDS[e]!.voice).filter((v) => v !== first);
  return [first, ...others, 'a voz de quem cuidou de você no abrigo'];
}

const NAMES: Record<string, string> = { iara: 'Iara', neral: 'Neral', tovin: 'Tovin', sela: 'Sela' };

/**
 * Pedra da Vigília no Campo das Torres [C: Pesadelos são reconstruções da história do Reino dos Sonhos · O: este registro].
 * Mostra o curso histórico (ninguém saiu) e o contrasta com o que o jogador fez na prova.
 */
export function memorialLines(state: GameState): string[] {
  const lines = [
    'Uma pedra de Veyr, comida pelo sal. As letras ainda estão fundas:',
    '"Vigília da Cisterna. Selada na noite dos três toques, por ordem do capitão. Iara, da água. Neral, da muralha. Tovin, aprendiz. Uma refugiada sem nome. Ninguém atravessou o portão."',
  ];
  const ev = state.evaluation;
  const saved = (ev?.survivors ?? []).map((id) => NAMES[id] ?? id);
  if (!ev) lines.push('Você nunca esteve lá. Mesmo assim, os nomes parecem conhecidos.');
  else if (saved.length > 0) lines.push(`Na sua prova, ${saved.join(', ')} ${saved.length > 1 ? 'saíram' : 'saiu'} viv${saved.length > 1 ? 'os' : 'o(a)'}. Aqui, a pedra diz outra coisa. O Feitiço reconstruiu aquela noite; o passado de verdade continua o mesmo.`);
  else lines.push('A pedra confirma o que você viu lá dentro: ninguém saiu. Só você, e só porque a prova acabou.');
  return lines;
}
