# Desenha os moradores com as mesmas peças das classes (desenhar-classes.py). O mago sai de encaixar-chatgpt.py.
# Moradores: 3 linhas por 4 quadros (parado e 3 de passo). As cores da roupa seguem as faixas de matiz de VARS (js/mundo.js).
# Uso: python3 ferramentas/desenhar-gente.py   (precisa do Pillow)
import importlib.util
from pathlib import Path
from PIL import Image
AQUI = Path(__file__).resolve().parent
def traz(n):
    s = importlib.util.spec_from_file_location(n.replace('-', '_'), AQUI/(n+'.py')); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
C = traz('desenhar-classes')
from pecas import linha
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

def punho(Q, x, y): Q.pontos({(x, y): 's', (x+1, y): 's', (x, y+1): 's', (x+1, y+1): 'S'})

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
    for n in GENTE: morador(n)
