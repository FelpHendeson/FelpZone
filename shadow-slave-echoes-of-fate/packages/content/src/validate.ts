/**
 * Validação estrutural e referencial do conteúdo (TDD-04 / QA-11).
 * Complementa o JSON Schema (validado em scripts/validate-content.ts com Ajv 2020-12).
 * Sem eval; somente checagens tipadas. Cada problema traz o caminho JSON.
 */
export interface ValidationIssue { path: string; message: string }

type Json = unknown;

const isObj = (v: Json): v is Record<string, Json> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: Json): v is string => typeof v === 'string' && v.length > 0;
const isInt = (v: Json): v is number => typeof v === 'number' && Number.isInteger(v);

const SOLID_OR_FLOOR = new Set(['#', '.', ',', '~', 'b', 'c', 't', 'o', 'G', 'P', 'R', 'r', 'H', '=', 'X', 'D']);
/** tiles onde um ator pode estar (spawns, passagens, saídas, objetos) */
const WALKABLE = new Set(['.', ',', 'r', 'H', '=']);
const HANDLED_KINDS = new Set(['poster', 'barrel', 'symptom_bed', 'clue', 'bed', 'item', 'grate', 'brazier', 'bell', 'gate', 'dossier', 'marker', 'shelter', 'gap', 'citadel_gate', 'gateway', 'pump', 'nightmare_exit', 'letter', 'memorial']);
const REALMS = new Set(['desperto', 'pesadelo', 'sonhos']);
export const KNOWN_ABILITY_EFFECTS = new Set([
  'salt_line', 'hear_the_line', 'salt_wall', 'sentinel_form', 'sworn_refuge',
  'fresh_tracks', 'old_tracks', 'swallow_sound', 'steal_voice',
]);
const KNOWN_FLAW_RULES = new Set(['block_direct_harm_to_guest', 'block_rest_with_bound_question', 'degrade_bond_on_deep_suppression']);
const KNOWN_EVENT_EFFECTS = new Set(['patrol', 'water_critical', 'creature_attack', 'structural_failure']);

export function validateContent(content: { catalog: Json; maps: Json; vigilia: Json; bacia?: Json }): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const err = (path: string, message: string) => issues.push({ path, message });
  const ids = new Map<string, string>();
  const claim = (id: Json, path: string) => {
    if (!isStr(id)) return err(path, 'id ausente ou inválido');
    const prev = ids.get(id);
    if (prev) err(path, `id duplicado "${id}" (já usado em ${prev})`);
    else ids.set(id, path);
  };

  const { catalog, maps, vigilia } = content;

  // ---------------- catalog
  if (!isObj(catalog)) { err('catalog', 'não é objeto'); return issues; }
  const flawIds = new Set<string>();
  const memoryIds = new Set<string>();
  const profileIds = new Set<string>();
  (Array.isArray(catalog.flaws) ? catalog.flaws : []).forEach((f, i) => {
    const p = `catalog.flaws[${i}]`;
    if (!isObj(f)) return err(p, 'não é objeto');
    claim(f.id, `${p}.id`);
    if (isStr(f.id)) flawIds.add(f.id);
    if (!isStr(f.rule) || !KNOWN_FLAW_RULES.has(f.rule)) err(`${p}.rule`, `handler de Defeito não registrado: ${String(f.rule)}`);
  });
  (Array.isArray(catalog.memories) ? catalog.memories : []).forEach((m, i) => {
    const p = `catalog.memories[${i}]`;
    if (!isObj(m)) return err(p, 'não é objeto');
    claim(m.id, `${p}.id`);
    if (isStr(m.id)) memoryIds.add(m.id);
    if (!isInt(m.rank) || m.rank < 1 || m.rank > 7) err(`${p}.rank`, 'rank fora de 1..7');
    if (!isInt(m.tier) || m.tier < 1 || m.tier > 7) err(`${p}.tier`, 'tier fora de 1..7');
  });
  (Array.isArray(catalog.combatProfiles) ? catalog.combatProfiles : []).forEach((c, i) => {
    const p = `catalog.combatProfiles[${i}]`;
    if (!isObj(c)) return err(p, 'não é objeto');
    claim(c.id, `${p}.id`);
    if (isStr(c.id)) profileIds.add(c.id);
    (Array.isArray(c.attacks) ? c.attacks : []).forEach((a, j) => {
      if (!isObj(a)) return err(`${p}.attacks[${j}]`, 'não é objeto');
      claim(a.id, `${p}.attacks[${j}].id`);
      for (const k of ['windupMs', 'activeMs', 'recoveryMs', 'reach', 'damage']) {
        if (typeof a[k] !== 'number' || (a[k] as number) < 0) err(`${p}.attacks[${j}].${k}`, 'número não negativo obrigatório');
      }
    });
  });
  (Array.isArray(catalog.aspects) ? catalog.aspects : []).forEach((a, i) => {
    const p = `catalog.aspects[${i}]`;
    if (!isObj(a)) return err(p, 'não é objeto');
    claim(a.id, `${p}.id`);
    if (!isStr(a.flawId) || !flawIds.has(a.flawId)) err(`${p}.flawId`, `Defeito inexistente: ${String(a.flawId)}`);
    if (!isInt(a.rank) || a.rank < 1 || a.rank > 7) err(`${p}.rank`, 'rank fora de 1..7');
    (Array.isArray(a.abilities) ? a.abilities : []).forEach((ab, j) => {
      if (!isObj(ab)) return err(`${p}.abilities[${j}]`, 'não é objeto');
      if (!isStr(ab.effect) || !KNOWN_ABILITY_EFFECTS.has(ab.effect)) err(`${p}.abilities[${j}].effect`, `handler não registrado: ${String(ab.effect)}`);
    });
  });
  (Array.isArray(catalog.creatures) ? catalog.creatures : []).forEach((c, i) => {
    const p = `catalog.creatures[${i}]`;
    if (!isObj(c)) return err(p, 'não é objeto');
    claim(c.id, `${p}.id`);
    if (!isStr(c.memoryId) || !memoryIds.has(c.memoryId)) err(`${p}.memoryId`, `Memória inexistente: ${String(c.memoryId)}`);
    if (!isStr(c.combatProfileId) || !profileIds.has(c.combatProfileId)) err(`${p}.combatProfileId`, `perfil inexistente: ${String(c.combatProfileId)}`);
    if (!isInt(c.cores) || c.cores < 1 || c.cores > 7) err(`${p}.cores`, 'Classe/núcleos fora de 1..7');
  });
  (Array.isArray(catalog.factions) ? catalog.factions : []).forEach((f, i) => { if (isObj(f)) claim(f.id, `catalog.factions[${i}].id`); });

  // ---------------- maps
  const mapIds = new Set<string>();
  const mapDefs = isObj(maps) && Array.isArray(maps.maps) ? maps.maps : [];
  if (mapDefs.length === 0) err('maps.maps', 'nenhum mapa');
  mapDefs.forEach((m, i) => {
    const p = `maps.maps[${i}]`;
    if (!isObj(m)) return err(p, 'não é objeto');
    claim(m.id, `${p}.id`);
    if (isStr(m.id)) mapIds.add(m.id);
    if (!isStr(m.realm) || !REALMS.has(m.realm)) err(`${p}.realm`, `plano desconhecido: ${String(m.realm)}`);
    if (m.sight !== undefined && (typeof m.sight !== 'number' || m.sight < 96)) err(`${p}.sight`, 'alcance de visão deve ser número ≥ 96');
  });
  mapDefs.forEach((m, i) => {
    const p = `maps.maps[${i}]`;
    if (!isObj(m)) return;
    const tiles = Array.isArray(m.tiles) ? (m.tiles as Json[]) : [];
    const width = typeof tiles[0] === 'string' ? (tiles[0] as string).length : 0;
    tiles.forEach((row, y) => {
      if (typeof row !== 'string') return err(`${p}.tiles[${y}]`, 'linha não é string');
      if (row.length !== width) err(`${p}.tiles[${y}]`, `largura ${row.length} ≠ ${width}`);
      for (const ch of row) if (!SOLID_OR_FLOOR.has(ch)) err(`${p}.tiles[${y}]`, `tile desconhecido "${ch}"`);
    });
    const spawns = isObj(m.spawns) ? m.spawns : {};
    for (const [k, v] of Object.entries(spawns)) {
      if (!Array.isArray(v) || v.length !== 2 || !isInt(v[0]) || !isInt(v[1])) { err(`${p}.spawns.${k}`, 'coordenada inválida'); continue; }
      const ch = (tiles[v[1]] as string | undefined)?.[v[0]];
      if (!WALKABLE.has(String(ch))) err(`${p}.spawns.${k}`, `spawn em tile não caminhável "${String(ch)}"`);
    }
    if (m.passages !== undefined && !Array.isArray(m.passages)) err(`${p}.passages`, 'não é lista');
    (Array.isArray(m.passages) ? m.passages : []).forEach((ps, j) => {
      const pp = `${p}.passages[${j}]`;
      if (!isObj(ps)) return err(pp, 'não é objeto');
      claim(ps.id, `${pp}.id`);
      if (!isStr(ps.name)) err(`${pp}.name`, 'nome ausente');
      if (![ps.x, ps.y, ps.w, ps.h].every(isInt) || (ps.w as number) < 1 || (ps.h as number) < 1) return err(pp, 'retângulo inválido');
      for (let y = ps.y as number; y < (ps.y as number) + (ps.h as number); y++) {
        for (let x = ps.x as number; x < (ps.x as number) + (ps.w as number); x++) {
          const ch = (tiles[y] as string | undefined)?.[x];
          if (!WALKABLE.has(String(ch))) err(pp, `passagem sobre tile não caminhável "${String(ch)}" em ${x},${y}`);
        }
      }
    });
    (Array.isArray(m.exits) ? m.exits : []).forEach((e, j) => {
      const ep = `${p}.exits[${j}]`;
      if (!isObj(e)) return err(ep, 'não é objeto');
      claim(e.id, `${ep}.id`);
      if (!isStr(e.to) || !mapIds.has(e.to)) return err(`${ep}.to`, `mapa inexistente: ${String(e.to)}`);
      const target = mapDefs.find((x) => isObj(x) && x.id === e.to) as Record<string, Json> | undefined;
      const tSpawns = target && isObj(target.spawns) ? target.spawns : {};
      if (!isStr(e.spawn) || !(e.spawn in tSpawns)) err(`${ep}.spawn`, `spawn inexistente em ${String(e.to)}: ${String(e.spawn)}`);
      if (e.requiresFlag !== undefined && !isStr(e.requiresFlag)) err(`${ep}.requiresFlag`, 'flag inválida');
    });
  });

  // ---------------- vigilia + bacia (F5): mesma forma — itens, pistas, objetos e NPCs
  if (!isObj(vigilia)) { err('vigilia', 'não é objeto'); return issues; }
  const itemIds = new Set<string>();
  const clueIds = new Set<string>();
  const packs: [string, Record<string, Json>][] = [['vigilia', vigilia]];
  if (content.bacia !== undefined) {
    if (isObj(content.bacia)) packs.push(['bacia', content.bacia]);
    else err('bacia', 'não é objeto');
  }
  const tileOf = (mapId: Json, x: Json, y: Json): string | undefined => {
    const md = mapDefs.find((m) => isObj(m) && m.id === mapId) as Record<string, Json> | undefined;
    return isInt(x) && isInt(y) ? ((md?.tiles as string[] | undefined)?.[y])?.[x] : undefined;
  };
  for (const [name, pack] of packs) {
    (Array.isArray(pack.items) ? pack.items : []).forEach((it, i) => {
      if (!isObj(it)) return err(`${name}.items[${i}]`, 'não é objeto');
      claim(it.id, `${name}.items[${i}].id`);
      if (isStr(it.id)) itemIds.add(it.id);
    });
    (Array.isArray(pack.clues) ? pack.clues : []).forEach((c, i) => {
      if (!isObj(c)) return err(`${name}.clues[${i}]`, 'não é objeto');
      claim(c.id, `${name}.clues[${i}].id`);
      if (isStr(c.id)) clueIds.add(c.id);
    });
  }
  for (const [name, pack] of packs) {
    (Array.isArray(pack.objects) ? pack.objects : []).forEach((o, i) => {
      const p = `${name}.objects[${i}]`;
      if (!isObj(o)) return err(p, 'não é objeto');
      claim(o.id, `${p}.id`);
      if (!isStr(o.map) || !mapIds.has(o.map)) err(`${p}.map`, `mapa inexistente: ${String(o.map)}`);
      if (!isStr(o.kind) || !HANDLED_KINDS.has(o.kind)) err(`${p}.kind`, `tipo sem handler: ${String(o.kind)}`);
      if (o.kind === 'clue' && (!isStr(o.clue) || !clueIds.has(o.clue))) err(`${p}.clue`, `pista inexistente: ${String(o.clue)}`);
      if (o.kind === 'item' && (!isStr(o.item) || !itemIds.has(o.item))) err(`${p}.item`, `item inexistente: ${String(o.item)}`);
      if (o.kind === 'barrel' && (!isInt(o.stock) || o.stock < 0)) err(`${p}.stock`, 'estoque deve ser inteiro ≥ 0');
      if (!isInt(o.x) || !isInt(o.y)) err(p, 'coordenadas inválidas');
      // F5: objetos novos ficam em piso alcançável (exceto o vão e o portão, que ocupam o próprio obstáculo)
      else if (name === 'bacia' && o.kind !== 'gap' && o.kind !== 'citadel_gate' && !WALKABLE.has(String(tileOf(o.map, o.x, o.y)))) {
        err(p, `objeto sobre tile não caminhável "${String(tileOf(o.map, o.x, o.y))}"`);
      }
    });
    (Array.isArray(pack.npcs) ? pack.npcs : []).forEach((n, i) => {
      const p = `${name}.npcs[${i}]`;
      if (!isObj(n)) return err(p, 'não é objeto');
      claim(n.id, `${p}.id`);
      if (!isStr(n.map) || !mapIds.has(n.map)) err(`${p}.map`, `mapa inexistente: ${String(n.map)}`);
      if (typeof n.trust !== 'number' || n.trust < -100 || n.trust > 100) err(`${p}.trust`, 'confiança fora de -100..100');
    });
  }

  // nightmares
  (Array.isArray(catalog.nightmares) ? catalog.nightmares : []).forEach((nm, i) => {
    const p = `catalog.nightmares[${i}]`;
    if (!isObj(nm)) return err(p, 'não é objeto');
    claim(nm.id, `${p}.id`);
    (Array.isArray(nm.locations) ? nm.locations : []).forEach((l, j) => {
      if (!isStr(l) || !mapIds.has(l)) err(`${p}.locations[${j}]`, `local sem mapa: ${String(l)}`);
    });
    let last = -1;
    (Array.isArray(nm.events) ? nm.events : []).forEach((e, j) => {
      if (!isObj(e)) return err(`${p}.events[${j}]`, 'não é objeto');
      claim(e.id, `${p}.events[${j}].id`);
      if (!isStr(e.effect) || !KNOWN_EVENT_EFFECTS.has(e.effect)) err(`${p}.events[${j}].effect`, `efeito sem handler: ${String(e.effect)}`);
      if (typeof e.atScenarioMinute !== 'number' || e.atScenarioMinute < last) err(`${p}.events[${j}].atScenarioMinute`, 'eventos fora de ordem');
      else last = e.atScenarioMinute;
    });
  });

  return issues;
}
