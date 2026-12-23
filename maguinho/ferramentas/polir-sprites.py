# ATENÇÃO: desde a v66 o mago e os monstros saem de encaixar-chatgpt.py. Rodar este arquivo volta ao desenho da v65.
# Continua aqui porque desenhar-cenario.py usa a paleta dele.
# Gera os desenhos de sprites/ (mago e monstros) a partir dos originais em ferramentas/originais/:
#  1. junta as centenas de tons quase iguais de cada folha numa paleta curta; andar e atacar usam a mesma paleta;
#  2. tira os pixels roxos soltos do fantasma e do ogro;
#  3. usa o mesmo rosto em todos os quadros de frente (antes os olhos mudavam a cada passo);
#  4. refaz o passo do mago de frente e de costas, que levantava sempre a mesma perna.
# Uso: python3 ferramentas/polir-sprites.py && python3 ferramentas/desenhar-classes.py   (precisa do Pillow e do numpy)
from pathlib import Path
from PIL import Image
import numpy as np
AQUI = Path(__file__).resolve().parent
ORI, SAI = AQUI / 'originais', AQUI.parent / 'sprites'
PRETO = (1, 0, 1)
abre = lambda n: np.array(Image.open(ORI / f'{n}.png').convert('RGBA'))
def salva(n, a): Image.fromarray(a).save(SAI / f'{n}.png')

# ---------- cor ----------
def lab(c):  # OKLab
    c = np.asarray(c, float) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    m = np.cbrt(c @ np.array([[.4122, .2119, .0883], [.5363, .6807, .2817], [.0515, .1074, .6300]]))
    return m @ np.array([[.2105, 1.9780, .0259], [.7936, -2.4286, .7828], [-.0041, .4506, -.8087]])
def paleta(px, n):
    """n cores que representam os pixels px (k-médias em OKLab, começo sempre igual)"""
    L = lab(px); cs = [L[np.argmin(L[:, 0])]]
    d = ((L - cs[0]) ** 2).sum(1)
    for _ in range(n - 1): cs.append(L[np.argmax(d)]); d = np.minimum(d, ((L - cs[-1]) ** 2).sum(1))
    cs = np.array(cs)
    for _ in range(25):
        q = ((L[:, None] - cs[None]) ** 2).sum(2).argmin(1)
        cs = np.array([L[q == i].mean(0) if (q == i).any() else cs[i] for i in range(len(cs))])
    # a cor de cada grupo é a do pixel mais perto do centro: não inventa tom novo
    return np.array([px[((L - c) ** 2).sum(1).argmin()] for c in cs])
visiveis = lambda a: (a[..., 3] > 0) & (a[..., :3].max(2) >= 45)
def aplica(a, pal):
    a = a.copy(); v = visiveis(a); a[(a[..., 3] > 0) & ~v] = (*PRETO, 255)
    a[v, :3] = pal[((lab(a[v, :3])[:, None] - lab(pal)[None]) ** 2).sum(2).argmin(1)]; return a

# ---------- monstros ----------
def sem_roxo(a):
    r, g, b = (a[..., i].astype(int) for i in range(3)); ruim = (a[..., 3] > 0) & (r > g + 50) & (b > g + 50)
    for y, x in np.argwhere(ruim):
        viz = [a[j, i].tolist() for j in range(max(0, y-1), min(a.shape[0], y+2)) for i in range(max(0, x-1), min(a.shape[1], x+2)) if not ruim[j, i]]
        a[y, x] = max(viz, key=viz.count) if viz else 0
    return a
def monstro(n):
    a, b = abre(n), abre(n + '-atq')
    if n in ('ghost', 'ogre'): a, b = sem_roxo(a), sem_roxo(b)
    pal = paleta(a[visiveis(a), :3], 14); salva(n, aplica(a, pal))
    pb = paleta(b[visiveis(b), :3], 16); D = np.sqrt(((lab(pb)[:, None] - lab(pal)[None]) ** 2 * [.8, 1, 1]).sum(2))
    # tom do golpe que não existe no andar (boca, esporo, rastro) fica como está
    b = aplica(b, pb); v = visiveis(b); troca = {tuple(p): (pal[d.argmin()] if d.min() < .11 else p) for p, d in zip(pb, D)}
    b[v, :3] = [troca[tuple(c)] for c in b[v, :3]]
    if n == 'mush':  # no golpe o corpo era rosado: passa para o bege do andar (o esporo, solto à direita, continua claro)
        L = lab(pal); beges = pal[(L[:, 2] > .06) & (L[:, 0] > .55)]; w = b.shape[1] // 4
        for c in range(4):
            q = b[13:, c*w:c*w+(33 if c == 2 else w)]; m = visiveis(q) & (q[..., 0] > 200) & (q[..., 1] > 150) & (q[..., 2] > 120)
            if len(beges): q[m, :3] = beges[lab(beges)[:, 0].argmax()]
    salva(n + '-atq', b)

# ---------- gente ----------
def cola(q, x, y, linhas, cor):
    for j, L in enumerate(linhas):
        for i, l in enumerate(L):
            if l != ' ': q[y+j, x+i] = (0, 0, 0, 0) if l == '.' else (*cor[l], 255)
esp = lambda L: [l[::-1] for l in L]
def tom(a, alvo):  # cor da folha mais perto do tom pedido
    p = np.unique(a[visiveis(a), :3], axis=0); return tuple(int(c) for c in p[((lab(p) - lab(np.array(alvo))) ** 2).sum(1).argmin()])
PELE, PELE2, BOTA, BOTA2 = (255, 204, 153), (222, 150, 104), (176, 92, 42), (84, 44, 30)

FRENTE = ['#BB##bb##', '#ss##Nn#.', '#nn#.###.', '#nnN#....', '#####....']
PARADO = ['#BB##BB##', '#BB##BB##', '#ss##ss#.', '#nn##nn#.', '########.']
COSTAS = ['#Bb##bb#.', '#nn##NN#.', '#nn#.###.', '#nNN#....', '#####....']
def mago(k):
    a = abre('mago-' + k); a = aplica(a, paleta(a[visiveis(a), :3], 24)); Q = lambda r, c: a[r*33:r*33+33, c*52:c*52+52]
    calca = (58, 70, 135) if k != 'necro' else (70, 74, 70)
    cor = {'#': PRETO, 'W': (255, 255, 255), 's': tom(a, PELE), 'S': tom(a, PELE2), 'n': tom(a, BOTA), 'N': tom(a, BOTA2), 'B': tom(a, calca), 'b': tom(a, tuple(c*2//3 for c in calca))}
    # frente: a cabeça do 1º passo vale para todos; no passo ela desce 1 pixel
    cab = Q(0, 1).copy(); cola(cab, 22, 16, ['S##SS##S', 'sW#ss#Ws', 'ssssssss', '#ssssss#'], cor)
    for c in range(4):
        q = Q(0, c); dy = c % 2
        orbe = q[14:20, 31:].copy(); aba = cab[:14].copy()
        q[:20, :31] = 0; q[:14] = 0
        q[dy:14+dy][aba[..., 3] > 0] = aba[aba[..., 3] > 0]; r = cab[14:20, :31]; q[14+dy:20+dy, :31][r[..., 3] > 0] = r[r[..., 3] > 0]
        m = orbe[..., 3] > 0; q[14:20, 31:][m] = orbe[m]
        if c: cola(q, 21 if c != 2 else 22, 28, [FRENTE, PARADO, esp(FRENTE)][c-1], cor)
    # costas: chapéu igual em todos, pernas trocadas
    cab = Q(2, 0)[:17].copy()
    for c in (1, 3):
        q = Q(2, c); cola(q, 21, 28, COSTAS if c == 1 else esp(COSTAS), cor)
    salva('mago-' + k, a)

if __name__ == '__main__':
    for n in ('slime', 'bat', 'wolf', 'ghost', 'mush', 'skel', 'ogre', 'lich', 'pylon'): monstro(n)
    for k in ('basica', 'fogo', 'gelo', 'raio', 'necro'): mago(k)
