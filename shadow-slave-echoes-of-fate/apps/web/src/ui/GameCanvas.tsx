import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { WorldScene } from '../runtime/WorldScene';
import type { GameRuntime } from '../runtime/GameRuntime';
import { exitCenter, findPathLocal, mapRoute } from '@eof/engine';

export function debugEnabled(runtime: GameRuntime): boolean {
  return new URLSearchParams(window.location.search).has('debug') || runtime.settings.diagnostics;
}

/** Phaser renderiza o mundo; WebGL com fallback Canvas, DPR limitado a 2 (doc 23). */
export function GameCanvas({ runtime, quality }: { runtime: GameRuntime; quality: 'low' | 'high' }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: host.current,
      backgroundColor: '#101219',
      pixelArt: false,
      antialias: true,
      resolution: quality === 'low' ? 1 : dpr,
      fps: { target: 60, forceSetTimeOut: false },
      scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
      input: { touch: true, mouse: true, gamepad: false, keyboard: false },
      disableContextMenu: true,
      banner: false,
      render: { powerPreference: 'high-performance', roundPixels: false },
      scene: [],
    } as Phaser.Types.Core.GameConfig);
    game.scene.add('world', WorldScene, true, { runtime });
    // Handle de diagnóstico: somente com ?debug=1 ou "Diagnóstico" ligado em Configurações.
    // Expõe leitura de estado e pathfinding para QA/E2E; jogo single-player sem servidor.
    const w = window as unknown as { __eof?: unknown };
    if (debugEnabled(runtime)) w.__eof = { runtime, game, debug: { findPathLocal, mapRoute, exitCenter } };
    return () => { game.destroy(true); if (w.__eof) delete w.__eof; };
  }, [runtime, quality]);
  return <div className="game-canvas" ref={host} aria-label="Mundo do jogo" />;
}
