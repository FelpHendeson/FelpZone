import { useEffect, useState } from 'react';
import type { GameRuntime } from '../runtime/GameRuntime';
import type { SpellMessage } from '../runtime/spell';

/** F5.2 — anúncios do Feitiço: pilha curta no topo, texto entre colchetes, some sozinha. Não captura toque. */
export function SpellFeed({ runtime }: { runtime: GameRuntime }) {
  const [items, setItems] = useState<(SpellMessage & { at: number })[]>([]);
  useEffect(() => {
    runtime.onSpell = (msgs) => setItems((cur) => [...cur, ...msgs.map((m) => ({ ...m, at: Date.now() }))].slice(-4));
    return () => { runtime.onSpell = null; };
  }, [runtime]);
  useEffect(() => {
    if (!items.length) return;
    const t = setInterval(() => setItems((cur) => cur.filter((m) => Date.now() - m.at < 5200)), 400);
    return () => clearInterval(t);
  }, [items.length]);
  if (!items.length) return null;
  return (
    <div className="spell-feed" role="status" aria-live="polite">
      {items.map((m) => <p key={m.id} className={`spell-msg tone-${m.tone}`}>[{m.text}]</p>)}
    </div>
  );
}
