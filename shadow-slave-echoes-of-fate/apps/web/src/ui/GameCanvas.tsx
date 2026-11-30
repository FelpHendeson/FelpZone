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
    const el = host.current;
    if (!el) return;
    // Só cria o Phaser com o contêiner visível: WebGL com canvas 0×0 falha no boot (aba oculta/em segundo plano).
    let cleanup: (() => void) | null = null;
    const boot = () => { cleanup = startGame(el, runtime, quality); };
    if (el.clientWidth > 0 && el.clientHeight > 0) boot();
    const ro = new ResizeObserver(() => { if (!cleanup && el.clientWidth > 0 && el.clientHeight > 0) boot(); });
    ro.observe(el);
    return () => { ro.disconnect(); cleanup?.(); };
  }, [runtime, quality]);
  return <div className="game-canvas" ref={host} aria-label="Mundo do jogo" />;
}

/** Cria o jogo Phaser no contêiner já dimensionado; retorna a limpeza. */
function startGame(hostEl: HTMLDivElement, runtime: GameRuntime, quality: 'low' | 'high'): () => void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: hostEl,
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
  // F4.5: Scale.RESIZE não acompanhava rotação/redimensionamento a tempo (canvas ficava com o tamanho da
  // orientação anterior → faixa sem render). Força a leitura do contêiner após o layout do navegador.
  let raf = 0;
  const refresh = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { game.scale.refresh(); raf = requestAnimationFrame(() => game.scale.refresh()); }); };
  window.addEventListener('resize', refresh);
  window.addEventListener('orientationchange', refresh);
  window.visualViewport?.addEventListener('resize', refresh);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(refresh) : null;
  ro?.observe(hostEl);
  // Handle de diagnóstico: somente com ?debug=1 ou "Diagnóstico" ligado em Configurações.
  // Expõe leitura de estado e pathfinding para QA/E2E; jogo single-player sem servidor.
  const w = window as unknown as { __eof?: unknown };
  if (debugEnabled(runtime)) w.__eof = { runtime, game, debug: { findPathLocal, mapRoute, exitCenter } };
  return () => {
    cancelAnimationFrame(raf); ro?.disconnect();
    window.removeEventListener('resize', refresh); window.removeEventListener('orientationchange', refresh); window.visualViewport?.removeEventListener('resize', refresh);
    game.destroy(true); if (w.__eof) delete w.__eof;
  };
}
