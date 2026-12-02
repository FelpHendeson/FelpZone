import { describe, expect, it } from 'vitest';
import { ART, BANDAGE, ECO, GROUPS, KEY, POTION, SHARD, SWORD, hash } from './sprites.ts';

describe('sprites', () => {
  it('as grades à mão têm 16 × 16', () => {
    for (const rows of [SWORD, POTION, SHARD, BANDAGE, KEY, ECO]) {
      expect(rows).toHaveLength(ART);
      for (const line of rows) expect(line).toHaveLength(ART);
    }
  });

  it('o ruído é determinístico e fica em [0, 1)', () => {
    for (let i = 0; i < 200; i++) {
      const v = hash(i, i * 3, 7);
      expect(v).toBe(hash(i, i * 3, 7));
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('todo desenho fica dentro do quadro e pinta algo', () => {
    for (const sprite of GROUPS.flatMap((g) => g.sprites)) {
      let pintados = 0;
      sprite.draw((x, y, color) => {
        if (!color) return;
        pintados++;
        expect(x >= 0 && x < (sprite.w ?? ART) && y >= 0 && y < (sprite.h ?? ART), `${sprite.label} em ${x},${y}`).toBe(true);
      });
      expect(pintados, sprite.label).toBeGreaterThan(0);
    }
  });
});
