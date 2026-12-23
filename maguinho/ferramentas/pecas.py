# Peças de pixel art usadas pelos desenhos feitos em código (monstros, cenário e gente): formas, tons de luz e contorno.
# A luz vem de cima, à esquerda. Uma forma é um conjunto de pontos; um desenho é {(x, y): cor}.
from PIL import Image
import math
rgb = lambda c: tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) + (255,)
PRETO = '#010001'

def elipse(cx, cy, rx, ry, y0=-99, y1=999):
    return {(x, y) for y in range(int(cy-ry)-1, int(cy+ry)+2) for x in range(int(cx-rx)-1, int(cx+rx)+2)
            if y0 <= y <= y1 and ((x-cx)/rx)**2 + ((y-cy)/ry)**2 <= 1}
def poli(*P):  # polígono cheio, com a borda
    S = set(); ys = [p[1] for p in P]
    for y in range(math.floor(min(ys)), math.ceil(max(ys))+1):
        X = []
        for (ax, ay), (bx, by) in zip(P, P[1:]+P[:1]):
            if ay != by and min(ay, by) <= y <= max(ay, by): X.append(ax+(bx-ax)*(y-ay)/(by-ay))
            elif ay == by == y: X += [ax, bx]
        if X: S |= {(x, y) for x in range(round(min(X)), round(max(X))+1)}
    return S
def osso(a, b, r0, r1=None):  # membro: grossura r0 em a e r1 em b
    r1 = r0 if r1 is None else r1; n = max(1, int(max(abs(a[0]-b[0]), abs(a[1]-b[1]))*2)); S = set()
    for i in range(n+1):
        k = i/n; x, y, r = a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, r0+(r1-r0)*k
        S |= {(u, v) for u in range(math.floor(x-r), math.ceil(x+r)+1) for v in range(math.floor(y-r), math.ceil(y+r)+1) if (u-x)**2+(v-y)**2 <= r*r+.1}
    return S
def linha(a, b):
    n = max(1, round(max(abs(a[0]-b[0]), abs(a[1]-b[1])))); return [(round(a[0]+(b[0]-a[0])*i/n), round(a[1]+(b[1]-a[1])*i/n)) for i in range(n+1)]
CORTES = {2: (0,), 3: (-.35, .4), 4: (-.55, .05, .62)}
def tons(S, R, caixa=None, cortes=None, dy=.85, dx=.55):
    """R: tons do escuro ao claro (um a mais que os cortes). caixa: elipse (cx, cy, rx, ry) que dá o volume"""
    if not S: return {}
    cortes = cortes or CORTES[len(R)]
    if not caixa:
        x = [p[0] for p in S]; y = [p[1] for p in S]; caixa = ((min(x)+max(x))/2, (min(y)+max(y))/2, (max(x)-min(x)+1)/2, (max(y)-min(y)+1)/2)
    cx, cy, rx, ry = caixa; L = {}
    for x, y in S: l = -(x-cx)/rx*dx-(y-cy)/ry*dy; L[x, y] = R[sum(l > c for c in cortes)]
    return L

class Tela:
    def __init__(s, w, h): s.w, s.h, s.q = w, h, {}
    def poe(s, L, contorno=PRETO, canto=False):
        if contorno:
            for x, y in L:
                for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)) + (((1, 1), (-1, 1), (1, -1), (-1, -1)) if canto else ()):
                    if (x+i, y+j) not in L: s.q[x+i, y+j] = contorno
        s.q.update(L); return s
    def cor(s, S, c): s.q.update({k: c for k in S})
    def pinta(s, S, c): s.q.update({k: c for k in S if k in s.q and s.q[k] != PRETO})  # só por cima do que já existe
    def grade(s, x, y, G, P, contorno=None, vira=False):
        s.poe({(x+(len(R)-1-i if vira else i), y+j): P[l] for j, R in enumerate(G) for i, l in enumerate(R) if l not in ' .'}, contorno)
    def img(s):
        g = Image.new('RGBA', (s.w, s.h)); p = g.load()
        for (x, y), c in s.q.items():
            if 0 <= x < s.w and 0 <= y < s.h: p[x, y] = c if isinstance(c, tuple) else rgb(c)
        return g
def folha(telas, colunas):
    a = [t.img() if isinstance(t, Tela) else t for t in telas]; w, h = a[0].size; f = Image.new('RGBA', (w*colunas, h*(len(a)//colunas)))
    for i, t in enumerate(a): f.paste(t, (i % colunas*w, i//colunas*h))
    return f
