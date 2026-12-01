import { useEffect, type RefObject } from 'react';

/**
 * Navegação de menus por gamepad (D-pad/analógico + A/B) sobre elementos [data-nav].
 * Ativa somente quando há menu/diálogo aberto; teclado usa Tab/Enter nativos.
 */
export function useMenuNav(root: RefObject<HTMLElement | null>, active: boolean): void {
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let prev: boolean[] = [];
    let primed = false;
    let lastAxis = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const gp = Array.from(navigator.getGamepads?.() ?? []).find((g) => g && g.connected);
      if (!gp || !root.current) return;
      // O A que abriu a conversa não deve escolher também a primeira resposta.
      if (!primed) { prev = gp.buttons.map((b) => b.pressed); primed = true; }
      const dialogs = root.current.querySelectorAll<HTMLElement>('[role="dialog"]');
      const scope = dialogs[dialogs.length - 1] ?? root.current;
      const els = Array.from(scope.querySelectorAll<HTMLElement>('[data-nav]')).filter((e) => e.offsetParent !== null && !(e as HTMLButtonElement).disabled);
      if (els.length === 0) return;
      const i = els.indexOf(document.activeElement as HTMLElement);
      const down = (b: number) => (gp.buttons[b]?.pressed ?? false) && !prev[b];
      const ay = gp.axes[1] ?? 0;
      const now = performance.now();
      let move = 0;
      if (down(13) || (ay > 0.6 && now - lastAxis > 220)) move = 1;
      if (down(12) || (ay < -0.6 && now - lastAxis > 220)) move = -1;
      if (move) { lastAxis = now; els[(i + move + els.length) % els.length]?.focus(); }
      if (down(0)) (document.activeElement as HTMLElement | null)?.click();
      if (down(1)) {
        const back = els.find((e) => /voltar|continuar|fechar|encerrar conversa|×/i.test(e.textContent ?? '') || e.getAttribute('aria-label') === 'Fechar');
        back?.click();
      }
      if (i < 0 && els[0]) els[0].focus();
      prev = gp.buttons.map((b) => b.pressed);
    };
    const trapTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const dialogs = root.current?.querySelectorAll<HTMLElement>('[role="dialog"]');
      const dialog = dialogs?.[dialogs.length - 1];
      if (!dialog) return;
      const els = Array.from(dialog.querySelectorAll<HTMLElement>('button, input, select, textarea, [tabindex="0"]')).filter((el) => el.offsetParent !== null && !(el as HTMLButtonElement).disabled);
      if (!els.length) return;
      const first = els[0]!; const last = els[els.length - 1]!;
      if (!dialog.contains(document.activeElement) || (!e.shiftKey && document.activeElement === last) || (e.shiftKey && document.activeElement === first)) {
        e.preventDefault(); (e.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener('keydown', trapTab);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', trapTab); };
  }, [root, active]);
}
