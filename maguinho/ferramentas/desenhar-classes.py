# Desenha as folhas sprites/classe-*.png a partir de sprites/mago-basica.png: tira o chapéu e o cajado, troca a cabeça e deixa a
# mão livre. A arma é desenhada pelo jogo (js/classes.js), e o azul da capa vira a cor da roupa escolhida.
# Uso (depois do polir-sprites.py, que gera o mago-basica.png): python3 ferramentas/desenhar-classes.py   (precisa do Pillow)
from pathlib import Path
from PIL import Image
import colorsys
P = Path(__file__).resolve().parent.parent / 'sprites'
FW, FH = 52, 33
COR = dict(o='#010001', h='#3a1c12', H='#6b3a20', J='#9c5a30', s='#ffcf9c', S='#d8935f', e='#141b58', w='#ffffff', r='#b3282d',
           m='#2c3240', M='#77839a', L='#d5deea', b='#26347f', B='#3a5dc9', C='#82d5fb', g='#c97a1a', G='#ffc02b', d='#151626', D='#2a2c44')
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
DES = [[(0,0),(0,1),(0,0),(0,1),(3,0)], [(0,-1),(0,-1),(0,-1),(1,-1),(2,0)], [(-1,-1),(1,-1),(0,-1),(0,-1),(1,0)]]  # deslocamento da cabeça por quadro
# onde o cajado aparece abaixo da cabeça, por quadro: (x mínimo, y mínimo, y máximo)
CAJ = [[(30,27,32),(30,27,32),(29,28,32),(30,27,32),(33,23,32)], [(31,27,32),(31,26,27),(31,27,32),(31,26,27),(33,23,25)], [(31,25,32),(32,25,32),(31,25,32),(30,25,32),(32,20,32)]]
MAO = [[(31,24),(31,24),(29,25),(31,24),(33,19)], [(31,23),(30,23),(31,23),(31,23),(33,20)], [(31,22),(32,22),(31,22),(31,22),(33,17)]]  # canto da mão

rgb = lambda c: tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) + (255,)
VAZIO = (0, 0, 0, 0)
def pele(c): return c[3] and c[0] > 200 and 150 < c[1] < 225 and c[2] < 190
def corpo(nome, c):  # o miolo da roupa muda com a classe
    if not c[3]: return c
    h, s, v = colorsys.rgb_to_hsv(*[x/255 for x in c[:3]])
    if v < .08: return rgb(COR['o'])
    if nome == 'cavaleiro' and (.58 < h < .75 and v < .62 or h < .09 and v < .5 and s > .5): v = min(1, v*1.5); return tuple(int(x*255) for x in colorsys.hsv_to_rgb(.61, .22, v)) + (255,)
    if nome == 'assassino' and h < .16 and s > .6 and v > .5: return rgb('#4a4c66') if v > .7 else rgb('#33344c')
    return c

def quadro(base, nome, r, c):
    f = base.crop((c*FW, r*FH, (c+1)*FW, (r+1)*FH)); g = Image.new('RGBA', (FW, FH)); a, q = f.load(), g.load()
    mx, my = MAO[r][c]; perto = lambda x, y: mx-1 <= x <= mx+3 and my-1 <= y <= my+3
    x0, y0, y1 = CAJ[r][c]; corte = 19 if r == 0 else 18
    for y in range(FH):
        for x in range(FW):
            v = a[x, y]
            if c == 4 and x > mx+3 or r == 1 and y == 19 and x < 20+(c == 4): continue
            if y <= corte and not (c == 4 and perto(x, y)): continue
            if perto(x, y) and x >= mx-1 and not pele(v) and v[3] and x >= 31: v = rgb(COR['o']) if any(pele(a[x+i, y+j]) for i in (-1,0,1) for j in (-1,0,1) if 0 <= y+j < FH) else VAZIO
            elif x >= x0 and y0 <= y <= y1: continue
            elif y < my and x >= 31 and c < 4: continue
            q[x, y] = corpo(nome, v) if r < 2 else v
    dx, dy = DES[r][c]
    for j, L in enumerate(CAB[nome][r]):
        for i, l in enumerate(L):
            if l != '.': q[17+i+dx, 5+j+dy] = rgb(COR[l])
    for y in range(FH):  # fecha o contorno onde algo saiu
        for x in range(1, FW-1):
            if q[x, y][3] and max(q[x, y][:3]) > 12:
                for i, j in ((1,0),(-1,0),(0,1),(0,-1)):
                    if 0 <= y+j < FH and not q[x+i, y+j][3]: q[x+i, y+j] = rgb(COR['o'])
    return g

base = Image.open(P/'mago-basica.png').convert('RGBA')
for nome in CAB:
    im = Image.new('RGBA', base.size)
    for r in range(3):
        for c in range(5): im.paste(quadro(base, nome, r, c), (c*FW, r*FH))
    im.save(P/f'classe-{nome}.png')
