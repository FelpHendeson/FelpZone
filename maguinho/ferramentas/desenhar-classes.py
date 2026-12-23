# Desenha as folhas de referência originais/classe-*.png (o desenho da v63): 3 linhas (frente, lado, costas) por 8 quadros (parado, 3 de passo, preparo, golpe, volta e
# parado com o pano ao vento).
# Cada classe tem corpo próprio, montado por peças: pano de trás, pernas, tronco, braços e cabeça. Cada peça entra com o seu
# contorno preto. Nos quadros de golpe não há braços: o jogo desenha braço e arma no ângulo da mira (desArma, em js/classes.js).
# O azul da folha (b, B, C) é a cor da roupa escolhida; aço, couro e camisa ficam fora da faixa que o jogo troca.
# O jogo não usa estas folhas direto: elas dão a pose e a posição ao desenho do ChatGPT, que encaixar-chatgpt.py põe em sprites/.
# Uso: python3 ferramentas/desenhar-classes.py   (precisa do Pillow)
from pathlib import Path
from PIL import Image
import math
P = Path(__file__).resolve().parent / 'originais'
FW, FH = 52, 33
COR = dict(o='#010001', h='#3a1c12', H='#6b3a20', J='#9c5a30', s='#ffcf9c', S='#d8935f', e='#141b58', w='#ffffff', r='#b3282d',
           m='#4c515c', M='#8b919d', L='#d9dee6', b='#26347f', B='#3a5dc9', C='#82d5fb', g='#c97a1a', G='#ffc02b', d='#151626', D='#2f3046',
           n='#4b4c60', t='#f3e7cf', T='#bfa58c', k='#5a3220', K='#8f5530', Y='#c08a55')
# cabeças: frente, lado (olhando para a direita) e costas. O canto de cima cai em (17, 5) no quadro parado
CAB = {
 'espadachim': (
  ['....oo...oo.....','...oHJo.oHJoo...','..oHHJHoHHJHHo..','.oHHJJHHHJJHHHo.','oHHJHHHJHHHHHHHo','.oHHHHHHHHHHHHHo','oHHBBBCCBBBBBHHo','.ohbBBBBBBBBbhoo','.ohHhHsHhHsHhhBo','.ohhsssssssshhoB','..osoossssooso.o','..oSwossssowSo..','..osssssssssso..','...oSsssSssSo...','....oooooooo....'],
  ['...ooo..oo......','..oHJHooHJoo....','.oHHJJHHJJHHoo..','oHHJJHHHJHHHHHo.','.oHHHHHJHHHHHHHo','oHHHHHHHHHHHHHo.','ooBBBBBBCCBBBBo.','BobbBBBBBBBBBBo.','BBohHHHhHHsHhso.','oBohhHHhsssssso.','.o.ohhSsssooss..','...ohhSsssewso..','....ohSsssssso..','.....oSsssSso...','......oooooo....'],
  ['....oo...oo.....','...oHJo.oHJoo...','..oHHJHoHHJHHo..','.oHHJJHHHJJHHHo.','oHHJHHHJHHHJHHHo','.oHHHJHHHHHHHHHo','oHBBBBBCBBBBBHHo','.obbbbBBBbbbbboo','.ohHHHoBBoHHHho.','..ohHHoBBoHHho..','..ohhHoBboHhho..','...ohhobBohho...','....ohhooho.....','.....oooo.......','................']),
 'cavaleiro': (
  ['.......oooo.....','......oBCBBo....','.....oBCBBBo....','....ooBBBbooo...','..ooMLLLMMMMmoo.','.oMLLLLMMMMMMmo.','.oMLLMMMMMMMMmo.','oMLLMMMMMMMMMMmo','oGGGGGGGGGGGGGgo','oMLoooooooooomMo','oMLosoossoosomMo','oMMoswossowsomMo','.oMMossssssommo.','.oMMMoSssSoMmmo.','..oooooooooooo..'],
  ['.....ooooo......','...ooBCBBBoo....','..oBBCBBBBBo....','.oBBBooooooooo..','oBBooMLLLMMMMmo.','obBoMLLLMMMMMMmo','.oooMLLMMMMMMMmo','.oBoMLMMMMMMMMmo','..ooGGGGGGGGGGgo','...oMMMMMooooooo','...oMMMMoSsssso.','...oMmMMoSssews.','...ommMMoSsssso.','....ommmMoSsso..','.....oooooooo...'],
  ['.......oooo.....','......oBCBBo....','.....oBCBBBo....','....ooBCBbooo...','..ooMLBCBbMMmoo.','.oMLLMBCBbMMMmo.','.oMLLMBBBbMMMmo.','oMLLMMBBBbMMMMmo','oGGGGGoBboGGGGgo','oMLMMMoBboMMMmmo','oMMMMMMooMMMmmmo','.oMMMMMMMMMmmmo.','.ommMMMMMMmmmmo.','..oommmmmmmmoo..','....oooooooo....']),
 'assassino': (
  ['......ooo.......','....ooBCBoo.....','...oBBCBBBBoo...','..oBBCBBBBBBbo..','.oBBCBBBBBBBBbo.','.oBBBBBBBBBBBbo.','oBBBbbbbbbbbBBbo','oBBbddddddddbBbo','oBbdhHhhHhHhdbbo','oBbdhsHssHshdbbo','oBbdooossooodbbo','obbdswossowsdbbo','.obDDDDDDDDDDbo.','.obbDDdDDdDDbbo.','..oooooooooooo..'],
  ['....oooo........','..ooBBCBoo......','.oBBBCBBBBoo....','oBBBCBBBBBBBo...','oBBBBBBBBBBBBo..','obBBBBBBBBBBBBo.','.obBBBBBbbbbbbo.','.obBBBBbddddddo.','.obBBBBbdhHhHho.','.obBBBBbdhssHso.','..obBBBbdSoooso.','..obbBBbdSsews..','...obBBbDDDDDDo.','...obbbbDDdDDo..','....ooooooooo...'],
  ['......ooo.......','....ooBCBoo.....','...oBBCBBBBoo...','..oBBCBBBBBBbo..','.oBBCBBBBBBBBbo.','.oBBCBBBBBBBBbo.','oBBCBBBBbBBBBBbo','oBBBBBBBbBBBBBbo','oBBBBBBbbBBBBBbo','oBBBBBBbBBBBBbbo','obBBBBbbBBBBBbbo','.obBBBbBBBBBbbo.','.obbBBbBBBBbbbo.','..oobbbbbbbboo..','....oooooooo....']),
 'arqueiro': (
  ['............oo..','.....ooooo.owLo.','...ooBCBBBooLLo.','..oBBCBBBBBoLo..','.oBBCBBBBBBoLo..','.oBBBBBBBBBroo..','oGgggggggggggGo.','obBBBBBBBBBBBBbo','.obbbbbbbbbbbbo.','.oHHJHhHJHhHJHo.','.oHsoossssoosHo.','.oHSwossssowSHo.','..ohssssssssho..','...oSsssSssSo...','....oooooooo....'],
  ['..oo............','.owLoo..........','.oLLLo.oooo.....','..oLLLoBCBBoo...','...oLoBCBBBBBo..','...oroBBBBBBBBo.','..oBgggggggggGo.','.obBBBBBBBBBBBBo','..obbbbbbbbbbbbo','..oJHHhHHHsJHho.','..oHHhhSssoosso.','...ohhhSssews...','....ohhSssssso..','.....ooSssSso...','.......ooooo....'],
  ['...oo...........','..oLwo.ooooo....','..oLLooBBCBBoo..','...oLoBBBCBBBBo.','...oLoBBBBCBBBo.','....orBBBBBBBBo.','..oGgggggggggGo.','.obBBBBBBBBBBBBo','..obbbbbbbbbbbo.','..oHJHHJHHHJHHo.','..oHHJHHHJHHHho.','..ohHHHHHHHHhho.','...ohhHHHHhho...','....oohhhhoo....','......oooo......'])}
# troncos: frente e costas começam em (20, 19), lado em (21, 19)
TRO = {
 'espadachim': (
  ['..CttttB..','.CBtttTBb.','CBBbtTTbBb','CBBbttTbBb','.BBbtTTbB.','.kKKGGKKk.','.CBbkkkbB.','CBBb..bBBb','CBb....bBb'],
  ['..BttT.','.CBbttT','.CBbttT','.CBBbtT','.BBBbtT','.kKKKGG','.CBBbkk','CBBBb..','CBBb...'],
  ['..BBBBBb..','.CBBBBBbb.','CBBBbBBBbb','CBBBbBBBbb','.BBBbBBbb.','.kKKKKKKk.','.CBBbBBBb.','CBBB.bBBBb','CBB...bBBb']),
 'cavaleiro': (
  ['.LLMLLMMm.','LMCBBGBBbm','MMCBGGGBbm','MMCBBGBBbm','.MCBBGBbm.','.kKKGGKKk.','.LCBBBBbM.','LMCBBBBbMm','..CBBBBb..'],
  ['.LLMMm.','LMMCBBb','LMMCBGG','MMMCBBb','.MMCBBb','.kKKKGG','LMMCBBb','LMMCBBb','...CBb.'],
  ['.LLLMMMm..','LLMMMMMMmm','LMMMmMMMmm','LMMMmMMMmm','.MMMmMMmm.','.kKKKKKKk.','.LMMMMMMm.','LMMMMMMMmm','..........']),
 'assassino': (
  ['..nDDDDd..','.nnDDDDDd.','.KKnDDDDd.','..nKKDDd..','..nDDKKd..','.CBBGGBBb.','..nDCBDd..','..nD.bDd..'],
  ['..nnDd.','.nnDDDd','.nKKDDd','.nnDKKd','..nDDDd','.CBBBGG','.nnDDDd','.nnDDD.'],
  ['..DDDDDD..','.DDDDDDDd.','.DDnDDDDd.','..DDnDDd..','..DDDDDd..','..CBBBBb..','..DDDDDd..','...DDDd...']),
 'arqueiro': (
  ['..CBttBb..','.CBBttBBb.','.kYBBBBKk.','.CBKYBKBb.','.CBBBKYBb.','.kKKGGKKk.','.CBBBBBBb.','CBBBbBBBBb'],
  ['..CBBt.','.CBBBtt','.kYKBBb','.CBBKKb','.CBBBBb','.kKKKGG','.CBBBBb','CBBBBBb'],
  ['..CBBBBb..','.CBBBBBBb.','.CBBKBBBb.','.CBBBKBBb.','.CBBBBBBb.','.kKKKKKKk.','.CBBBBBBb.','CBBBbBBBBb'])}
# pernas por pose: P e p são a calça, Q e q a bota (cada classe diz a cor). Cada pose traz (x, y) do canto
PER = [  # frente e costas: parado, passo A, passagem, passo B, preparo, golpe, volta
 [(21,26,['PPp..PPp','PPp..PPp','QQq..QQq','QQq..QQq','QQq..QQq','QQq..QQq']),
  (21,27,['PPp..PPp','PPp..PPp','QQq..QQq','QQq..Qqq','QQq.....']),
  (21,26,['PPp..PPp','PPp..PPp','QQq..QQq','QQq..QQq','QQq..QQq','QQq..QQq']),
  (21,27,['PPp..PPp','PPp..PPp','QQq..QQq','QQq..QQq','.....QQq']),
  (20,27,['.PPp..PPp.','PPp....PPp','QQq....QQq','QQq....QQq','QQq....QQq']),
  (18,27,['..PPp....PPp..','.PPp......PPp.','QQq........QQq','QQq........QQq','QQQq.......QQQ']),
  (20,27,['.PPp..PPp.','PPp....PPp','QQq....QQq','QQq....QQq','QQq....QQq'])],
 [(21,26,['.PPPp','.PPPp','.QQQq','.QQQq','.QQQq','.QQQQQ']),
  (18,27,['...ppPPP...','..pp..PPP..','.qq....QQQ.','qqq....QQQ.','qq......QQQ']),
  (21,26,['.PPPp.','.PPPpp','.QQQqpp','.QQQ.qq','.QQQ...','.QQQQ..']),
  (18,27,['...PPPpp...','..PPP..pp..','.QQQ....qq.','QQQ.....qq.','QQ......qqq']),
  (19,27,['..PPPPp..','.PPP.ppp.','QQQ....qq','QQQ....qq','QQQQ...qqq']),
  (16,27,['....pppPPPP...','..pppp..PPPP..','.qqqq.....QQQ.','qqqq......QQQ.','qqq.......QQQQ']),
  (19,27,['..ppPPP..','.pp..PPP.','qq....QQQ','qq....QQQ','qqq...QQQQ'])]]
PERNA = dict(espadachim='nDKk', cavaleiro='LMMm', assassino='DdnD', arqueiro='TkKk')  # P p Q q
DY = [0, 1, 0, 1, 1, 1, 1, 0]  # o corpo desce nos passos e no golpe
DX = [[0]*8, [0, 0, 0, 0, -1, 3, 1, 0]]  # de lado, recua no preparo e avança no golpe
MAO = [[(31,24), (31,25), (31,24), (31,24)], [(28,24), (29,24), (28,24), (27,25)], [(31,23), (31,24), (31,23), (31,23)]]  # canto da mão da arma
BRACO = dict(espadachim='tTKk', cavaleiro='LMMm', assassino='DdTT', arqueiro='CBKk')  # manga clara, sombra, luva clara, sombra

rgb = lambda c: tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) + (255,)
PRETO = rgb(COR['o'])

class Quadro:
    def __init__(s): s.g = Image.new('RGBA', (FW, FH)); s.q = s.g.load()
    def pontos(s, L, contorno=True):  # L: {(x, y): letra}. O contorno fecha a peça por fora, por cima do que já estava
        L = {k: v for k, v in L.items() if 0 <= k[0] < FW and 0 <= k[1] < FH}
        if contorno:
            for x, y in L:
                for i, j in ((1,0), (-1,0), (0,1), (0,-1)):
                    k = (x+i, y+j)
                    if k not in L and 0 <= k[0] < FW and 0 <= k[1] < FH: s.q[k] = PRETO
        for k, v in L.items(): s.q[k] = rgb(COR[v])
    def grade(s, x, y, G, contorno=True, troca=None):
        s.pontos({(x+i, y+j): (troca or {}).get(l, l) for j, R in enumerate(G) for i, l in enumerate(R) if l != '.'}, contorno)

# pano solto: de (xe..xd) em cima até (xe2..xd2) embaixo, com dobras; ponta: desenho da barra ('reta', 'rasgada' ou 'fita')
def pano(xe, xd, y0, xe2, xd2, y1, ponta='reta', curva=0):
    L = {}
    for y in range(y0, y1+1):
        k = (y-y0)/max(1, y1-y0); c = curva*k*(1-k)*4
        a, b = round(xe+(xe2-xe)*k+c), round(xd+(xd2-xd)*k+c)
        for x in range(a, b+1):
            u = (x-a)/max(1, b-a)
            if ponta == 'rasgada' and y > y1-3 and (x-a) % 4 in ((0, 3) if y == y1 else (3,) if y == y1-1 else ()): continue
            v = 'C' if u < .16 else 'b' if u > .78 or (.42 < u < .56 and k > .35 and b-a > 6) else 'B'
            if ponta == 'reta' and y == y1 and b-a > 5: v = 'C' if u < .6 else 'B'
            L[x, y] = v
    return L

# tira de pano ao vento, com 3 de altura e uma onda que anda com o quadro
def faixa(x0, y0, x1, y1, f):
    L = {}
    for x in range(x1, x0+1):
        k = (x0-x)/max(1, x0-x1); y = round(y0+(y1-y0)*k+math.sin(k*5-f*1.6)*1.1*k)
        for j, v in enumerate('CBb' if k < .8 else 'CB' if (x-x1) else 'B'): L[x, y+j] = v
    return L

# o que fica atrás do corpo. f: quadro; balanço da ponta do pano em cada quadro
BAL = [0, 1, 2, 1, -1, 4, 2, 2]
def tras(Q, c, r, f):
    v, y = BAL[f], DY[f]; dx = DX[1 if r == 1 else 0][f]; sobe = 1 if f in (1, 3) else 3 if f == 5 else 0
    if r == 1:
        if c == 'espadachim':  # cachecol comprido, em duas pontas
            Q.pontos(faixa(21+dx, 20+y, 12-v+dx, 26+y-sobe*2, f)); Q.pontos(faixa(21+dx, 19+y, 10-v+dx, 22+y-sobe, f+2))
        if c == 'cavaleiro': Q.pontos(pano(19+dx, 23+dx, 20+y, 15-v+dx, 23+dx, 30-sobe))
        if c == 'assassino': Q.pontos(pano(20+dx, 23+dx, 20+y, 13-v*2+dx, 21-v+dx, 29-sobe, 'rasgada'))
        if c == 'arqueiro': Q.pontos(pano(19+dx, 23+dx, 20+y, 16-v+dx, 21+dx, 25+y-sobe//2))
    elif r == 0:
        if c == 'espadachim': Q.pontos(pano(19, 21, 20+y, 14-v, 16-v, 27+y-sobe, 'fita', -1))
        if c == 'cavaleiro': Q.pontos(pano(18, 31, 20+y, 16-v//2, 32+v//2, 30-sobe//2))
        if c == 'assassino': Q.pontos(pano(19, 30, 20+y, 16-v, 32, 29-sobe//2, 'rasgada'))
        if c == 'arqueiro': Q.pontos(pano(18, 31, 20+y, 17-v//2, 32, 25+y))
def aljava(Q, r, f):
    y = DY[f]; dx = DX[1 if r == 1 else 0][f]
    if r == 1: Q.grade(15+dx, 15+y, ['.w.w...','.wrwr..','..KKY..','..kKKY.','...kKKY','...kkKK','....kkK'])
    if r == 2: Q.grade(20, 16+y, ['w.w....','wrwr...','KKYY...','kKKKY..','.kKKKY.','..kKKKY','...kKKK','....kk.'])
    if r == 0: Q.grade(30, 15+y, ['w.w','wrw','KYY'])
def frente(Q, c, r, f):  # panos que passam por cima do tronco
    y = DY[f]; v = BAL[f]; dx = DX[1 if r == 1 else 0][f]; sobe = 1 if f in (1, 3) else 3 if f == 5 else 0
    if r == 2:
        if c == 'cavaleiro': Q.pontos(pano(19, 30, 21+y, 17-v//2, 31, 29-sobe//2))
        if c == 'assassino': Q.pontos(pano(19, 30, 20+y, 17-v, 23-v//2, 29-sobe//2, 'rasgada')); Q.pontos(pano(24, 30, 20+y, 26, 32, 29-sobe//2, 'rasgada'))
        if c == 'arqueiro': Q.pontos(pano(19, 30, 20+y, 18-v//2, 31, 24+y))
        if c == 'espadachim': Q.pontos(pano(25, 27, 20+y, 27+v, 29+v, 28+y-sobe, 'fita', -1)); Q.pontos(pano(22, 24, 20+y, 20-v, 22-v, 26+y-sobe, 'fita', 1))
    if c == 'espadachim' and r < 2: Q.grade((20 if r == 0 else 20)+dx, 19+y, ['CBBBBBBBBb','.bBBBBBbb.'] if r == 0 else ['CBBBBBb','.bBBBb.'])
    if c == 'assassino' and r < 2: Q.grade((19 if r == 0 else 20)+dx, 19+y, ['CBBBBBBBBBBb','.bBBBBBBBBb.'] if r == 0 else ['CBBBBBb','.bBBBb.'])
    if c == 'arqueiro' and r == 1: Q.grade(20+dx, 19+y, ['CBBBBb','CBBBb.','CBBb..'])
    if c == 'arqueiro' and r == 0: Q.grade(19, 19+y, ['CBBB....BBBb','CBB......BBb','.B........b.'])

def mao(Q, c, x, y, contorno=True):
    a, b, d = 'LMm' if c == 'cavaleiro' else 'sSS'; Q.pontos({(x, y): a, (x+1, y): b if c == 'cavaleiro' else 's', (x, y+1): b, (x+1, y+1): d}, contorno)
def braco(Q, c, x, y, n, pos, dx=0):  # vertical, 2 de largura; dx entorta do cotovelo para baixo
    a, b, l, m = BRACO[c]; L = {}
    for i in range(n): e = dx if i > n//2 else 0; L[x+e, y+i] = l if i >= n-2 else a; L[x+1+e, y+i] = m if i >= n-2 else b
    Q.pontos(L); mao(Q, c, *pos)

def quadro(c, r, f):
    Q = Quadro(); y = DY[f]; lado = r == 1; pose = f % 7  # o quadro 7 é o parado, só com outro balanço
    dx = DX[1 if lado else 0][f]; golpe = 3 < f < 7; b2 = [0, 1, 0, -1][pose] if not golpe else 0
    tras(Q, c, r, f)
    if c == 'arqueiro' and r != 2: aljava(Q, r, f)
    if lado and not golpe: braco(Q, c, 26, 20+y, 4, (28+b2, 24+y), 1)  # braço de trás
    px, py, G = PER[1 if lado else 0][pose]; Q.grade(px, py, G, troca=dict(zip('PpQq', PERNA[c])))
    if not golpe and not lado:
        braco(Q, c, 18, 20+y, 5, (18, 25+y-b2)); mx, my = MAO[r][pose]; braco(Q, c, 30, 20+y, 4, (mx, my))
    Q.grade((21 if lado else 20)+dx, 19+y, TRO[c][r])
    frente(Q, c, r, f)
    if c == 'arqueiro' and r == 2: aljava(Q, r, f)
    if lado and not golpe:  # braço da arma: ombro, cotovelo e antebraço
        mx, my = MAO[1][pose]; a, b, l, m = BRACO[c]; L = {(23, 21+y): a, (24, 21+y): b, (23, 22+y): a, (24, 22+y): b, (23, 23+y): a, (24, 23+y): b, (24, 24+y): b}
        for x in range(24 if my > 23+y else 25, mx): L[x, my] = l; L[x, my+1] = m
        mao(Q, c, mx, my); Q.pontos(L); mao(Q, c, mx, my, False)
    if c == 'cavaleiro':  # ombreiras
        if lado: Q.grade(21+dx, 19+y, ['.LLM.','LLMMm','LMMmm','.MMm.'])
        else: Q.grade(16, 19+y, ['.LLM','LLMM','LMMm','.mm.']); Q.grade(30, 19+y, ['LLM.','LMMm','MMmm','.mm.'])
    cy = y+(1 if f == 5 else 0) if lado else y; Q.grade(17+dx+(1 if lado and f == 5 else 0), 5+cy, CAB[c][r], False)
    return Q.g

if __name__ == '__main__':
    for c in CAB:
        im = Image.new('RGBA', (FW*8, FH*3))
        for r in range(3):
            for f in range(8): im.paste(quadro(c, r, f), (f*FW, r*FH))
        im.save(P/f'classe-{c}.png')
