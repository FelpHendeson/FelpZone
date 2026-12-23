# Desenha as folhas dos monstros e dos chefes: X.png (4 quadros de passo) e X-atq.png (referência, preparo, golpe, volta).
# Todos olham para a direita. A medida que vale para a luta fica em SPLARG e SPALTU (js/mundo.js), não no desenho.
# As cores importam: SPCOR (js/mundo.js) troca faixas de matiz destas folhas para fazer os monstros da torre.
# Uso: python3 ferramentas/desenhar-monstros.py   (precisa do Pillow)
from pathlib import Path
from math import sin, cos, pi
from pecas import *
SAI = Path(__file__).resolve().parent.parent / 'sprites'
BR, VERM = '#ffffff', '#ff3b30'

# ---------- slime: gota de gelatina, com o miolo escuro e a borda de baixo iluminada ----------
def slime(w, h, W, H, incl=0, olho='aberto', boca=0, pulo=0, gotas=()):
    T = Tela(w, h); b = h-2-pulo; cx = w/2-.5; S = set()
    for y in range(H):  # y a partir do chão
        k = y/H; m = (W-1)/2*(1-k**2.4)**.5 if y > 1 else (W-1)/2+.5*(y == 0)
        o = incl*k**1.3; S |= {(x, b-y) for x in range(int(cx-m+round(o)+.5), int(cx+m+round(o)+.5)+1)}
    R = ['#1c6b34', '#37a043', '#62d14f', '#a6f072']
    L = tons(S, R, (cx+incl*.4, b-H*.42, W/2, H*.62), (-.5, .15, .8))
    for x, y in S:  # luz que atravessa a gelatina
        if y == b and (x-1, y) in S and (x+1, y) in S: L[x, y] = '#7be35c'
        if y == b-1 and L[x, y] == R[0]: L[x, y] = R[1]
    T.poe(L, '#0a2413'); ex, ey = round(cx+incl*(.6 if incl < 5 else .25)+W*.12), b-round(H*.5)
    hx, hy = round(cx+incl*.8-W*.24), b-round(H*.78); T.cor([(hx, hy), (hx+1, hy), (hx, hy+1), (hx+3, hy)], '#f4ffdc')
    for x, y in ((round(cx-W*.28), b-2), (round(cx-W*.08), b-3)): T.pinta([(x, y)], '#a6f072')
    for x in (ex, ex+4):
        if olho == 'aberto': T.cor([(x, ey), (x+1, ey), (x, ey+1), (x+1, ey+1), (x, ey+2), (x+1, ey+2)], '#08210f'); T.cor([(x, ey)], BR)
        else: T.cor([(x, ey+1), (x+1, ey+1)] + ([(x+(1 if x == ex else 0), ey)] if olho == 'bravo' else []), '#08210f')
    if olho == 'aberto': T.cor([(ex+2, ey+3), (ex+3, ey+3)], '#1c6b34')
    if boca: T.cor(elipse(ex+3, ey+4, 3.2, 2), '#5a1020'); T.cor(elipse(ex+3, ey+5, 1.8, .8), '#e8505b'); T.cor([(ex+1, ey+2), (ex+5, ey+2)], BR)
    for x, y in gotas: T.poe({(x, y): '#62d14f', (x+1, y): '#a6f072'}, '#0a2413')
    return T
def fazSlime():
    a = [slime(36, 18, 16, 12), slime(36, 18, 14, 14, 1), slime(36, 18, 16, 12, 1, pulo=1), slime(36, 18, 20, 9)]
    return a, [slime(36, 18, 16, 12), slime(36, 18, 21, 7, -3, 'fecha'), slime(36, 18, 18, 14, 8, 'bravo', 1, gotas=((5, 15), (8, 12))), slime(36, 18, 19, 10, 2)]

# ---------- morcego ----------
def morcego(fase, morde=0, dy=0, dx=0):
    T = Tela(30, 18); cx, cy = 15+dx, 9+dy; P = ['#3a1a5c', '#5a2a8a', '#8145b8']; M = ['#7a1f6b', '#b0368f', '#dd5fb0']
    # asas: ponta (x, y) e barra por fase: alta, meio, baixa, meio
    alto, baixo = [(-8, 1), (-3, 4), (4, 7), (-1, 5)][fase]
    for s, f in ((1, .82), (-1, 1)):  # a de trás (direita) é mais curta e escura
        px, py = cx+s*11*f, cy+alto; om = (cx+s*2, cy-1); cot = (cx+s*6*f, cy+alto*.75-2)
        A = poli(om, cot, (px, py), (px-s*1.5, py+4 if fase != 2 else py+1), (cx+s*7*f, cy+baixo-1), (cx+s*5*f, cy+baixo*.6), (cx+s*3, cy+3))
        T.poe({k: M[(1 if s < 0 else 0)+(1 if s < 0 and (k[0]-px)*s > -5 and k[1] < py+3 else 0)] for k in A})
        for q in ((px, py), (cx+s*7*f, cy+baixo-1)): T.pinta(linha(cot, q), P[1])
        T.pinta(linha(om, cot) + linha(cot, (px, py)), P[2] if s < 0 else P[1])
    T.poe(tons(elipse(cx, cy+1.5, 3.4, 4.2), P))
    for s in (-1, 1): T.poe({(cx+s*2, cy-5): P[1], (cx+s*2, cy-4): P[2] if s < 0 else P[1], (cx+s*2, cy-3): P[1], (cx+s*1, cy-3): '#dd5fb0'})
    T.poe(tons(elipse(cx+.5, cy-.5, 3.6, 2.9), P)); T.cor([(cx, cy-1), (cx+3, cy-1)], VERM); T.cor([(cx, cy-2), (cx+3, cy-2)], '#1c0a30')
    if morde: T.cor(elipse(cx+2, cy+2, 2, 1.2), '#4a0a1a'); T.cor([(cx+1, cy+1), (cx+3, cy+1), (cx+1, cy+2), (cx+3, cy+2)], BR)
    else: T.cor([(cx+1, cy+1), (cx+3, cy+1)], BR)
    T.cor([(cx-1, cy+6), (cx+1, cy+6)], PRETO); return T
def fazBat(): return [morcego(i, dy=[1, 0, -1, 0][i]) for i in range(4)], [morcego(1), morcego(0, dy=-0, dx=-2), morcego(2, 1, dx=3, dy=-1), morcego(1, dy=1)]

# ---------- lobo ----------
LB = ['#3d3850', '#5d5878', '#8a86a6', '#b9b6cc']; CR = ['#a59c98', '#d6cdc4', '#f5efe4']
def lobo(pern, tronco=0, cab=(0, 0), cauda=0, boca=0, w=46, h=21, ox=0):
    T = Tela(w, h); X = lambda x: x+ox+12; y0 = h-2; ty = y0-8+tronco
    def perna(a, j, pe, claro):  # quadril, joelho e pata
        R = LB[1:] if claro else LB[:3]; S = osso(a, j, 1.6 if claro else 1.3, 1) | osso(j, pe, .8)
        T.poe({k: R[1] if k[0] < (a[0]+pe[0])/2+1 else R[0] for k in S}); T.cor([(round(pe[0]), y0), (round(pe[0])+1, y0)] if pe[1] >= y0-1 else [(round(pe[0]), round(pe[1]))], CR[2 if claro else 0])
    tr1, fr1, tr2, fr2 = pern
    perna((X(5), ty+2), (X(4+tr2/2), ty+5), (X(5+tr2), y0-(1 if abs(tr2) > 4 else 0)), 0); perna((X(17), ty+2), (X(17+fr2/2), ty+5), (X(17+fr2), y0-(1 if abs(fr2) > 4 else 0)), 0)
    c = [(X(3), ty-1), (X(-1), ty-2-cauda), (X(-4), ty-3-cauda*2)]; S = osso(c[0], c[1], 1.2, 2) | osso(c[1], c[2], 2, .8)
    T.poe({k: (CR[2] if k[0] < X(-2) else LB[2] if k[1] < c[1][1] else LB[1]) for k in S})
    corpo = elipse(X(6), ty, 5, 3.6) | elipse(X(15), ty-.5, 5.2, 4.3) | poli((X(5), ty-3), (X(15), ty-4), (X(15), ty+2), (X(6), ty+2))
    L = tons(corpo, LB, (X(10), ty, 11, 4.6), (-.45, .1, .72))
    for k in corpo:
        if (k[0], k[1]+1) not in corpo and X(7) < k[0] < X(18): L[k] = CR[1]
    T.poe(L)
    perna((X(5), ty+1), (X(3+tr1/2), ty+4), (X(5+tr1), y0-(1 if abs(tr1) > 5 else 0)), 1); perna((X(16), ty+2), (X(16+fr1/2), ty+5), (X(16+fr1), y0-(1 if abs(fr1) > 5 else 0)), 1)
    hx, hy = X(18)+cab[0], ty-4+cab[1]
    T.poe(tons(poli((X(12), ty-3), (hx-1, hy-2), (hx+2, hy+3), (X(17), ty+2)), LB, None, (-.6, 0, .6)))  # pescoço
    for i in (-1, -4): T.poe({(hx+i, hy-4): LB[1], (hx+i, hy-3): LB[2], (hx+i+1, hy-3): LB[1], (hx+i, hy-5): LB[1]})
    T.poe(tons(elipse(hx, hy, 3.9, 3.1), LB, None, (-.6, 0, .55)))
    T.poe({(hx+x, hy+y): c for x, y, c in [(3, 0, LB[2]), (4, 0, LB[2]), (5, 0, LB[1]), (6, 0, '#1a1624'), (3, 1, CR[2]), (4, 1, CR[2]), (5, 1, CR[2]), (6, 1, CR[1])]})
    if boca:
        T.poe({(hx+x, hy+4+(x > 3)): CR[1] for x in range(1, 6)}); T.cor([(hx+x, hy+y) for x, y in ((2, 2), (3, 2), (4, 2), (5, 2), (2, 3), (3, 3), (4, 3), (5, 3), (4, 4), (5, 4))], '#7d1420'); T.cor([(hx+3, hy+3), (hx+4, hy+4)], '#e8505b'); T.cor([(hx+3, hy+2), (hx+6, hy+2), (hx+5, hy+4)], BR)
    else: T.cor([(hx+1, hy+2), (hx+2, hy+2), (hx+3, hy+2)], CR[1]); T.cor([(hx+x, hy+2) for x in (4, 5)], PRETO)
    T.cor([(hx+1, hy-1)], VERM); T.cor([(hx+1, hy-2), (hx+2, hy-1)], '#1a1624'); T.cor([(hx-2, hy+1), (hx-1, hy+2)], LB[3]); return T
def fazWolf():
    a = [lobo((-2, 2, 2, -1), ox=0), lobo((3, -3, -5, 5), -1, (0, 0), 1), lobo((-1, 1, 1, -1), 0, (1, 0), 0), lobo((-6, 6, 3, -3), -1, (1, 0), 1)]
    return a, [lobo((-1, 1, 1, -1)), lobo((2, 4, -1, 1), 2, (-2, 2), 2), lobo((-7, 7, -5, 5), -2, (3, 0), 1, 1, ox=5), lobo((-1, 3, 1, 1), 1, (0, 1), 0)]

# ---------- fantasma ----------
def fantasma(f, br=0, boca=0, dx=0, alto=0):
    T = Tela(44, 23); cx, cy = 26+dx, 8-alto; R = ['#4f8fe0', '#8cc8f7', '#c3ecff', '#ffffff']; S = elipse(cx, cy, 6.4, 6.6)
    for y in range(cy, 22):  # o corpo desce e escorre para trás, com ondas
        k = (y-cy)/(21-cy); a = cx-6.4-k*k*6+sin(y*.9+f*pi/2)*1.3*k; b = cx+6.4-k*k*8+sin(y*.9+f*pi/2+.8)*1.1*k
        S |= {(x, y) for x in range(round(a), round(b)+1)}
    for i in range(3):  # pontas da barra
        x = round(cx-11+i*4+sin(f*pi/2+i)*1); S -= {(x+j, y) for j in (0, 1) for y in range(20 - (j == 0) + (i == 1), 24)}
    S |= {(cx-6, cy-4), (cx-7, cy-4), (cx-7, cy-3), (cx-6, cy-3), (cx-8, cy-3), (cx-8, cy-2-(f % 2)), (cx-9, cy-2-(f % 2))}
    L = tons(S, R, (cx-1, cy+3, 8, 12), (-.5, .05, .75))
    T.poe(L, '#12205e')
    for y in range(cy+7, 20, 1):  # dobra do lençol
        x = round(cx-3-(y-cy)*.35+sin(y*.9+f*pi/2)); T.pinta([(x, y)], R[1])
    e = '#12205e'
    for x in (cx+1, cx+4): T.cor([(x, cy-1), (x, cy), (x, cy+1), (x+(1 if x > cx+2 else -1), cy)], e); T.cor([(x, cy-1)], '#4f8fe0')
    if boca: T.cor(elipse(cx+3, cy+4, 1.7, 2.1), e); T.cor([(cx+3, cy+5)], '#4f8fe0')
    else: T.cor([(cx+2, cy+3), (cx+3, cy+3)], '#4f8fe0')
    for s in (0, 1):  # mãos
        if br < 1: T.poe(tons(elipse(cx-5+s*10+br*2, cy+6+round(sin(f*pi/2+s*2)*.8)-round(br*3), 1.6, 1.4), R[1:], None, (-.5, .1)), '#12205e'); continue
        x, y = round(cx+5+br*2+s), cy+3+s*4; S = osso((cx+2+s, y+1), (x, y), 1.3, 1.5); T.poe(tons(S, R[1:], None, (-.3, .3)), '#12205e')
        T.poe({(x+2, y-1): R[3], (x+3, y-1): R[2], (x+2, y+1): R[2], (x+3, y+1): R[1]}, '#12205e'); T.cor([(x+1, y)], R[3])
    return T
def fazGhost(): return [fantasma(i, alto=[0, 1, 0, 0][i]) for i in range(4)], [fantasma(0), fantasma(1, .5, 0, -2, 1), fantasma(2, 2, 1, 3, 0), fantasma(3, .7, 0, 1)]

# ---------- cogumelo ----------
def cogu(pe=0, aba=0, w=32, H=0, incl=0, olho=1, boca=0, solta=()):
    T = Tela(w, 23); cx = w//2; y0 = 21; B = ['#a5683a', '#d99c5e', '#f3cd8e', '#ffe9bf']; V = ['#8c1330', '#cf2338', '#f0444a', '#ff8570']
    for s in (-1, 1):  # pés
        up = 1 if pe*s > 0 else 0; T.poe({(cx+s*3+x+(1 if s > 0 else -1)*(pe != 0), y0-up-y): B[1 if y else 0] for x in (-1, 0, 1) for y in (0, 1)})
    c0 = 11+aba+H; corpo = {(x, y) for y in range(c0, y0-1) for x in range(cx-4-(y > y0-6)-(y > y0-4), cx+5+(y > y0-6)+(y > y0-4))}
    corpo = {(x+round(incl*(y0-y)/12), y) for x, y in corpo}
    L = tons(corpo, B, (cx, y0-6, 7, 9), (-1.05, -.62, .75), .35, .9); T.poe(L)
    for s in (-1, 1): T.poe({(cx+s*6+x, y0-6+y+(pe*s > 0)): B[2 if s < 0 else 1] for x in (0, s) for y in (0, 1)}) if not boca else 0
    ex = cx+1+round(incl*.7); ey = c0+4
    if olho: T.cor([(ex, ey), (ex, ey+1), (ex+3, ey), (ex+3, ey+1)], '#2a1014'); T.cor([(ex, ey+1), (ex+3, ey+1)] if olho > 1 else [], '#ffd43b'); T.cor([(ex-1, ey+2), (ex+4, ey+2)], '#f5a878')
    else: T.cor([(ex-1, ey+1), (ex, ey+1), (ex+3, ey+1), (ex+4, ey+1)], '#2a1014')
    if olho > 1: T.cor([(ex-1, ey-1), (ex, ey-1), (ex+3, ey-1), (ex+4, ey-1)], '#2a1014')
    if boca: T.cor(elipse(ex+2, ey+4, 1.8, 1.6), '#5a1020')
    else: T.cor([(ex+1, ey+2), (ex+2, ey+2)], '#8a4a2c')
    o = round(incl*1.2); cyc = c0+1; ch = elipse(cx-.5+o, cyc, 10, 9.8, -9, cyc)  # chapéu
    T.poe({(x, cyc+1): B[0] for x in range(cx-8+o, cx+8+o)})
    L = tons(ch, V, (cx+o, cyc-3, 11, 8), (-.5, .1, .85)); T.poe(L)
    T.cor([(x, cyc+1) for x in range(cx-6+o, cx+6+o)], B[1]); T.cor([(x, cyc+1) for x in range(cx-6+o, cx+6+o, 3)], B[0])
    for x, y, r in ((-5, -4, 1.5), (0, -7, 1.5), (4, -3, 1.9), (-1, -2, .7), (-8, -1, .7), (8, -1, .7)):
        S = elipse(cx+x+o, cyc+y, r, r) & ch; T.cor(S, '#ffe9df'); T.cor([k for k in S if (k[0]+1, k[1]) not in S and r > 1], '#eab0a4')
    for x, y, r in solta: T.poe(tons(elipse(x, y, r, r), ['#d9b98a', '#f3deb0', '#fff8df'], None, (-.3, .4)), '#5c3b22')
    return T
def fazMush():
    return [cogu(), cogu(1), cogu(0, -1), cogu(-1)], [cogu(w=50), cogu(w=50, H=4, olho=0), cogu(w=50, incl=3, olho=2, boca=1, aba=-1, solta=((40, 14, 2.4), (46, 11, 1.8), (45, 17, 1.4))), cogu(w=50, H=1)]

# ---------- esqueleto ----------
OS = ['#a8795c', '#dcb99a', '#f8e6cf', '#fffaf0']; ACO = ['#575c6b', '#9aa2b1', '#dfe5ee']
def esq(p1=0, p2=0, dy=0, esp=0, esc=(0, 0), incl=0, w=46, h=27, giro=None):
    T = Tela(w, h); cx, y0 = 24+(0 if w < 50 else 4), h-2; q = y0-8+dy; o = lambda y: round(incl*(q-y)/10)
    def perna(a, d, claro):
        up = abs(d) > 2 and d < 0; j = (a[0]+d*.6+1, q+4); pe = (a[0]+d, y0-(1 if up else 0)); c = OS[2 if claro else 1]
        T.poe({k: c for k in linha(a, j)+linha(j, pe)}); T.poe({(round(pe[0])+i, round(pe[1])): OS[1 if claro else 0] for i in (0, 1, 2)}); T.cor([(round(j[0]), round(j[1]))], OS[3 if claro else 1])
    def espada(m, a, frente):  # mão m, ângulo a
        cs, sn = cos(a), sin(a); L = {}
        for i in range(2, 11):
            x, y = m[0]+cs*i, m[1]+sn*i; L[round(x), round(y)] = ACO[2]
            if i < 9: L[round(x-sn), round(y+cs)] = ACO[1]
        L[round(m[0]+cs*11), round(m[1]+sn*11)] = ACO[2]; T.poe(L)
        T.poe({k: '#8a5a34' for k in linha((m[0]-sn*2+cs, m[1]+cs*2+sn), (m[0]+sn*2+cs, m[1]-cs*2+sn))}); T.poe({(round(m[0]), round(m[1])): OS[3], (round(m[0]-cs), round(m[1]-sn)): '#5c3a22'})
    ang, mx, my = {0: (-1.75, -7, 0), 1: (-2.0, -5, -10), 2: (.1, 10, -5), 3: (.75, 4, -1)}[esp]
    om = (cx-3+o(q-7), q-6)
    perna((cx+2, q), p2, 0)
    if esp == 1: T.poe({k: OS[1] for k in linha(om, (cx+mx, q+my))}); espada((cx+mx, q+my), ang, 0)
    for y in range(-7, 1):  # espinha e costelas
        T.poe({(cx+o(q+y), q+y): OS[1]})
    for i, y in enumerate((-7, -5, -3)):
        a = 3-(i == 2); T.poe({(cx+x+o(q+y), q+y): OS[3 if x < -1 else 2 if x < 2 else 1] for x in range(-a, a+1)})
    T.poe(tons(poli((cx-3, q-1), (cx+3, q-1), (cx+4, q+4), (cx+1, q+3), (cx-1, q+5), (cx-4, q+3)), ['#7d1420', '#b8202c', '#e2473f'], None, (-.4, .35))); T.cor([(cx+x, q-1) for x in range(-3, 4)], '#8a5a34')
    perna((cx-2, q+2), p1, 1)
    hx, hy = cx+1+o(q-13), q-12  # crânio
    T.poe(tons(elipse(hx, hy, 5.2, 4.6), OS, None, (-.8, -.35, .6))); T.poe({(hx+x, hy+4+y): OS[2 if y == 0 else 1] for x in range(-1, 5) for y in (0, 1)}); T.cor([(hx+x, hy+5) for x in (0, 2, 4)], '#5c3a30')
    T.cor([(hx+x, hy+y) for x in (0, 1, 3, 4) for y in (0, 1)], '#241018'); T.cor([(hx+1, hy), (hx+4, hy)], VERM); T.cor([(hx+2, hy+2)], '#5c3a30'); T.cor([(hx-3, hy-1), (hx-2, hy)], OS[1])
    sx, sy = cx+6+esc[0]+o(q-4), q-3+esc[1]  # escudo
    S = elipse(sx, sy, 3.4, 4.6)
    esc0 = {k: '#8a5a34' if k[0] <= sx else '#6b4024' for k in S}; esc0.update({k: ACO[1] if k[0]+k[1] < sx+sy else ACO[0] for k in S if any((k[0]+i, k[1]+j) not in S for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))})
    if esp != 2: T.poe({k: OS[1] for k in linha((cx+3+o(q-6), q-6), (sx, sy))}); T.poe(esc0); T.cor([(sx, sy), (sx-1, sy), (sx, sy-1), (sx-1, sy-1)], ACO[2])
    if esp != 1:
        m = (cx+mx, q+my); j = ((om[0]+m[0])/2-1, (om[1]+m[1])/2+1); T.poe({k: OS[2] for k in linha(om, j)+linha(j, m)}); espada(m, ang, 1)
    T.poe({(om[0]+x, om[1]+y): ACO[2 if x+y < 0 else 1 if x < 1 else 0] for x in (-1, 0, 1) for y in (-1, 0)})
    if giro:  # rastro da lâmina
        gx, gy = cx+4, q-6
        for i in range(24):
            a = -1.5+i/23*1.7; r = 19; n = i/23*2.6
            for j in range(round(n)+1): T.q.setdefault((round(gx+cos(a)*(r-j)), round(gy+sin(a)*(r-j)*.8)), '#ffffff' if j == 0 else '#d9defa')
    return T
def fazSkel():
    k = dict(w=56, h=31)
    return [esq(0, 1), esq(3, -3, -0), esq(1, 0, 1), esq(-3, 3)], [esq(0, 1, **k), esq(-1, 2, 0, 1, (-1, 1), -2, **k), esq(-4, 6, 1, 2, incl=4, giro=1, **k), esq(-2, 3, 1, 3, incl=2, **k)]

# ---------- cristal da torre ----------
def cristal(f, forca=0, w=18, h=22):
    T = Tela(w, h); cx = w//2; y0 = h-2; P = ['#26203c', '#453c66', '#6b6192', '#a79fca']; C = ['#4a16a0', '#8a35e0', '#c07bff', '#f3dcff'] if forca < 2 else ['#a04be8', '#d694ff', '#f6e2ff', '#ffffff']
    T.poe({(x, y0-y): P[[1, 2, 1][y] if x < cx+2 else [0, 1, 0][y]] for y in range(3) for x in range(cx-6+y, cx+6-y)}); T.cor([(x, y0-2) for x in range(cx-4, cx+4)], P[3])
    T.poe({(x, y0-3-y): P[1 if x < cx else 0] for y in range(2) for x in range(cx-3, cx+3)}); T.cor([(cx-1, y0-1), (cx, y0-1), (cx-1, y0), (cx, y0)], '#ffc02b'); T.cor([(cx-5, y0-1), (cx+4, y0-1)], '#c97a1a')
    b = [0, 1, 1, 0][f]; r = 4 if forca != 1 else 3; H = 12 if forca != 1 else 9; y1 = y0-5-b; q = [0, 1, 2, 1][f]
    for y in range(H):
        k = y/(H-1); m = r*min(k/.42, (1-k)/.58)
        for x in range(round(cx-.5-m), round(cx-.5+m)+1):
            u = x-cx+.5; T.q[x, y1-y] = C[0 if u > 1.6 else 1 if u > -.4+q*.5 else 2 if k < .75 else 3]
    S = {k for k in T.q if k[1] <= y1}; L = {k: T.q[k] for k in S}; T.poe(L, '#1c0a3a'); T.cor([(cx-2, y1-H//2), (cx-2, y1-H//2-1), (cx-1, y1-H//2-3)], C[3])
    for i in range(3 if forca < 2 else 6):  # lascas que giram em volta
        a = i*2.09*(1 if forca < 2 else .5)+f*pi/2*.7; R = 5.6 if forca < 2 else 8; x, y = round(cx-.5+cos(a)*R), round(y1-H/2+sin(a)*(3 if forca < 2 else 6))
        if 0 < x < w-1 and (sin(a) > 0 or (x, y) not in T.q): T.poe({(x, y): C[3], (x, y+1): C[1]}, '#1c0a3a' if forca < 2 else None)
    return T
def fazPylon(): return [cristal(i) for i in range(4)], [cristal(0, 0, 20, 23), cristal(1, 1, 20, 23), cristal(2, 2, 20, 23), cristal(3, 0, 20, 23)]

# ---------- ogro ----------
OG = ['#8f1a26', '#c92c33', '#ee4f45', '#ff8f6e']
def ogro(p1=0, p2=0, dy=0, b1=(0, 0), b2=(0, 0), cab=(0, 0), ruge=0, h=28, w=30, baque=0, dx=0):
    T = Tela(w, h); cx, y0 = 13+dx, h-2; q = y0-6+dy
    def perna(x, d, claro):
        up = 1 if d < 0 else 0; S = osso((x, q), (x+d*.5, y0-2-up), 2.9, 2.5); R = OG if claro else OG[:1]+OG[:3]
        T.poe(tons(S, R, None, (-.5, .1, .8))); X = round(x+d*.5); T.poe({(X+i, y0-up-j): R[1 if j == 0 else 2] for i in range(-3, 4) for j in (0, 1)}); T.cor([(X+i, y0-up) for i in (-1, 1, 3)], '#f1e2c8')
    def braco(om, m, claro):
        R = OG if claro else OG[:1]+OG[:3]; j = ((om[0]+m[0])/2+(-1.5 if claro else 1.5), (om[1]+m[1])/2)
        T.poe(tons(osso(om, j, 2.9, 2.4) | osso(j, m, 2.3, 2.7), R, None, (-.6, .05, .75)))
        x, y = round((j[0]+m[0])/2), round((j[1]+m[1])/2); S = osso((x-2, y), (x+2, y), .8); T.pinta(S, '#5a5f6e'); T.pinta([k for k in S if k[0] < x], '#a9b0bd')
        x, y = round(m[0]), round(m[1]); T.cor([(x-1, y+1), (x+1, y+1)], OG[0] if claro else OG[0]); T.cor([(x, y-1)], R[3])
    braco((cx+5, q-10), (cx+8+b2[0], q-1+b2[1]), 0); perna(cx+4, p2, 0); perna(cx-4, p1, 1)
    corpo = elipse(cx-.5, q-7, 8.6, 6.8) | elipse(cx, q-2, 6.8, 4.2); T.poe(tons(corpo, OG, (cx, q-5.5, 9.5, 8.5), (-.55, .02, .7)))
    T.pinta([(cx+x, q-7+(abs(x) < 3)) for x in range(-3, 6)], OG[1]); T.pinta([(cx+1, y) for y in range(q-10, q-6)], OG[1]); T.pinta([(cx-6, q-9), (cx-5, q-8), (cx-6, q-7)], OG[0])  # peito e cicatriz
    T.poe({(cx+x, q+y): ('#c98a3c' if y == 0 else '#8a5226' if (x+y) % 4 else '#5e3416') for y in range(0, 5) for x in range(-6+(y > 2), 7-(y > 2)) if y < 4 or x % 3}); T.cor([(cx+1, q), (cx+2, q), (cx+1, q+1), (cx+2, q+1)], '#f1e2c8')
    hx, hy = cx+4+cab[0], q-13+cab[1]
    for s, x in ((-1, hx-3), (1, hx+3)): T.poe({(x+s*i, hy-3-j): c for i, j, c in ((0, 0, '#c9b28c'), (1, 1, '#f1e2c8'), (1, 2, '#f1e2c8'), (1, 3, '#fff8e8'))})
    T.poe(tons(elipse(hx, hy, 4.9, 4.1), OG, None, (-.6, .0, .65))); T.poe({(hx+x, hy+2+y): OG[2 if y == 0 else 1] for x in range(-2, 6) for y in (0, 1, 2) if not (y == 2 and x in (-2, 5))})
    T.cor([(hx+x, hy-1) for x in range(-1, 5)], '#3a0a14'); T.cor([(hx, hy), (hx+3, hy)], '#ffd43b'); T.cor([(hx+1, hy), (hx+4, hy)], '#3a0a14'); T.cor([(hx+2, hy+1), (hx+3, hy+1)], OG[3])
    if ruge: T.cor([(hx+x, hy+y) for x in range(0, 5) for y in (2, 3, 4)], '#3a0a14'); T.cor([(hx, hy+2), (hx+4, hy+2), (hx+1, hy+4), (hx+3, hy+4)], BR)
    else: T.cor([(hx+x, hy+3) for x in range(-1, 5)], '#3a0a14'); T.cor([(hx, hy+2), (hx+4, hy+2), (hx, hy+3), (hx+4, hy+3)], BR)
    braco((cx-6, q-10), (cx-8+b1[0], q+b1[1]), 1)
    if baque: T.cor([(x, y0+1) for x in range(3, w-1)], '#ffd9a0'); T.cor([(x, y0+1) for x in range(3, w-1, 4)], '#ff8a2b')
    return T
def fazOgre():
    return [ogro(), ogro(3, -3, 0, (2, -1), (-3, 0)), ogro(0, 0, -1), ogro(-3, 3, 0, (-0, 0), (0, -2))], \
           [ogro(), ogro(-1, 1, 1, (1, -18), (-1, -17), (-3, 1), 1, h=28), ogro(-2, 2, 2, (9, 2), (0, 2), (2, 5), 1, h=28, baque=1), ogro(0, 0, 1, (1, -1), (0, 0), (0, 2), h=28)]

# ---------- lich ----------
RX = ['#3a1160', '#5e1f94', '#8a35c4', '#b768e6']; OU = ['#a3661a', '#eda621', '#ffd95a']; VD = ['#1f9a2c', '#4be03a', '#b8ff7a', '#f4ffe0']
def lich(f, br=0, mag=0, w=48, h=31):
    T = Tela(w, h); cx, y0 = 25, h-2; oy = [0, -1, 0, 1][f] if mag == 0 else 0; s = lambda y, a=0: sin(y*.6+f*pi/2+a)
    top = 10+oy
    # capa de trás, rasgada, que ondula
    S = set()
    for y in range(top, y0+1):
        k = (y-top)/(y0-top); S |= {(x, y) for x in range(round(cx-5-k*5+s(y)*1.2*k), round(cx+4+k*2)+1) if not (y > y0-4 and (x+f) % 5 < (y-y0+4)//1.5)}
    T.poe(tons(S, RX[:1]+RX[:2], (cx-4, 18, 9, 14), (-.2, .5), .3, .9))
    # túnica
    S = set()
    for y in range(top+1, y0):
        k = (y-top)/(y0-top); S |= {(x, y) for x in range(round(cx-3-k*4+s(y, 1)*k), round(cx+4+k*3+s(y, 1)*.7*k)+1) if not (y > y0-3 and (x+f*2) % 4 == 0)}
    L = tons(S, RX, (cx, 16, 8, 14), (-.55, .05, .72), .25, .95); T.poe(L)
    for y in range(top+3, y0-1):  # estola dourada e dobras
        k = (y-top)/(y0-top); x = round(cx+2+s(y, 1)*.7*k+k); T.pinta([(x, y)], OU[1 if y % 4 else 2]); T.pinta([(x+1, y)], OU[0])
        if k > .35: T.pinta([(round(cx-3-k*2+s(y, 1)*k), y)], RX[1])
    T.poe({(cx+x, top+y): OU[2 if x < 0 else 1 if x < 4 else 0] for y in (2, 3) for x in range(-5+(y > 2), 7-(y > 2))}); T.cor([(cx+1, top+3), (cx+2, top+3), (cx+1, top+4), (cx+2, top+4)], VD[1]); T.cor([(cx+1, top+3)], VD[3])
    # braços: manga larga e mão de osso
    def braco(om, m, claro):
        S = osso(om, ((om[0]+m[0])/2, (om[1]+m[1])/2+.5), 1.6, 2) | osso(((om[0]+m[0])/2, (om[1]+m[1])/2+.5), (m[0]-1, m[1]+.6), 2, 2.4)
        T.poe(tons(S, RX if claro else RX[:1]+RX[:3], None, (-.5, .1, .7))); x, y = round(m[0]), round(m[1]); T.pinta([(x-1, y+2), (x, y+2), (x-2, y+2)], OU[1])
        T.poe({(x+1, y): '#f8e6cf', (x+2, y): '#f8e6cf', (x+1, y+1): '#dcb99a', (x+3, y-1 if br else y): '#f8e6cf'})
    if br == 2: braco((cx+2, top+5), (cx+10, top+5), 0); braco((cx-3, top+6), (cx+7, top+9), 1)
    elif br == 1: braco((cx+4, top+5), (cx+7, top-2), 0); braco((cx-4, top+6), (cx+1, top+7), 1)
    else: braco((cx+4, top+6), (cx+7, top+9+(f == 1)), 0); braco((cx-4, top+6), (cx-5, top+11+(f == 3)), 1)
    # capuz, caveira e coroa
    hx, hy = cx+1+(br == 2), top-3; S = elipse(hx-.5, hy, 5.6, 5.4) | poli((hx-5, hy-2), (hx-9, hy-3+(f == 1)), (hx-4, hy+3)) ; T.poe(tons(S, RX, (hx, hy, 6.5, 6), (-.5, .05, .65)))
    T.cor(elipse(hx+2, hy+1, 3.6, 3.9), '#140620'); T.poe({(hx+x, hy+y): '#f8e6cf' if x < 4 else '#dcb99a' for y in range(-1, 4) for x in range(0, 6) if not (y == 3 and x in (0, 5))}, None)
    T.cor([(hx+1, hy), (hx+2, hy), (hx+4, hy), (hx+5, hy), (hx+1, hy+1), (hx+4, hy+1)], '#140620'); T.cor([(hx+2, hy), (hx+5, hy)], VD[1]); T.cor([(hx+3, hy+2)], '#7a5a4a'); T.cor([(hx+x, hy+3) for x in (2, 4)], '#140620')
    T.poe({(hx+x, hy-3): OU[2 if x < 2 else 1] for x in range(-2, 6)} | {(hx+x, hy-4): OU[2] for x in (-2, 1, 2, 5)} | {(hx+x, hy-5): OU[2] for x in (-2, 2, 5)}); T.cor([(hx+2, hy-3)], VD[1])
    if mag:  # fogo verde na mão
        mx, my, r = {1: (cx+10, top-5, 2), 2: (cx+17, top+5, 4)}[mag]
        S = elipse(mx, my, r, r); T.poe(tons(S, VD[:3], None, (-.5, .1)), '#0c4a18'); T.cor(elipse(mx, my, r*.5, r*.5), VD[3])
        for i in range(5): a = i*1.26+f; T.cor([(round(mx+cos(a)*(r+2)), round(my+sin(a)*(r+2)))], VD[1+i % 2])
        if mag == 2: T.cor([(mx-r-2-i, my+(i % 2)) for i in range(3)], VD[1])
    return T
def fazLich(): return [lich(i) for i in range(4)], [lich(0, w=54), lich(1, 1, 1, w=54), lich(2, 2, 2, w=54), lich(3, w=54)]

if __name__ == '__main__':
    for n, f in dict(slime=fazSlime, bat=fazBat, wolf=fazWolf, ghost=fazGhost, mush=fazMush, skel=fazSkel, pylon=fazPylon, ogre=fazOgre, lich=fazLich).items():
        a, b = f(); folha(a, 4).save(SAI/f'{n}.png'); folha(b, 4).save(SAI/f'{n}-atq.png')
