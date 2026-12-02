/**
 * @eof/visual — arte 100% procedural (Canvas 2D + Phaser), original do projeto.
 * Ver docs/14-arte.md e docs/22-visual-procedural.md.
 */
export type { Quality, Realm } from './textures';
export { registerTextures, tileKey, objectKey } from './textures';
export { HumanRig } from './human';
export { CrawlerRig } from './crawler';
export { BellRig } from './bell';
export { PixelHumanRig, receitaFor, ensurePixelCharacter, PIXEL_SCALE } from './pixel/echoes';
export { PixelCreatureRig, ensureCreatureSheet } from './pixel/creatures';
export type { IconId } from './icons';
export { iconDataUrl, portraitDataUrl } from './icons';
export { ASSET_MANIFEST } from './manifest';
export { PAL, PALN } from './palette';
