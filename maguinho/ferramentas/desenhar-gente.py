# Desenha o mago (5 roupas) e os moradores com as mesmas peças das outras classes (desenhar-classes.py).
# Mago: 3 linhas (frente, lado, costas) por 8 quadros (parado, 3 de passo, preparo, golpe, volta, parado com a capa ao vento).
# A cabeça vem de originais/mago-*.png; capa, túnica, braços, pernas e cajado são desenhados aqui.
# Moradores: 3 linhas por 4 quadros (parado e 3 de passo). As cores da roupa seguem as faixas de matiz de VARS (js/mundo.js).
# Uso: python3 ferramentas/desenhar-gente.py   (precisa do Pillow e do numpy)
import importlib.util, math
from pathlib import Path
from PIL import Image
AQUI = Path(__file__).resolve().parent
def traz(n):
    s = importlib.util.spec_from_file_location(n.replace('-', '_'), AQUI/(n+'.py')); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
C, P = traz('desenhar-classes'), traz('polir-sprites')
from pecas import linha, elipse
COR, DY, DX, BAL, PER = C.COR, C.DY, C.DX, C.BAL, C.PER
SAI = AQUI.parent/'sprites'
COR['R'] = '#ec4235'

def pernas(Q, r, pose, y, calca, bota, dx=0):  # calca: (claro, escuro) da perna; bota: os 2 pixels de baixo
    px, py, G = PER[1 if r == 1 else 0][pose]; G = [list(l) for l in G]
    for j, l in enumerate(G):
        for i, c in enumerate(l):
            if c in 'Pp': l[i] = calca[c == 'p']
            elif c in 'Qq':
                fim = not any(j+n < len(PER[1 if r == 1 else 0][pose][2]) and i < len(PER[1 if r == 1 else 0][pose][2][j+n]) and PER[1 if r == 1 else 0][pose][2][j+n][i] in 'Qq' for n in (2,))
                l[i] = (bota if fim else calca)[c == 'q']
    Q.grade(px, py, [''.join(l) for l in G])

# ================= mago =================
# cores da roupa: 1 2 3 (escuro, meio, claro), forro 4, dourado 5 6, túnica 7 8, orbe 9 A Z (escuro, meio, brilho)
ROUPA = dict(basica=['#26347f', '#3a5dc8', '#83d5fb', '#83d5fb', '#c97a1a', '#fcc029', '#23264a', '#3a3f70', '#1a89f3', '#3dc3fb', '#f8fefa'],
             fogo=['#94151c', '#d82930', '#fc740c', '#fc740c', '#c97a1a', '#fcb423', '#2c2440', '#484c82', '#d8431a', '#fc9a1c', '#fff6c8'],
             gelo=['#8fa3d0', '#d4def0', '#ffffff', '#6bd1fc', '#c99a2a', '#fce34b', '#2a3568', '#44509b', '#4ab4f0', '#a8ecff', '#ffffff'],
             raio=['#490e65', '#7e1baa', '#b14be0', '#fccd22', '#c97a1a', '#fccd22', '#241a4a', '#3d2a78', '#e0951a', '#fef233', '#fffde0'],
             necro=['#3a2e48', '#554464', '#7c6690', '#5ccc6b', '#3a9a4c', '#91fa9f', '#1e1a24', '#352f3e', '#2a9a44', '#65fc79', '#eaffea'])
def cabeca(k, r):  # recorta o chapéu e o rosto da folha original, sem o cajado
    P.SAI = Path('/tmp'); P.mago(k); f = Image.open(f'/tmp/mago-{k}.png').convert('RGBA'); L = {}; q = f.load()
    for y in range(20):
        for x in range(52):
            c = q[x, r*33+y]
            if not c[3] or (r == 0 and (x > 30 and y > 12 or y > 18)) or (r == 1 and (x > 31 and y > 11 or x > 29 and y > 14 or y > 18)) or (r == 2 and (x > 31 and y > 11 or x > 30 and y > 13 or y > 17)): continue
            L[x, y] = c
    return L
def cola(Q, L, dx, dy):
    for (x, y), c in L.items():
        if 0 <= x+dx < 52 and 0 <= y+dy < 33: Q.q[x+dx, y+dy] = c
TUN = (['..2262622.', '.32266221.', '.32287221.', '.32287221.', '.22287211.', '.5566A655.', '.32287221.', '3222872211', '322.87.211', '666.87.555'],
       ['..2266.', '.322265', '.322287', '.322287', '.222287', '.555566', '.322287', '3222287', '3222187', '6666587'])
CAPA = {'C': '3', 'B': '2', 'b': '1'}
def capa(Q, *a, forro=True, contorno=True):
    L = {k: CAPA[v] for k, v in C.pano(*a).items()}
    if forro:
        for x, y in L:
            if (x, y+1) not in L: L[x, y] = '4'
    Q.pontos(L, contorno)
def cajado(Q, a, b, brilho=0, f=0):  # do pé (a) à ponta (b); o orbe fica depois da ponta
    L = {}
    for i, (x, y) in enumerate(linha(a, b)): L[x, y] = 'K' if i % 5 else 'Y'
    Q.pontos(L); d = math.hypot(b[0]-a[0], b[1]-a[1]); ux, uy = (b[0]-a[0])/d, (b[1]-a[1])/d; ox, oy = b[0]+ux*2.6, b[1]+uy*2.6
    Q.pontos({(round(b[0]+ux*.6-uy*s*1.6), round(b[1]+uy*.6+ux*s*1.6)): '6' if s < 1 else '5' for s in (-1, 0, 1)})
    S = elipse(round(ox), round(oy), 1.5+.8*(brilho == 2), 1.5+.8*(brilho == 2)); X, Y = round(ox), round(oy)
    Q.pontos({k: 'Z' if k[0]+k[1] < X+Y-(0 if brilho else 1) else 'A' if k[0]+k[1] < X+Y+2 else '9' for k in S})
    if brilho:
        R = 4 if brilho == 2 else 3
        for i in range(8 if brilho == 2 else 4):
            t = i*(math.pi/4 if brilho == 2 else math.pi/2)+(.4 if brilho == 1 else 0)
            for j in range(2 if brilho == 2 and i % 2 == 0 else 1):
                k = (round(X+math.cos(t)*(R+j)), round(Y+math.sin(t)*(R+j)))
                if 0 <= k[0] < 52 and 0 <= k[1] < 33 and not Q.q[k][3]: Q.q[k] = C.rgb(COR['Z' if j == 0 else 'A'])
def manga(Q, om, m):  # manga larga: abre até o punho, com a barra clara
    n = max(2, round(math.hypot(m[0]-om[0], m[1]-om[1]))); L = {}
    vert = abs(m[1]-om[1]) >= abs(m[0]-om[0])
    for i in range(n+1):
        x, y = om[0]+(m[0]-om[0])*i/n, om[1]+(m[1]-om[1])*i/n; w = 2+(i > n*.5)
        for j in range(w):
            k = (round(x)+j-(w > 2), round(y)) if vert else (round(x), round(y)+j-(w > 2)*0); L[k] = '4' if i >= n and n > 2 else '3' if j == 0 else '2' if j == 1 else '1'
    Q.pontos(L)
def punho(Q, x, y): Q.pontos({(x, y): 's', (x+1, y): 's', (x, y+1): 's', (x+1, y+1): 'S'})
def quadroM(cab, r, f):
    Q = C.Quadro(); pose = f % 7; y = DY[f]; v = BAL[f]; lado = r == 1; dx = DX[1 if lado else 0][f]; sobe = 1 if f in (1, 3) else 3 if f == 5 else 0; golpe = 3 < f < 7
    # cajado: (mão, pé, ponta) em cada quadro do golpe; parado, fica em pé ao lado
    if golpe: m, a, b = [{4: ((31, 21), (27, 28), (35, 13)), 5: ((32, 20), (28, 25), (38, 12)), 6: ((32, 22), (30, 29), (35, 13))},
                         {4: ((29, 22), (26, 29), (32, 14)), 5: ((33, 20), (27, 21), (40, 19)), 6: ((31, 22), (27, 27), (36, 15))},
                         {4: ((31, 20), (28, 27), (35, 12)), 5: ((32, 18), (29, 24), (37, 9)), 6: ((32, 21), (30, 28), (35, 12))}][r][f]
    else: s = [0, 1, 0, 0][pose]; m = (32-lado, 23+y); a = (33-lado, 31); b = (33-lado, 18+y-s)
    g = 0 if not golpe else {4: 1, 5: 2, 6: 0}[f]
    if r == 2: cajado(Q, a, b, g, f)
    # capa por trás
    if lado: capa(Q, 18+dx, 23+dx, 20+y, 13-v+dx, 22+dx, 30-sobe)
    elif r == 0: capa(Q, 18, 31, 20+y, 16-v, 32+v//3, 30-sobe//2)
    pernas(Q, r, pose, y, '87', 'Kk')
    if not lado and r == 0 and not golpe: b2 = [0, 1, 0, -1][pose]; manga(Q, (18, 20+y), (18, 24+y-b2)); punho(Q, 18, 25+y-b2)
    if lado and golpe: manga(Q, (26+dx, 21+y), (m[0]-2, m[1]))
    if r < 2: Q.grade((21 if lado else 20)+dx, 19+y, TUN[r])
    if r == 0: Q.grade(18, 19+y, ['3222....2221', '322......221', '32........21'])  # gola da capa
    elif lado: Q.grade(19+dx, 19+y, ['322222.', '32222..', '3222...', '322....'])
    else: capa(Q, 20, 29, 18+y, 17-v//2, 32+v//3, 30-sobe//2)
    if r == 0:
        manga(Q, (30, 20+y), (m[0]-1, m[1]-1)) if golpe else manga(Q, (30, 20+y), (31, 23+y))
        if golpe: manga(Q, (18, 20+y), (17-(f == 5), 23+y)); punho(Q, 16-(f == 5), 24+y)
    if r == 2:
        manga(Q, (30, 20+y), (m[0]-1, m[1])); punho(Q, *m)
        if not golpe: punho(Q, 17, 24+y)
    else: cajado(Q, a, b, g, f)
    if lado: manga(Q, (23+dx, 21+y), (m[0]-2, m[1])) if m[0] > 26 else manga(Q, (23+dx, 21+y), (24+dx, 20))
    if r < 2: punho(Q, *m)
    cola(Q, cab, dx+(1 if lado and f == 5 else 0), y+(1 if lado and f == 5 else 0)); return Q.g
def mago(k):
    COR.update(zip('123456789AZ', [None]*11)); a = ROUPA[k]; COR.update({'1': a[0], '2': a[1], '3': a[2], '4': a[3], '5': a[4], '6': a[5], '7': a[6], '8': a[7], '9': a[8], 'A': a[9], 'Z': a[10]})
    im = Image.new('RGBA', (52*8, 99))
    for r in range(3):
        cab = cabeca(k, r)
        for f in range(8): im.paste(quadroM(cab, r, f), (f*52, r*33))
    im.save(SAI/f'mago-{k}.png')

# ================= moradores =================
# 1 2 3: roupa (escuro, meio, claro); 4 5 6: cabelo; 7 8 9: chapéu
LARG, X0 = 28, 12  # largura do quadro e onde ele começa no desenho de 52
GENTE = {
 'aldeao-0': dict(cor=['#b8420c', '#f3700a', '#ffa03c', '#4d2115', '#8a3d24', '#b9603a'], calca='sS', bota='Kk', manga=('32', 'sS'), x=17,
  cab=(['....oo..ooo.....', '...o65oo665o....', '..o6655o55555oo.', '.o665555555555o.', '.o6555555455555o', 'o65555455555455o', 'o55554555545555o', '.o5544s554s5544o', '.o454sss4sss454o', '..o4ssssssss4oo.', '..osoossssooso..', '..oSwossssowSo..', '..osssssssssso..', '...oSsssSssSo...', '....oooooooo....'],
       ['....ooo.oo......', '...o665o55oo....', '..o665555555oo..', '.o665555555555o.', '.o655554555555o.', 'o5555555555455o.', 'o555554555455so.', '.o5544445s5sso..', '.o5444ss4sssso..', '..o44Sssssssso..', '...o44Sssooss...', '...oo4Sssewso...', '....oosssssso...', '.....oSsssSo....', '......oooooo....'],
       ['....oo..ooo.....', '...o65oo665o....', '..o6655o55555oo.', '.o665555555555o.', '.o6555555455555o', 'o65555455555455o', 'o55554555545555o', '.o5554555554555o', '.o5544555445554o', '..o444544445444o', '..o444444444444o', '...o4444444444o.', '....oo4444444o..', '......ooooooo...']),
  tro=(['..32ss22..', '.3222s221.', '.32222221.', '.32222221.', '.22222211.', '.12222211.', '.tttttttT.', '.ttT..ttT.'], ['..322s.', '.322222', '.322221', '.322221', '.222211', '.122211', '.ttttT.', '.ttttT.'], ['..322221..', '.32222221.', '.32222221.', '.32222211.', '.22222211.', '.12222211.', '.tttttttT.', '.ttT..ttT.'])),
 'aldeao-1': dict(cor=['#2f5a2a', '#4f8f38', '#83bb4e', '#8d8a92', '#c9c5c8', '#f4f1ee'], calca='sS', bota='Kk', manga=('32', 'sS'), x=17,
  cab=(['......oooo......', '.....o6655o.....', '....oo5554oo....', '...o66655555o...', '..o6666555555o..', '.o666555555555o.', '.o665ssssss555o.', '.o65ssssssss54o.', '.o5ssssssssss4o.', '.o4ssssssssss4o.', '..osoossssooso..', '..oSwossssowSo..', '..osrssssssrso..', '...oSsssSssSo...', '....oooooooo....'],
       ['................', '.oo...ooooo.....', 'o65ooo66655oo...', 'o655o66655555o..', 'o554o666555555o.', '.oo5o655555555o.', '...o6555545ssso.', '...o555544sssso.', '...o55544ssssso.', '...o5444Sssssso.', '....o44Sssoosso.', '....oo4Sssewsso.', '.....oosrssssso.', '......oSsssSoo..', '.......ooooo....'],
       ['......oooo......', '.....o6655o.....', '....oo5554oo....', '...o66655555o...', '..o6666555555o..', '.o666555555555o.', '.o665555555555o.', '.o655555555554o.', '.o555555555544o.', '.o454555554544o.', '..o4444544444o..', '...o44444444o...', '....oo4444oo....', '......oooo......']),
  tro=(['..32tt21..', '.3222t221.', '.32222221.', '.3G222G21.', '.TttttttT.', '.32222221.', '322G2222G1', '3222222221', '32G2222G21', 'ttttttttTT'], ['..322t.', '.322221', '.3G2221', '.3222G1', '.TttttT', '.322221', '32G2221', '3222G21', '3222221', 'ttttttT'], ['..322221..', '.32222221.', '.32G22221.', '.32222G21.', '.TttttttT.', '.32222221.', '3222G22221', '32222222G1', '3G22222221', 'ttttttttTT'])),
 'aldeao-2': dict(cor=['#5a2478', '#893b9e', '#b765c8', '#c98a35', '#f2bd4a', '#ffe48a'], calca='sS', bota='Kk', manga=('sS', 'sS'), x=17,
  cab=(['.....oooooo.....', '...oo666555oo...', '.oro6665555554o.', 'orRro655555555o.', 'oRGRo555555555o.', 'orRro55ss555554o', '.oro5sssss55555o', '.o655ssssssss55o', 'o655sssssssss55o', 'o65ssssssssss55o', 'o65soossssoos55o', 'o65Swossssows54o', 'o655ssssssss554o', 'o655oSsssSo5554o', '.o54oooooooo554o', '.o55o......o54o.', '..oo........oo..'],
       ['.....oooooo.....', '...oo666555oo...', '..oro665555555o.', '.orRro555555555o', '.oRGRo55555555so', '.orRro5555ssssso', 'o6oro55555sssso.', 'o65555554ssssso.', 'o6555554Sssssso.', 'o655554Ssssooss.', 'o65555o4Sssooso.', 'o655554oSssewso.', 'o555554oosssso..', '.o55454ooSssSo..', '..o5554o.oooo...', '...o4o4o........', '....o.o.........'],
       ['.....oooooo.....', '...oo666555oo...', '..o66655555oroo.', '.o66655555orRro.', '.o665555555oRGRo', '.o655555555orRro', '.o6555555555oro.', 'o65555555555555o', 'o65554555554555o', 'o65554555554555o', 'o65554555554554o', 'o55554555554554o', 'o55545555545554o', '.o5545545545544o', '.o454554554544o.', '.o54554544544o..', '..o4o44o44o4o...', '...o.oo.oo.o....']),
  tro=(['..3ssss2..', '.332ss221.', '.32222221.', '.22222211.', '.LLLLLLLT.', '.tttttttT.', 'ttttttttTT', 'tttTttttTT', '.ttTttttT.'], ['..32ss.', '.332221', '.322221', '.222211', '.LLLLLT', '.tttttT', 'ttttttT', 'tttTttT', '.ttTttT'], ['..322221..', '.33222221.', '.32222221.', '.22222211.', '.LLLLLLLT.', '.tttttttT.', 'ttttttttTT', 'tttTttttTT', '.ttTttttT.'])),
 'aldeao-3': dict(cor=['#2f4468', '#4f70a4', '#86a9d8', '#1c1614', '#332a25', '#57463c', '#a8662e', '#e2a452', '#ffd48a'], calca='tT', bota='sS', manga=('32', 'sS'), x=16,
  cab=(['......oooooo......', '.....o998887o.....', '....o99888887o....', '....o98888887o....', '...oo22222222oo...', '.oo999888888877oo.', 'o998888888888777o.', '.ooo7777777777ooo.', '...o44s44s44s4o...', '...o4ssssssss4o...', '...osoossssooso...', '...oSwossssowSo...', '...osssssssssso...', '....oSsssSssSo....', '.....oooooooo.....'],
       ['......ooooo.......', '....oo99888o......', '...o998888887o....', '...o988888887o....', '...o222222222oo...', '.oo9998888888877o.', 'o99888888888887777', '.oooo777777777ooo.', '...o4444Ssssso....', '...o444Sssssso....', '....o444Sssoosso..', '....oo44Sssewsso..', '.....oo4ssssssso..', '......oSssssSoo...', '.......oooooo.....'],
       ['......oooooo......', '.....o998887o.....', '....o99888887o....', '....o98888887o....', '...oo22222222oo...', '.oo999888888877oo.', 'o998888888888777o.', '.ooo7777777777ooo.', '...o5444544454o...', '...o4454444544o...', '....o44444444o....', '.....oo4444oo.....', '.......oooo.......']),
  tro=(['..32ss21..', '.3k22s221.', '.32k22221.', '.322k2221.', '.2222k211.', '.kkkGGkkk.', '.tttttttT.', '.ttT..ttT.'], ['..322s.', '.3k2221', '.32k221', '.322k21', '.222211', '.kkkkGG', '.ttttT.', '.ttttT.'], ['..322221..', '.322222k1.', '.32222k21.', '.3222k221.', '.222k2211.', '.kkkkkkkk.', '.tttttttT.', '.ttT..ttT.'])),
 'prefeito': dict(cor=['#6e1418', '#a82a2c', '#d8504a', '#2b1c17', '#4b3630', '#735a50'], calca='nD', bota='kd', manga=('32', '3G'), x=17,
  cab=(['.....oooooo.....', '...oo666555oo...', '..o6666555555o..', '.o666555555555o.', '.o665555544555o.', '.o65554sss4455o.', '.o554ssssssss4o.', '.o54sssssssss4o.', '.o4ssssssssss4o.', '.oosS44ss44Ssoo.', '..o4oossssoo4o..', '..o4wossssow4o..', '..o44s4444s44o..', '...o44SssS44o...', '....oo4444oo....', '......oooo......'],
       ['....oooooo......', '..oo6665555oo...', '.o66665555555o..', '.o666555555555o.', 'o6655555555555o.', 'o655555555sssso.', 'o55555544ssssso.', 'o5554444Sssssso.', '.o544s4Sssssss..', '.oo44s4Sss44so..', '..oo444Sssoosso.', '...o444Sssewsso.', '....o444s4444o..', '.....o4444sSo...', '......ooo44o....', '.........oo.....'],
       ['.....oooooo.....', '...oo666555oo...', '..o6666555555o..', '.o666555555555o.', '.o665555555555o.', '.o655555455555o.', '.o655555455554o.', '.o555554555554o.', '.o455554555544o.', '.oo4555455544oo.', '..o4445444544o..', '..oS44444444So..', '...oSs4444sSo...', '....oooooooo....']),
  tro=(['..2wwww1..', '.3GGwwGG1.', '.32GGGG21.', '.322GG221.', '.322gG221.', '.32222221.', '.GgGGGGgG.', '.32222221.', '322g..g221', '32g....g21'], ['..2www.', '.3GGwG.', '.322GG1', '.3222G1', '.322221', '.322221', '.GgGGGg', '.322221', '3222221', '32221..'], ['..222221..', '.3222GG21.', '.322GG221.', '.32GG2221.', '.3GG22221.', '.G2222221.', '.GgGGGGgG.', '.32222221.', '3222112221', '322g..g221']))}
def vara(Q, r, y):  # vara de pesca nas costas do pescador
    a, b = [((31, 26+y), (35, 7+y)), ((22, 26+y), (15, 8+y)), ((30, 26+y), (35, 7+y))][r]; Q.pontos({k: 'Y' if i % 4 else 'K' for i, k in enumerate(linha(a, b))})
    x, yy = b; s = 1 if r != 1 else -1; Q.pontos({(x+s, yy-1): 'K', (x+s*2, yy-1): 'Y'} | {(x+s*2, yy+i): 'M' for i in range(0, 6)}, False); Q.pontos({(x+s*2, yy+6): 'w', (x+s*2, yy+7): 'r'})
def quadroV(n, r, f):
    G = GENTE[n]; Q = C.Quadro(); y = DY[f]; lado = r == 1; b2 = [0, 1, 0, -1][f]; (a, b), (l, m) = G['manga']
    def bra(x, yy, k, pos, d=0):
        L = {}
        for i in range(k): e = d if i > k//2 else 0; L[x+e, yy+i] = l if i >= 2 else a; L[x+1+e, yy+i] = m if i >= 2 and m != 'G' else b
        Q.pontos(L); punho(Q, *pos)
        if m == 'G': Q.pontos({(x+d, yy+k-1): 'G', (x+1+d, yy+k-1): 'g'}, False)
    if n == 'aldeao-3' and r != 2: vara(Q, r, y)
    if lado: bra(26, 20+y, 4, (28+b2, 24+y), 1)
    pernas(Q, r, f, y, G['calca'], G['bota'])
    if not lado: bra(18, 20+y, 5, (18, 25+y-b2)); bra(30, 20+y, 5, (30, 25+y+b2))
    Q.grade(21 if lado else 20, 19+y, G['tro'][r])
    if n == 'aldeao-3' and r == 2: vara(Q, r, y)
    if lado: bra(23, 21+y, 4, (23-b2*2, 25+y), -b2)
    Q.grade(G['x'], 5+y, G['cab'][r], False); return Q.g
def morador(n):
    COR.update(zip('123456789', GENTE[n]['cor'])); im = Image.new('RGBA', (LARG*4, 29*3))
    for r in range(3):
        for f in range(4): im.paste(quadroV(n, r, f).crop((X0, 4, X0+LARG, 33)), (f*LARG, r*29))
    im.save(SAI/f'{n}.png')

if __name__ == '__main__':
    for k in ROUPA: mago(k)
    for n in GENTE: morador(n)
