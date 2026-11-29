import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { ActionButton, PlayerView } from '@eof/engine';
import type { GameRuntime } from '../runtime/GameRuntime';
import { isTouchDevice, type Settings } from '../runtime/settings';

/**
 * Overlay DOM touch: cada controle captura o próprio pointerId (multitouch real),
 * pointercancel/lostpointercapture zera o estado (sem input preso — QA-19).
 */
export function TouchControls({ runtime, settings, view }: { runtime: GameRuntime; settings: Settings; view: PlayerView }) {
  const [visible, setVisible] = useState(() => settings.touchControls === 'on' || (settings.touchControls === 'auto' && isTouchDevice()));
  useEffect(() => {
    if (settings.touchControls !== 'auto') { setVisible(settings.touchControls === 'on'); return; }
    const onTouch = (e: PointerEvent) => { if (e.pointerType === 'touch') setVisible(true); };
    window.addEventListener('pointerdown', onTouch);
    return () => window.removeEventListener('pointerdown', onTouch);
  }, [settings.touchControls]);
  if (!visible) return null;
  const t = runtime.input.touch;
  const awakened = view.phase === 'awakened';
  return (
    <div className={`touch ${settings.leftHanded ? 'mirrored' : ''}`} aria-label="Controles de toque">
      <Stick
        className="stick-move"
        label="Mover"
        onMove={(x, y) => { t.moveX = x; t.moveY = y; }}
        onEnd={() => { t.moveX = 0; t.moveY = 0; }}
      />
      <Stick
        className="stick-aim"
        label="Mirar"
        onMove={(x, y) => { t.aimX = x; t.aimY = y; t.aiming = Math.hypot(x, y) > 0.2; }}
        onEnd={() => { t.aiming = false; }}
      />
      <div className="touch-attack">
        <TBtn runtime={runtime} action="attackLight" label="Atacar" big />
      </div>
      <div className="touch-buttons">
        <TBtn runtime={runtime} action="attackHeavy" label="Pesado" />
        <TBtn runtime={runtime} action="dodge" label="Esquiva" />
        <TBtn runtime={runtime} action="block" label="Bloquear" hold />
        <button
          className={`tbtn ${t.sprintToggle ? 'on' : ''}`}
          aria-pressed={t.sprintToggle}
          onPointerDown={(e) => { e.preventDefault(); t.sprintToggle = !t.sprintToggle; e.currentTarget.classList.toggle('on', t.sprintToggle); }}
        >Correr</button>
        <TBtn runtime={runtime} action="interact" label="Interagir" />
        {awakened && <TBtn runtime={runtime} action="skill1" label="Habilidade" />}
      </div>
    </div>
  );
}

function TBtn({ runtime, action, label, hold, big }: { runtime: GameRuntime; action: ActionButton; label: string; hold?: boolean; big?: boolean }) {
  const t = runtime.input.touch;
  const release = () => { t.held.delete(action); };
  return (
    <button
      className={`tbtn ${big ? 'big' : ''}`}
      onPointerDown={(e: RPointerEvent<HTMLButtonElement>) => {
        e.preventDefault();
        safeCapture(e.currentTarget, e.pointerId);
        t.pressedQueue.push(action);
        if (hold) t.held.add(action);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
    >{label}</button>
  );
}

function Stick({ className, label, onMove, onEnd }: { className: string; label: string; onMove: (x: number, y: number) => void; onEnd: () => void }) {
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const active = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  const R = 52;
  const end = () => {
    active.current = null;
    if (knob.current) knob.current.style.transform = 'translate(-50%, -50%)';
    onEnd();
  };
  return (
    <div
      ref={base}
      className={`stick ${className}`}
      role="application"
      aria-label={label}
      onPointerDown={(e) => {
        if (active.current !== null) return;
        e.preventDefault();
        active.current = e.pointerId;
        safeCapture(e.currentTarget, e.pointerId);
        const r = e.currentTarget.getBoundingClientRect();
        origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        handle(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => { if (e.pointerId === active.current) handle(e.clientX, e.clientY); }}
      onPointerUp={(e) => { if (e.pointerId === active.current) end(); }}
      onPointerCancel={end}
      onLostPointerCapture={end}
    >
      <div className="knob" ref={knob} />
    </div>
  );
  function handle(cx: number, cy: number) {
    let dx = cx - origin.current.x;
    let dy = cy - origin.current.y;
    const m = Math.hypot(dx, dy);
    if (m > R) { dx = (dx / m) * R; dy = (dy / m) * R; }
    if (knob.current) knob.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    const nx = dx / R; const ny = dy / R;
    const mag = Math.hypot(nx, ny);
    if (mag < 0.15) onMove(0, 0); else onMove(nx, ny);
  }
}

/** Captura opcional: alguns navegadores lançam se o pointer já não estiver ativo. */
function safeCapture(el: Element, id: number): void {
  try { el.setPointerCapture(id); } catch { /* segue sem captura: pointerup/cancel ainda limpam */ }
}
