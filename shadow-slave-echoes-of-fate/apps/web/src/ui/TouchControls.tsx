import { useEffect, useRef, useState, type CSSProperties, type RefObject, type PointerEvent as RPointerEvent } from 'react';
import { LIVE_PHASES, type ActionButton, type PlayerView } from '@eof/engine';
import type { GameRuntime } from '../runtime/GameRuntime';
import { isTouchDevice, type Settings } from '../runtime/settings';

type AimAction = 'attackLight' | 'attackHeavy' | 'skill1' | 'skill2';
type Glyph = 'sword' | 'heavy' | 'dodge' | 'shield' | 'skill' | 'run' | 'hand';

function CombatIcon({ glyph }: { glyph: Glyph }) {
  const paths: Record<Glyph, string> = {
    sword: 'M5 19 19 5M12 5h7v7M4 15l5 5M4 20l2-2',
    heavy: 'm5 20 9-9m-3-6 3-3 8 8-3 3zM3 16l5 5',
    dodge: 'm4 8 7-4-2 7 7 2-7 7m7-14 4-2m-1 7 3-1',
    shield: 'M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6zM12 7v9',
    skill: 'm12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
    run: 'm14 5 2 1m-8 4 4-3 3 5 5 1m-9-3-2 6-5 4m7-5 5 2 1 5',
    hand: 'M8 13V5a2 2 0 0 1 4 0v7-3a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v5l-4 5H9l-6-7a2 2 0 0 1 3-2z',
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={paths[glyph]} /></svg>;
}

/** Two thumbs: left locomotion, right attack-and-aim with independently owned pointers. */
export function TouchControls({ runtime, settings, view }: { runtime: GameRuntime; settings: Settings; view: PlayerView }) {
  const [detected, setDetected] = useState(isTouchDevice);
  const [layout, setLayout] = useState(0);
  const cancel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onTouch = (e: PointerEvent) => { if (e.pointerType === 'touch') setDetected(true); };
    const reset = () => { runtime.input.clear(); setLayout((n) => n + 1); };
    window.addEventListener('pointerdown', onTouch); window.addEventListener('resize', reset); window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('pointerdown', onTouch); window.removeEventListener('resize', reset); window.removeEventListener('blur', reset);
      runtime.input.clear();
    };
  }, [runtime]);
  const visible = settings.touchControls === 'on' || (settings.touchControls === 'auto' && detected);
  const blocked = !visible || !!view.modal || !LIVE_PHASES.includes(view.phase);
  useEffect(() => { if (blocked) runtime.input.clear(); }, [blocked, runtime]);
  if (blocked) return null;
  const t = runtime.input.touch;
  return (
    <div key={`${layout}-${settings.leftHanded}`} className={`touch combat-touch ${settings.leftHanded ? 'mirrored' : ''}`} aria-label="Controles de toque">
      <MoveStick runtime={runtime} />
      <button className={`tbtn sprint-btn ${t.sprintToggle ? 'on' : ''}`} aria-label="Correr" aria-pressed={t.sprintToggle}
        onClick={(e) => { t.sprintToggle = !t.sprintToggle; runtime.input.lastDevice = 'touch'; e.currentTarget.classList.toggle('on', t.sprintToggle); }}>
        <CombatIcon glyph="run" /><span>Correr</span>
      </button>
      <div className="combat-hub" aria-label="Ações de combate">
        <AimButton runtime={runtime} action="attackLight" label="Atacar" glyph="sword" className="basic-attack" cancel={cancel} />
        <AimButton runtime={runtime} action="attackHeavy" label="Pesado" glyph="heavy" className="heavy-attack" cancel={cancel} />
        <ActionButtonView runtime={runtime} action="dodge" label="Esquiva" glyph="dodge" className="dodge-btn" />
        <ActionButtonView runtime={runtime} action="block" label="Bloquear" glyph="shield" className="block-btn" hold />
        {view.ability && <AimButton runtime={runtime} action="skill1" label="Habilidade" visibleLabel={view.ability.name} glyph="skill" className="skill-btn" cancel={cancel}
          cooldown={view.ability.cooldownRatio} detail={`${view.ability.name}: ${view.ability.hint}. Solte para usar; arraste até Cancelar para desistir.`} />}
        {view.ability2 && <AimButton runtime={runtime} action="skill2" label="Desperto" visibleLabel={view.ability2.name} glyph="skill" className="skill2-btn" cancel={cancel}
          cooldown={view.ability2.affordable ? view.ability2.cooldownRatio : 1}
          detail={`${view.ability2.name}: custa ${view.ability2.cost} de essência; ${view.ability2.affordable ? view.ability2.hint : 'essência insuficiente'}. Solte para usar; arraste até Cancelar para desistir.`} />}
        <div ref={cancel} className="aim-cancel" aria-hidden><b>×</b><span>Cancelar</span></div>
      </div>
      {view.interactPrompt && <ActionButtonView runtime={runtime} action="interact" label="Interagir" glyph="hand" className="interact-btn" detail={view.interactPrompt.label} />}
      <span className="touch-guide" aria-hidden>Segure e arraste para mirar</span>
    </div>
  );
}

function AimButton({ runtime, action, label, visibleLabel, glyph, className, cancel, cooldown = 0, detail }: {
  runtime: GameRuntime; action: AimAction; label: string; glyph: Glyph; className: string; cancel: RefObject<HTMLDivElement | null>;
  cooldown?: number; detail?: string; visibleLabel?: string;
}) {
  const pointer = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0, radius: 1 });
  const cancelled = useRef(false);
  const knob = useRef<HTMLSpanElement>(null);
  const t = runtime.input.touch;
  const finish = (e: RPointerEvent<HTMLButtonElement>, commit: boolean) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    // A late pointerup after blur must never resurrect an action.
    if (t.aimAction === action) {
      if (commit && !cancelled.current && action !== 'attackLight') t.pressedQueue.push(action);
      t.aimCommit = commit && !cancelled.current;
      t.held.delete(action); t.aimAction = null; t.aiming = false; t.aimCancelled = false;
    }
    if (knob.current) knob.current.style.transform = '';
    e.currentTarget.classList.remove('engaged', 'cancelled');
    e.currentTarget.closest('.combat-hub')?.classList.remove('aiming', 'cancelling');
  };
  const move = (e: RPointerEvent<HTMLButtonElement>) => {
    if (pointer.current !== e.pointerId || t.aimAction !== action) return;
    const r = cancel.current?.getBoundingClientRect();
    cancelled.current = !!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    t.aimCancelled = cancelled.current;
    const dx = e.clientX - origin.current.x; const dy = e.clientY - origin.current.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 8) { t.manualAim = true; t.aimX = dx / distance; t.aimY = dy / distance; }
    t.aiming = !cancelled.current;
    if (action === 'attackLight') { if (cancelled.current) t.held.delete(action); else t.held.add(action); }
    const f = Math.min(distance, origin.current.radius) / (distance || 1);
    if (knob.current) knob.current.style.transform = `translate(${dx * f}px, ${dy * f}px)`;
    e.currentTarget.classList.toggle('cancelled', cancelled.current);
    e.currentTarget.closest('.combat-hub')?.classList.toggle('cancelling', cancelled.current);
  };
  return (
    <button className={`tbtn aim-button ${className} ${cooldown > 0 ? 'cooling' : ''}`} aria-label={label}
      style={cooldown > 0 ? ({ '--cd': cooldown } as CSSProperties) : undefined}
      aria-description={detail ?? (action === 'attackLight' ? 'Toque para golpear. Segure e arraste para mirar e repetir. Arraste até Cancelar para parar.' : 'Arraste para mirar e solte para usar. Arraste até Cancelar para desistir.')}
      onPointerDown={(e) => {
        if (e.button !== 0 || pointer.current !== null || t.aimAction) return;
        e.preventDefault(); pointer.current = e.pointerId; cancelled.current = false;
        const r = e.currentTarget.getBoundingClientRect();
        origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, radius: r.width * 0.34 };
        t.aimAction = action; t.aimCancelled = false; t.aiming = true; t.manualAim = false; t.aimCommit = false;
        t.aimX = runtime.view.player.fx; t.aimY = runtime.view.player.fy; runtime.input.lastDevice = 'touch';
        if (action === 'attackLight') { t.pressedQueue.push(action); t.held.add(action); }
        safeCapture(e.currentTarget, e.pointerId); e.currentTarget.classList.add('engaged');
        e.currentTarget.closest('.combat-hub')?.classList.add('aiming'); move(e);
      }} onPointerMove={move}
      onPointerUp={(e) => finish(e, true)} onPointerCancel={(e) => finish(e, false)} onLostPointerCapture={(e) => finish(e, false)}
      onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); }}
      onClick={(e) => { if (e.detail === 0) t.pressedQueue.push(action); }} onContextMenu={(e) => e.preventDefault()}>
      {cooldown > 0 && <span className="cd-sweep" aria-hidden />}
      <span className="aim-ring" aria-hidden /><span className="aim-knob" ref={knob}><CombatIcon glyph={glyph} /></span>
      <span className="action-label">{visibleLabel ?? label}</span>
    </button>
  );
}

function ActionButtonView({ runtime, action, label, glyph, className, hold, detail }: {
  runtime: GameRuntime; action: ActionButton; label: string; glyph: Glyph; className: string; hold?: boolean; detail?: string;
}) {
  const pointer = useRef<number | null>(null);
  const release = (e: RPointerEvent<HTMLButtonElement>) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null; runtime.input.touch.held.delete(action); e.currentTarget.classList.remove('engaged');
  };
  return <button className={`tbtn ${className}`} aria-label={label}
    onPointerDown={(e) => {
      if (e.button !== 0 || pointer.current !== null) return;
      e.preventDefault(); pointer.current = e.pointerId; runtime.input.lastDevice = 'touch';
      runtime.input.touch.pressedQueue.push(action); if (hold) runtime.input.touch.held.add(action);
      safeCapture(e.currentTarget, e.pointerId); e.currentTarget.classList.add('engaged');
    }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
    onKeyDown={(e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.stopPropagation();
      if (hold) { runtime.input.lastDevice = 'touch'; runtime.input.touch.held.add(action); }
    }}
    onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.stopPropagation(); if (hold) runtime.input.touch.held.delete(action); } }}
    onClick={(e) => { if (e.detail === 0) runtime.input.touch.pressedQueue.push(action); }}
    onContextMenu={(e) => e.preventDefault()} aria-description={detail}><CombatIcon glyph={glyph} /><span>{label}{detail && <em>{detail}</em>}</span></button>;
}

function MoveStick({ runtime }: { runtime: GameRuntime }) {
  const knob = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0, radius: 1 });
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (pointer.current !== e.pointerId) return;
    const dx = e.clientX - origin.current.x; const dy = e.clientY - origin.current.y;
    const distance = Math.hypot(dx, dy); const f = Math.min(distance, origin.current.radius) / (distance || 1);
    if (knob.current) knob.current.style.transform = `translate(calc(-50% + ${dx * f}px), calc(-50% + ${dy * f}px))`;
    const v = distance / origin.current.radius < runtime.settings.deadzone ? 0 : f / origin.current.radius;
    runtime.input.touch.moveX = dx * v; runtime.input.touch.moveY = dy * v; runtime.input.lastDevice = 'touch';
  };
  const end = (e: RPointerEvent<HTMLDivElement>) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null; runtime.input.touch.moveX = 0; runtime.input.touch.moveY = 0;
    if (knob.current) knob.current.style.transform = '';
    e.currentTarget.classList.remove('engaged');
  };
  return <div className="stick stick-move" role="application" aria-label="Mover"
    onPointerDown={(e) => {
      if (pointer.current !== null || e.button !== 0) return;
      e.preventDefault(); pointer.current = e.pointerId; const r = e.currentTarget.getBoundingClientRect();
      origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, radius: r.width * 0.34 };
      safeCapture(e.currentTarget, e.pointerId); e.currentTarget.classList.add('engaged'); move(e);
    }} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
    <i className="stick-cross" aria-hidden /><div className="knob" ref={knob} /><span className="move-label" aria-hidden>MOVER</span>
  </div>;
}

function safeCapture(el: Element, id: number): void {
  try { el.setPointerCapture(id); } catch { /* pointercancel/blur still clear input */ }
}
