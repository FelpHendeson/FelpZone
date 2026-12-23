# Desenha as construções, os bichos e as coisas da vila e da mata (sprites/obj-*.png e bichos.png) e limpa a paleta do chão e dos objetos.
# O tamanho de cada desenho é o mesmo do desenho em código que ele substitui (js/mundo.js): portas, janelas acesas e colisão contam com isso.
# Uso: python3 ferramentas/desenhar-cenario.py          desenha tudo o que é feito aqui
#      python3 ferramentas/desenhar-cenario.py limpa    limpa também a paleta de chao-* e dos obj-* antigos (rodar uma vez por desenho novo)
import sys, random
from pathlib import Path
from math import sin, cos
from pecas import *
SAI = Path(__file__).resolve().parent.parent/'sprites'
MAD = ['#3a2214', '#5f3a20', '#8a5a32', '#b27e48', '#d6a566']; PED = ['#4a4038', '#776a5c', '#a39582', '#c9bca4', '#e6dcc4']; CIN = ['#2b2f38', '#4a505c', '#6e7684', '#969fac', '#c2c9d2']
TELHA = dict(vermelha=['#4f1512', '#8a2a20', '#b8412e', '#dc6a48'], azul=['#13264f', '#23468a', '#3568b8', '#5f94dc'], marrom=['#2e1a10', '#56331c', '#7c4e2c', '#a06f42'], cinza=['#22262e', '#434a56', '#626b7a', '#8a94a4'], palha=['#7a5320', '#b88632', '#dcb04c', '#f6d880'])
LUZ = ['#c96a12', '#ffb52e', '#ffe27a', '#fff8c8']

class Obra(Tela):
    def ret(s, x, y, w, h, c): s.q.update({(i, j): c for i in range(x, x+w) for j in range(y, y+h)})
    def caixa(s, x, y, w, h, R):  # bloco com contorno, luz em cima e à esquerda, sombra à direita e embaixo
        s.ret(x-1, y-1, w+2, h+2, PRETO); s.ret(x, y, w, h, R[2]); s.ret(x, y, w, 1, R[3]); s.ret(x, y, 1, h, R[3]); s.ret(x+w-1, y, 1, h, R[1]); s.ret(x, y+h-1, w, 1, R[1])
    def pedra(s, x, y, w, h, R, a=5, b=9, sem=1):
        rn = random.Random(sem); s.ret(x-1, y-1, w+2, h+2, PRETO); s.ret(x, y, w, h, R[1])
        for n, j in enumerate(range(y, y+h, a)):
            i = x-(b//2 if n % 2 else 0)
            while i < x+w:
                L = b+rn.choice((-1, 0, 0, 1)); t = rn.choice((2, 2, 2, 3))
                for v in range(j, min(j+a-1, y+h)):
                    for u in range(max(i, x), min(i+L-1, x+w)): s.q[u, v] = R[t+1 if v == j and t < 4 else t] if u > i or v > j else R[t]
                if rn.random() < .25 and x < i+2 < x+w-2 and j+2 < y+h: s.q[i+2, j+2] = R[1]
                i += L
        for v in range(y, y+h): s.q[x+w-1, v] = R[0] if v % a == a-1 else R[1]
    def tabuas(s, x, y, w, h, R, passo=4, vert=False):
        s.ret(x-1, y-1, w+2, h+2, PRETO)
        for v in range(y, y+h):
            for u in range(x, x+w):
                k = (u-x if vert else v-y) % passo; n = (u-x if vert else v-y)//passo; o = (v if vert else u)
                s.q[u, v] = R[1] if k == passo-1 else R[3] if k == 0 and (o*7+n*5) % 11 > 2 else R[1] if (o+n*13) % 17 == 0 and k == 1 else R[2]
        for v in range(y, y+h): s.q[x+w-1, v] = R[1]
    def telhado(s, cx, y, w0, w1, h, R, beiral=2):  # duas águas vistas de frente: cresce de w0 a w1
        P = {}
        for j in range(h):
            w = w0+(w1-w0)*j/max(1, h-1); a, b = round(cx-w/2), round(cx+w/2); n = j//4; k = j % 4
            for x in range(a, b):
                u = (x-a)/max(1, b-a); q = (x-round(cx)+(n % 2)*3) % 6
                t = 2 if u < .72 else 1
                if k == 0: t = min(3, t+1)
                if k == 3: t -= 1
                if q == 0: t = max(0, t-1) if k else t
                if (x*5+n*11) % 23 == 0 and k in (1, 2): t = 3
                P[x, y+j] = R[t]
        for x in range(round(cx-w1/2), round(cx+w1/2)): P[x, y+h-1] = R[1]; P[x, y+h-beiral+1] = R[0]
        s.poe(P); s.ret(round(cx-w0/2), y, round(w0), 1, R[3])
    def cumeeira(s, x, y, w, R=MAD): s.poe({(i, y+j): R[3 if j == 0 else 2] for i in range(x, x+w) for j in range(2)})
    def empena(s, cx, y, w, h, R, parede=PED):  # frontão: triângulo com beiral de telha
        P = {(x, y+j): parede[3 if x < cx else 2] for j in range(h) for x in range(round(cx-(j+1)*w/2/h), round(cx+(j+1)*w/2/h)+1)}; s.poe(P)
        for j in range(h):
            for t, c in ((0, R[3]), (1, R[2]), (2, R[0])):
                s.q[round(cx-(j+1)*w/2/h)+t-1, y+j-(t == 0)] = c if j else R[3]; s.q[round(cx+(j+1)*w/2/h)-t+1, y+j-(t == 0)] = R[max(0, [2, 1, 0][t])]
    def janela(s, x, y, w=6, h=8, mold=MAD, arco=False):
        s.ret(x-2, y-1, w+4, h+3, PRETO); s.ret(x-1, y-1, w+2, h+2, mold[2]); s.ret(x-1, y-1, w+2, 1, mold[3]); s.ret(x, y, w, h, LUZ[1])
        for i in range(w):
            for j in range(h): s.q[x+i, y+j] = LUZ[3 if i+j < 2 else 2 if i+j < w-1 else 1 if i+j < w+h-4 else 0]
        s.ret(x+w//2, y, 1, h, mold[1]); s.ret(x, y+h//2-1, w, 1, mold[1]); s.ret(x-2, y+h+1, w+4, 1, mold[3]); s.ret(x-2, y+h+2, w+4, 1, PRETO)
        if arco: s.q[x-1, y-1] = s.q[x+w, y-1] = PRETO
    def porta(s, x, y, w, h, mold=PED):  # porta dupla em arco, com ferragens
        A = {(i, j) for i in range(x-3, x+w+3) for j in range(y-3, y+h) if j > y+1 or abs(i-(x+w/2-.5)) < w/2+3-(y+2-j)*.9}
        s.poe({k: mold[3 if k[0]+k[1] < x+y+4 else 2 if (k[0]+k[1]*2) % 5 else 1] for k in A})
        B = {(i, j) for i in range(x, x+w) for j in range(y, y+h) if j > y+1 or abs(i-(x+w/2-.5)) < w/2-(y+1-j)*1.4}
        s.poe({(i, j): MAD[1 if (i-x) % 3 == 2 else 2 if i-x > 0 else 3] for i, j in B})
        if w > 9: s.ret(x+w//2-1, y, 1 if w % 2 else 2, h, MAD[0])
        for j in (y+3, y+h-4): s.pinta([(i, j) for i in range(x, x+w) if i != x+w//2], CIN[1])
        s.cor([(x+w//2-2, y+h//2+1), (x+w//2+1, y+h//2+1)], LUZ[2])
    def bandeira(s, x, y, w, h, R=('#1b3a78', '#2f5fb8', '#5c90e0')):
        P = {(x+i, y+j): R[2 if i == 0 else 0 if i == w-1 else 1] for i in range(w) for j in range(h) if j < h-3 or j-h+3 <= (w/2-abs(i-(w-1)/2))}
        s.poe(P); s.ret(x, y, w, 1, '#ffd24a'); m = x+w//2; s.cor([(m-(w % 2 == 0), y+3), (m-(w % 2 == 0), y+4), (m, y+3), (m, y+4), (m, y+5), (m-1, y+5), (m+(w % 2), y+4), (m-1, y+4)], '#ffd24a')
    def moita(s, x, y, w, sem=0):
        rn = random.Random(sem); P = {}
        for i in range(w):
            h = 2+rn.choice((0, 1, 1))
            for j in range(h): P[x+i, y-j] = ['#1f4d22', '#37792c', '#62a83c'][0 if j == 0 else 2 if j == h-1 and i % 3 else 1]
        s.poe(P)
        for i in range(1, w, 4): s.q[x+i, y-1] = rn.choice(('#ff8787', '#ffe066', '#ffffff', '#e599f7'))
    def hera(s, x, y, h, sem=0):
        rn = random.Random(sem)
        for j in range(h):
            for i in range(-1, 3):
                if rn.random() < .62-(j/h)*.3 and s.q.get((x+i, y-j)): s.q[x+i, y-j] = rn.choice(('#1f4d22', '#37792c', '#62a83c'))
    def sombra(s, x, y, w, h=2):  # sombra do beiral na parede
        for i in range(x, x+w):
            for j in range(y, y+h):
                c = s.q.get((i, j))
                if isinstance(c, str) and c != PRETO: s.q[i, j] = '#%02x%02x%02x' % tuple(int(v*.68) for v in rgb(c)[:3])

def solar():
    T = Obra(104, 82); A = TELHA['vermelha']
    T.pedra(7, 40, 90, 41, PED, 5, 10, 3)
    for x in (13, 27, 71, 85):
        T.janela(x, 46, 6, 8); T.janela(x, 63, 6, 8)
    for x in (7, 93): 
        for y in range(41, 80, 6): T.caixa(x, y, 4 if x > 50 else 4, 4, PED[1:]+[PED[4]])
    T.telhado(52, 22, 78, 102, 17, A); T.cumeeira(12, 20, 80); T.sombra(8, 40, 88)
    for x in (20, 78): T.caixa(x, 13, 6, 8, PED); T.ret(x-1, 12, 8, 2, PED[3]); T.ret(x-1, 11, 8, 1, PRETO)
    T.pedra(37, 20, 30, 61, PED[1:]+['#f7efdc'], 5, 8, 7)
    T.empena(52, 3, 34, 18, TELHA['azul'], PED[1:]+['#f7efdc']); T.cor(elipse(51.5, 14, 3.4, 3.4), '#8a6a1c'); T.cor(elipse(51.5, 14, 2.6, 2.6), LUZ[2]); T.cor([(51, 14), (52, 14), (51, 12), (51, 13)], '#3a2214')
    T.janela(48, 26, 8, 9, arco=True); T.bandeira(38, 38, 5, 18); T.bandeira(61, 38, 5, 18)
    T.caixa(42, 40, 20, 3, PED); [T.caixa(x, 43, 1, 5, PED) for x in (43, 48, 53, 58)] ; T.caixa(42, 48, 20, 2, PED)  # sacada
    T.porta(45, 62, 14, 19); T.ret(42, 80, 20, 1, PED[4]); T.ret(40, 81, 24, 1, PED[2])
    T.moita(8, 80, 14, 1); T.moita(25, 80, 12, 2); T.moita(68, 80, 12, 3); T.moita(83, 80, 13, 4); T.hera(9, 78, 34, 5); T.hera(94, 78, 26, 6)
    T.poe({(52, y): MAD[3] for y in range(0, 3)}); return T
def biblioteca():
    T = Obra(64, 60); M = PED[1:]+['#f8f2e2']
    T.pedra(5, 27, 54, 30, PED, 5, 9, 9); T.janela(12, 35, 6, 9, arco=True); T.janela(46, 35, 6, 9, arco=True); T.porta(26, 37, 12, 20)
    for x in (6, 20, 40, 54):
        T.caixa(x, 28, 4, 28, M); T.ret(x+1, 29, 1, 26, M[4]); T.caixa(x-1, 26, 6, 2, M); T.caixa(x-1, 55, 6, 2, M)
    T.caixa(3, 22, 58, 3, M); T.empena(32, 6, 60, 16, TELHA['vermelha'], M)
    T.poe({(32+i, 14+j): ('#f7ead0' if i < 0 else '#e2d0ac') if abs(i) > 0 else '#7a4a2a' for i in range(-7, 8) for j in range(-1+(abs(i) > 4), 5+(abs(i) > 4)) if j < 6}, '#5a2a18')
    for j in (15, 17): T.cor([(x, j) for x in (27, 28, 29, 30, 34, 35, 36, 37)], '#a98a62')
    T.caixa(1, 57, 62, 1, M); T.ret(0, 58, 64, 2, PED[2]); T.ret(0, 59, 64, 1, PED[0]); T.moita(11, 57, 8, 2); T.moita(45, 57, 8, 3); return T
def quartel():
    T = Obra(66, 50); T.tabuas(5, 24, 56, 25, MAD); T.ret(4, 45, 58, 4, PRETO); T.pedra(5, 45, 56, 4, CIN, 4, 7, 4)
    for x in (5, 20, 42, 58): T.caixa(x, 24, 3, 21, MAD)
    T.telhado(33, 5, 40, 64, 19, TELHA['marrom']); T.cumeeira(12, 3, 42); T.sombra(6, 24, 54)
    T.porta(27, 34, 12, 15, CIN); T.janela(11, 30, 6, 6); T.janela(49, 30, 6, 6)
    T.poe({(33+i, 13+j): ('#5c90e0' if i < -2 else '#2f5fb8' if i < 3 else '#1b3a78') for i in range(-5, 5) for j in range(-1, 10) if j < 6 or abs(i+.5) < 9.5-j}, '#c99a2a'); T.cor([(32, y) for y in range(14, 21)] + [(33, y) for y in range(14, 21)] + [(x, 16) for x in range(30, 36)], '#ffd24a')
    T.poe({(20, y): CIN[3] for y in range(0, 6)}); T.poe({(21+i, j+(i > 3)): '#e2473f' if j < 2 else '#a3202c' for i in range(7) for j in range(4)})
    return T
def forja():
    T = Obra(36, 34); T.pedra(3, 13, 21, 20, CIN, 4, 7, 5); T.pedra(15, 2, 7, 12, CIN, 4, 5, 2); T.caixa(14, 1, 9, 2, CIN); T.telhado(13, 9, 18, 26, 6, TELHA['cinza'])
    F = {(x, y) for x in range(7, 20) for y in range(19, 33) if y > 21 or abs(x-13) < 4+(y-19)*1.2}; T.poe({k: '#2a0d08' for k in F}, CIN[1])
    for x in range(8, 19):
        h = [3, 5, 7, 6, 9, 11, 8, 10, 6, 5, 3][x-8]
        for j in range(h): T.q[x, 32-j] = ['#fff8c8', '#ffd43b', '#ff8a2b', '#d8431a'][min(3, int(j/h*3.4)+(x in (8, 18)))]
    T.caixa(27, 29, 6, 4, MAD); T.poe({(x, y): CIN[4 if y == 23 else 3 if y == 24 else 2] for y in (23, 24, 25) for x in range(24+(y-23), 35-(y == 25))}); T.poe({(x, y): CIN[2] for x in (28, 29, 30, 31) for y in (26, 27)})
    T.poe({(29, 21): MAD[3], (30, 20): MAD[3], (31, 19): MAD[3], (32, 18): CIN[3], (31, 18): CIN[3], (33, 19): CIN[2]}); return T
def vigia():
    T = Obra(20, 46)
    for x in (3, 15): T.caixa(x, 19, 2, 26, MAD)
    for i in range(10): T.poe({(5+i, 25+i*2): MAD[2], (5+i, 26+i*2): MAD[1]}, None); T.poe({(14-i, 25+i*2): MAD[3], (14-i, 26+i*2): MAD[2]}, None)
    T.ret(4, 9, 12, 7, '#20130c'); T.cor(elipse(9.5, 12, 3, 2.6), '#c96a12'); T.cor([(9, 11), (10, 11), (9, 12), (10, 12), (9, 13), (10, 13)], '#ffd43b'); T.cor([(9, 12), (10, 12)], '#fff8c8')
    for x in (2, 16): T.caixa(x, 9, 2, 8, MAD)
    T.tabuas(1, 15, 18, 4, MAD, 9, True); T.ret(1, 15, 18, 1, MAD[4]); T.telhado(10, 2, 6, 20, 8, TELHA['vermelha']); T.poe({(9, 0): MAD[3], (10, 0): MAD[3]}); T.bandeira(7, 20, 6, 12); return T
def galinheiro():
    T = Obra(24, 22); T.tabuas(3, 10, 18, 11, MAD, 3, True); T.ret(8, 13, 7, 8, PRETO); T.ret(9, 14, 5, 7, '#1c0f0a'); T.poe({(9, 20): '#f6d880', (11, 20): '#f6d880', (13, 20): '#dcb04c', (12, 19): '#dcb04c'}, None)
    T.telhado(12, 1, 10, 24, 9, TELHA['palha']); T.sombra(3, 10, 18, 1); T.poe({(17+i, 21): MAD[3] for i in range(4)}); return T
def espantalho():
    T = Obra(16, 28); T.poe({(7+i, y): MAD[3-i] for i in (0, 1) for y in range(11, 28)}); T.poe({(x, 12): MAD[3] for x in range(1, 15)})
    T.poe({(x, y): ('#ff6a4a' if x < 6 else '#d8352c' if x < 10 else '#9a1f22') for y in range(10, 19) for x in range(4, 12)}); T.poe({(x, y): '#ff6a4a' if x < 8 else '#d8352c' for x in (2, 3, 12, 13) for y in (11, 12, 13)})
    T.cor([(5, 15), (6, 15), (5, 16), (6, 16)], '#5c90e0'); T.cor([(4, 15), (7, 16)], '#f7ead0'); T.cor([(x, 18) for x in range(4, 12, 2)] + [(1, 12), (0, 11), (0, 13), (14, 12), (15, 11), (15, 13), (6, 19), (9, 19), (7, 20)], '#f6d880')
    T.poe(tons(elipse(7.5, 7, 3.6, 3.4), ['#b98d55', '#e2c08a', '#f7e2b4'])); T.cor([(6, 7), (9, 7)], '#2a1014'); T.cor([(6, 8), (7, 9), (8, 9), (9, 8)], '#7a3b1e')
    T.poe({(x, 4): '#dcb04c' if x < 9 else '#b88632' for x in range(2, 14)}); T.poe({(x, y): '#f6d880' if x < 7 else '#dcb04c' if x < 10 else '#b88632' for y in range(0, 4) for x in range(5-(y > 2), 11+(y > 2))}); T.cor([(x, 3) for x in range(4, 12)], '#a3202c'); return T
def boneco():
    T = Obra(12, 24); T.poe({(5+i, y): MAD[3-i] for i in (0, 1) for y in range(9, 24)}); T.poe({(x, 11+j): MAD[3-j] for x in range(1, 11) for j in (0, 1)})
    T.poe(tons(elipse(5.5, 13, 3.6, 5), ['#8a5f22', '#c9963e', '#eec468'])); T.cor([(x, y) for y in (11, 15) for x in range(3, 9)], '#6b4024'); T.cor(elipse(5.5, 13, 1.6, 1.4), '#f7ead0'); T.cor([(5, 13), (6, 13)], '#d8352c')
    T.poe(tons(elipse(5.5, 4.5, 3.4, 3.4), ['#b98d55', '#e2c08a', '#f7e2b4'])); T.cor([(4, 4), (7, 4)], '#2a1014'); T.cor([(4, 6), (5, 6), (6, 6), (7, 6)], '#7a3b1e'); return T
def armas():
    T = Obra(18, 18)
    for x in (1, 15): T.caixa(x, 5, 2, 12, MAD)
    for i, x in enumerate((5, 9, 12)):
        T.poe({(x, y): MAD[3] for y in range(4, 16)}); T.poe({(x-1, 2): CIN[3], (x, 0): CIN[4], (x, 1): CIN[4], (x, 2): CIN[4], (x+1, 2): CIN[2], (x, 3): CIN[3]} if i != 1 else {(x+a, 1+b): CIN[4-(a > 0)] for a in (-1, 0, 1, 2) for b in (0, 1, 2) if a < 2 or b != 0})
    T.poe({(x, 8+j): MAD[3-j] for x in range(1, 17) for j in (0, 1)}); T.poe({(x, 14+j): MAD[3-j] for x in range(0, 18) for j in (0, 1)}); return T
def feno():
    T = Obra(14, 11); R = TELHA['palha']; T.poe({(x, y): R[3 if y < 3 or (x*7+y*3) % 9 == 0 else 1 if (x*5+y*11) % 7 == 0 or x > 10 else 2] for y in range(1, 10) for x in range(1, 13)}); T.cor([(x, y) for x in (4, 9) for y in range(1, 10)], '#8a3a20'); T.poe({(0, 9): R[3], (13, 8): R[2]}, None); return T
def cripta():
    T = Obra(40, 44); T.pedra(4, 18, 32, 25, CIN, 5, 8, 8)
    for x in (4, 31): T.caixa(x, 18, 5, 25, CIN); T.caixa(x-1, 16, 7, 2, CIN); T.caixa(x-1, 41, 7, 2, CIN)
    T.empena(20, 5, 38, 12, TELHA['cinza'], CIN); T.poe({k: CIN[4] for k in [(20, y) for y in range(0, 5)] + [(19, 1), (21, 1)]})
    A = {(x, y) for x in range(13, 27) for y in range(24, 43) if y > 27 or abs(x-19.5) < 4+(y-24)*1.1}; T.poe({k: CIN[3 if k[0] < 15 else 1] for k in A}); B = {(x, y) for x, y in A if 14 < x < 25 and y > 25}; T.cor(B, '#0a0812'); T.cor([k for k in B if k[1] > 37], '#171228')
    T.poe({(x, y): MAD[2 if x < 24 else 1] for x in (22, 23, 24) for y in range(28, 43)}); T.cor([(17, 33), (20, 33)], '#69db7c'); T.cor(elipse(19.5, 12.5, 2.4, 2.4), CIN[4]); T.cor([(19, 12), (21, 12)], CIN[0]); T.cor([(20, 14)], CIN[0])
    T.hera(5, 42, 20, 3); T.hera(33, 42, 14, 9); T.hera(12, 20, 5, 4); return T
def covil():
    T = Obra(84, 48); R = ['#33291f', '#574a3e', '#7a6b5b', '#9d8d78', '#bfae94']; rn = random.Random(12)
    B = [(41, 14, 17, 11), (22, 26, 16, 13), (61, 24, 17, 14), (12, 37, 11, 10), (73, 37, 10, 10), (32, 20, 14, 12), (52, 17, 13, 11), (28, 38, 14, 10), (58, 38, 14, 10), (42, 26, 16, 12)]
    for cx, cy, a, b in B:
        S = {k for k in elipse(cx, cy, a, b) if k[1] < 47}; L = tons(S, R, (cx, cy, a, b), (-.7, -.2, .3, .8))
        for k in S:
            if rn.random() < .05: L[k] = R[1]
        T.poe(L, '#1c1410')
    A = {(x, y) for x in range(26, 60) for y in range(26, 47) if ((x-43)/16)**2+((y-46)/19)**2 < 1}; T.poe({k: '#241810' for k in A}, '#1c1410'); T.cor({k for k in A if ((k[0]-43)/13.5)**2+((k[1]-46)/16.5)**2 < 1}, '#0e0808'); T.cor({k for k in A if ((k[0]-43)/10)**2+((k[1]-46)/12)**2 < 1}, '#050304')
    for x, h in ((31, 4), (36, 6), (42, 4), (47, 6), (53, 4)):
        t = 46-round(19*(1-((x-43)/16)**2)**.5); T.poe({(x+i, t+j): '#fff8e8' if i == 0 else '#c9b28c' for i in (0, 1, 2) for j in range(h-i*2 if i else h)}, '#1c1410')
    T.poe({(x, 45): '#f1e2c8' for x in range(35, 41)} | {(34, 44): '#f1e2c8', (34, 46): '#f1e2c8', (41, 44): '#f1e2c8', (41, 46): '#f1e2c8'})
    T.poe({(70, y): MAD[3] for y in range(22, 44)}); T.poe({(x, 25): MAD[3] for x in range(67, 74)}); T.poe(tons(elipse(70, 18, 3, 2.8), ['#c9b28c', '#f1e2c8', '#fff8e8'])); T.cor([(69, 18), (71, 18), (70, 20)], '#241018'); T.poe({(67, 26): '#d8352c', (67, 27): '#d8352c', (73, 26): '#a3202c', (73, 27): '#a3202c', (73, 28): '#a3202c'}, None)
    for x, y, n in ((20, 15, 7), (40, 4, 9), (60, 12, 7), (9, 29, 5), (74, 29, 5)): T.cor([(x+i, y+(i*i) % 3 % 2) for i in range(n)], '#4f8a34'); T.cor([(x+i, y+1+(i*i) % 3 % 2) for i in range(0, n, 2)], '#2f5f28')
    return T

# ---------- bichos: 2 quadros por bicho, folha de 5 linhas de 18×14 ----------
BI = dict(galinha=(['.....rr...', '....wwwr..', 'W...wkwyy.', 'WW.wwwwr..', 'wWWwwwww..', '.wWvvwww..', '..wwwwwv..', '...vvvv...', '....y.y...', '....y..y..'], ['..........', '..........', 'W.........', 'WW........', 'wWWwwwrr..', '.wWvvwwwr.', '..wwwwwkyy', '...vvvvwr.', '....y.y...', '....y..y..'], dict(w='#e6e0da', W='#ffffff', v='#b3a9b0', r='#e2323a', k='#1a1020', y='#ffb52e')),
 galinhaM=(None, None, dict(w='#c4743a', W='#e8a05a', v='#8a4a26', r='#e2323a', k='#1a1020', y='#ffb52e')),
 cabra=(['.........hh....', '........h.hh...', 'g.......GwwW...', 'gwwwwwwwwwkWg..', '.WWWWWWwwwwwgg.', '.wwwwwwwwwg.g..', '.wgwwwwgwgg.g..', '.gggwwggggg....', '..w.g..w.g.....', '..w.g..w.g.....', '..d.d..d.d.....'], ['.........hh....', '........h.hh...', 'g.......GwwW...', 'gwwwwwwwwwkWg..', '.WWWWWWwwwwwgg.', '.wwwwwwwwwg.g..', '.wgwwwwgwgg.g..', '.gggwwggggg....', '.w...gw...g....', '.w...gw...g....', '.d...dd...d....'], dict(w='#e4e2e6', W='#ffffff', g='#a8a4b4', G='#c4c0cc', h='#8a7358', k='#1a1020', d='#3b3444')),
 vaca=(['...........h..h..', '...........wwwwp.', 't.wwwwwwwwwwkwkw.', 'twWWkkWWWWWwwwww.', 't.wkkkkwwwwkwppp.', '..wkkkwwkkkwwpkp.', '..wwwwwkkkkww....', '..gwwwwwkkwwg....', '..gggwwwwwggg....', '..wg.pp..wg......', '..wg.....wg......', '..kd.....kd......'], ['...........h..h..', '...........wwwwp.', '..wwwwwwwwwwkwkw.', '.tWWkkWWWWWwwwww.', 't.wkkkkwwwwkwppp.', 't.wkkkwwkkkwwpkp.', '..wwwwwkkkkww....', '..gwwwwwkkwwg....', '..gggwwwwwggg....', '.wg..pp...wg.....', '.wg......wg......', '.kd......kd......'], dict(w='#eceaf0', W='#ffffff', g='#aaa6b8', k='#2a2430', d='#4a4354', h='#e6cf9a', p='#f7a0b4', t='#6e6676')),
 porco=(['.........dp..', '..pppppppppp.', 'dpPPPPPPppkpp', '.pppppppppqkq', '.pppppppppqqq', '.dppppppppdp.', '..dddddddd...', '..p.d..p.d...', '..k.k..k.k...'], ['.........dp..', '..pppppppppp.', '.pPPPPPPppkpp', 'dpppppppppqkq', '.pppppppppqqq', '.dppppppppdp.', '..dddddddd...', '...pd.p.d....', '...kk.k.k....'], dict(p='#f79ab4', P='#ffc4d2', d='#c9607e', q='#e8789a', k='#4a1a2c')))
def bichos():
    a = []
    for n, (f, h, P) in BI.items():
        if f is None: f, h = BI['galinha'][:2]
        for G in (f, h): T = Tela(20, 15); T.grade(1, 14-len(G), G, P, PRETO); a.append(T)
    return folha(a, 2)

# ---------- paleta curta: junta tons quase iguais e tira pixels de outra cor perdidos no meio ----------
def limpa():
    import numpy as np, importlib.util
    s = importlib.util.spec_from_file_location('polir', Path(__file__).with_name('polir-sprites.py')); P = importlib.util.module_from_spec(s); s.loader.exec_module(P)
    meus = {f'obj-{n}' for n in OBRAS}
    for f in sorted(SAI.glob('obj-*.png')) + sorted(SAI.glob('chao-*.png')):
        if f.stem in meus: continue
        a = np.array(Image.open(f).convert('RGBA')); chao = f.stem.startswith('chao'); r, g, b = (a[..., i].astype(int) for i in range(3)); v = a[..., 3] > 0
        a[(a[..., 3] > 0) & (a[..., 3] < 128)] = 0; a[a[..., 3] > 0, 3] = 255
        if f.stem == 'obj-torre':  # resto do fundo verde da imagem original
            a[v & (g > np.minimum(r, b)+4), :3] = (120, 40, 170)
        if chao:
            n = 9; px = a.reshape(-1, 4)[:, :3]; pal = P.paleta(px, n); L = P.lab(pal); i = ((P.lab(a[..., :3])[..., None, :]-L[None, None])**2).sum(3).argmin(2)
            for _ in range(2):  # pixel sozinho entra no grupo da vizinhança (o ladrilho dá a volta)
                viz = np.stack([np.roll(i, d, e) for d, e in ((1, 0), (-1, 0), (1, 1), (-1, 1))]); igual = (viz == i).sum(0)
                maior = np.array([[np.bincount(viz[:, y, x]).argmax() for x in range(i.shape[1])] for y in range(i.shape[0])]); i = np.where(igual == 0, maior, i)
            a[..., :3] = pal[i]
        else:
            esc = (a[..., 3] > 0) & (a[..., :3].max(2) < 42); a[esc, :3] = (1, 0, 1); m = (a[..., 3] > 0) & ~esc
            n = min(30, max(12, int(m.sum()**.5*.62))); a[m, :3] = P.paleta(a[m, :3], n)[((P.lab(a[m, :3])[:, None]-P.lab(P.paleta(a[m, :3], n))[None])**2).sum(2).argmin(1)]
        Image.fromarray(a).save(f)

OBRAS = dict(solar=solar, biblioteca=biblioteca, quartel=quartel, forja=forja, vigia=vigia, galinheiro=galinheiro, espantalho=espantalho, boneco=boneco, armas=armas, feno=feno, cripta=cripta, covil=covil)
if __name__ == '__main__':
    for n, f in OBRAS.items(): f().img().save(SAI/f'obj-{n}.png')
    bichos().save(SAI/'bichos.png')
    if 'limpa' in sys.argv: limpa()
