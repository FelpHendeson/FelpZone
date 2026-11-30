import { ICON_IDS } from './icons';
import { TELEGRAPH_LEN, TILE, allObjectKeys, allTileKeys } from './textures';

export const VISUAL_VERSION = '0.5.0';

export interface AssetEntry {
  id: string;
  type: string;
  origin: 'procedural';
  license: 'original-project';
  version: string;
  pivot: [number, number];
  size: [number, number];
}

const e = (id: string, type: string, pivot: [number, number], size: [number, number]): AssetEntry => ({
  id, type, origin: 'procedural', license: 'original-project', version: VISUAL_VERSION, pivot, size,
});

/** Tamanhos em unidades de mundo (tiles/objetos 1:1; partes de rig desenhadas a 2x). */
export const ASSET_MANIFEST: AssetEntry[] = [
  ...allTileKeys().map((k) => e(k, 'tile', [0.5, 0.5], [TILE, TILE])),
  ...allObjectKeys().map((k) => e(k, 'object', [0.5, 0.5], [TILE, TILE])),
  e('fx_flame', 'fx', [0.5, 0.9], [16, 22]),
  e('fx_telegraph', 'fx', [0, 0.5], [TELEGRAPH_LEN, 44]),
  e('fx_aura', 'fx', [0.5, 0.5], [48, 48]),
  e('rig_shadow', 'rig-base', [0.5, 0.5], [32, 20]),
  e('rig_ring_player', 'rig-base', [0.5, 0.5], [36, 24]),
  e('rig_ring_npc', 'rig-base', [0.5, 0.5], [36, 24]),
  e('rig_pipe', 'weapon', [6 / 52, 0.5], [26, 5]),
  e('rig_human', 'rig', [0.5, 0.5], [48, 48]),
  e('rig_crawler', 'rig', [0.5, 0.5], [40, 26]),
  e('rig_bell', 'rig', [0.5, 0.5], [44, 40]),
  e('fx_sweep', 'fx', [0.5, 0.5], [140, 140]),
  ...ICON_IDS.map((id) => e(`icon_${id}`, 'icon', [0.5, 0.5], [32, 32])),
  e('portrait_bust', 'portrait', [0.5, 0.5], [64, 64]),
];
