# Encaixa no jogo as folhas desenhadas no ChatGPT (ferramentas/chatgpt/): mago, classes, monstros e chefes.
#  1. tira o fundo liso e junta os milhares de tons quase iguais numa paleta curta;
#  2. acha a grade de pixels de cada quadro e reduz ao tamanho do jogo (cada pixel fica com a cor que mais aparece nele);
#  3. põe cada quadro onde estava o desenho anterior, para não mexer na luta nem na animação;
#  4. retoca os pixels de olho e boca que somem na redução;
#  5. pinta as outras roupas do mago a partir da básica, que é o mesmo desenho em outras cores;
#  6. nas classes, usa a mesma cabeça em todos os quadros de cada direção, na altura e no avanço que o golpe do jogo espera.
# A posição e o tamanho vêm do desenho antigo, em ferramentas/originais/. Rodar de novo dá o mesmo resultado.
# Uso: python3 ferramentas/encaixar-chatgpt.py   (não rode polir-sprites.py depois: ele volta ao desenho antigo; precisa do Pillow e do numpy)
from pathlib import Path
from PIL import Image
import numpy as np
AQUI = Path(__file__).resolve().parent
GPT, ORI, SPR = AQUI / 'chatgpt', AQUI / 'originais', AQUI.parent / 'sprites'
abre = lambda n: np.array(Image.open(ORI / f'{n}.png').convert('RGBA'))
def salva(n, a): Image.fromarray(a).save(SPR / f'{n}.png')
# cores da paleta e fundo de cada folha: m magenta, g verde, c ciano
FOLHAS = dict(slime=(12, 'm'), wolf=(11, 'm'), mush=(14, 'm'), bat=(14, 'g'), ghost=(10, 'g'), ogre=(14, 'g'), pylon=(16, 'g'), lich=(18, 'c'), skel=(20, 'm'), mago=(26, 'm'))

def bgmask(a,bg):
    r,g,b=[a[...,i].astype(int) for i in range(3)]
    if bg=='m': return (r>150)&(b>150)&(g<110)&(abs(r-b)<70)
    if bg=='g': return (g>150)&(r<120)&(b<120)&(g-np.maximum(r,b)>90)
    return (g>170)&(b>170)&(r<90)
def franja(c,bg):
    r,g,b=[c[...,i] for i in range(3)]
    if bg=='m': return (r-g>25)&(b-g>25)&(abs(r-b)<60)&(r<200)
    if bg=='g': return (g-r>25)&(g-b>25)
    return (g-r>40)&(b-r>40)&(abs(g-b)<30)&(g<170)
def limpa(a,bg,n,fr=True):
    m=~bgmask(a,bg); c=a.astype(int).copy()
    if fr: c[franja(c,bg)&m]=0
    c[c.max(2)<50]=0
    gr=np.zeros(m.shape)
    for ax in(0,1): gr=np.maximum(gr,np.abs(np.gradient(c.astype(float),axis=ax)).sum(2))
    px=c[m&(gr<16)&(c.max(2)>0)].astype(np.uint8)
    q=Image.fromarray(px[None]).quantize(n,method=Image.Quantize.MAXCOVERAGE,kmeans=8); k=len(q.getcolors())
    pal=np.vstack([[1,0,1],np.array(q.getpalette()[:n*3]).reshape(-1,3)[:k]])
    idx=np.full(m.shape,-1); v=c[m]
    idx[m]=np.concatenate([((v[i:i+50000,None]-pal[None])**2).sum(-1).argmin(-1) for i in range(0,len(v),50000)])
    return idx,pal
def eixo(e,p,tol=.05):
    k=np.arange(len(e)); best=None
    for q in np.arange(p*(1-tol),p*(1+tol),p*.0025):
        z=(e*np.exp(-2j*np.pi*(k+1)/q)).sum()
        if best is None or abs(z)>best[0]: best=(abs(z),q,(-np.angle(z)/(2*np.pi)*q)%q)
    return best
def reduz(sub,pal,px,py):
    ex=(np.diff(sub,axis=1)!=0).sum(0).astype(float); ey=(np.diff(sub,axis=0)!=0).sum(1).astype(float)
    _,px,fx=eixo(ex,px,.015); _,py,fy=eixo(ey,py,.015)
    X=np.arange(fx-px,sub.shape[1]+px,px); Y=np.arange(fy-py,sub.shape[0]+py,py)
    o=np.zeros((len(Y)-1,len(X)-1,4),np.uint8)
    for j in range(len(Y)-1):
        for i in range(len(X)-1):
            c=sub[max(0,round(Y[j]+.2*py)):max(0,round(Y[j]+.8*py)),max(0,round(X[i]+.2*px)):max(0,round(X[i]+.8*px))].ravel()
            if len(c)<py*px*.15: continue
            v=np.bincount(c+1).argmax()-1
            if v>=0: o[j,i]=[*pal[v],255]
    ys,xs=np.where(o[...,3]>0); return o[ys.min():ys.max()+1,xs.min():xs.max()+1]
def coloca(o,ref,tag):
    H,W=ref.shape[:2]; h,w=o.shape[:2]; best=None
    if h>H or w>W: print('  CORTE',tag,(h,w),(H,W))
    R=ref[...,3]>0
    for y in range(min(0,H-h),max(0,H-h)+1):
        for x in range(min(0,W-w),max(0,W-w)+1):
            t=np.zeros_like(ref); ya,xa=max(0,y),max(0,x); yb,xb=min(H,y+h),min(W,x+w)
            t[ya:yb,xa:xb]=o[ya-y:yb-y,xa-x:xb-x]; s=((t[...,3]>0)==R).sum()
            if best is None or s>best[0]: best=(s,t)
    return best[1]

def folha(n):
    """quadros da folha n já no tamanho do jogo, na ordem da folha"""
    a = np.array(Image.open(GPT / f'{n}.png').convert('RGB')); nc, bg = FOLHAS[n]
    if n in ('wolf', 'mush'):  # faixas brancas em cima e embaixo
        ys = np.where(bgmask(a, bg).mean(1) > .15)[0]; a = a[ys.min():ys.max()+1]
    idx, pal = limpa(a, bg, nc); H, W = idx.shape; cel = []
    if n == 'mago':
        m = abre('mago-basica'); cel = [(idx[r*H//3:(r+1)*H//3, c*W//5:(c+1)*W//5], m[r*33:r*33+33, c*52:c*52+52]) for r in range(3) for c in range(5)]
    else:
        for r, s in enumerate(('', '-atq')):
            q = abre(n + s); w = q.shape[1] // 4
            # no esqueleto as duas linhas têm quadros de larguras diferentes
            y0, y1, L = ((0, 350, W*46/224) if r == 0 else (350, H, W/4)) if n == 'skel' else (r*H//2, (r+1)*H//2, W/4)
            cel += [(idx[y0:y1, round(c*L):round((c+1)*L)], q[:, c*w:c*w+w]) for c in range(4)]
    # tamanho do pixel: pela razão entre os desenhos, afinado pelas divisas de cor
    t = lambda m, e: np.ptp(np.where(m)[e]) + 1
    ex, ey = np.median([(t(q >= 0, 1) / t(r[..., 3] > 0, 1), t(q >= 0, 0) / t(r[..., 3] > 0, 0)) for q, r in cel], 0)
    px = eixo((np.diff(idx, axis=1) != 0).sum(0).astype(float), ex, .06)[1]; py = eixo((np.diff(idx, axis=0) != 0).sum(1).astype(float), ey, .06)[1]
    return [coloca(reduz(q, pal, px, py), r, f'{n} {i}') for i, (q, r) in enumerate(cel)]
def retoca(f, l):
    for x, y, c in l: f[y, x] = (*c, 255)

# ---------- mago ----------
COR=dict(preto=(1,0,1),azul=(59,93,202),meio=(50,76,178),escuro=(36,54,148),noite=(18,23,79),aba=(126,217,251),ouro=(252,192,36),laranja=(205,112,36),bota=(161,79,35),cabelo=(98,39,18),pele=(253,204,153),luz=(75,232,252),luz2=(107,241,254),branco=(252,253,252),boca=(206,32,44),palpebra=(222,150,104))
ROUPAS={'basica':{},
 'fogo':dict(azul=(216,41,48),meio=(184,30,38),escuro=(148,21,28),noite=(84,14,24),aba=(252,154,27),ouro=(253,213,41),laranja=(216,144,29),luz=(252,116,12),luz2=(253,197,45)),
 'gelo':dict(azul=(212,222,240),meio=(176,194,228),escuro=(140,163,218),noite=(58,72,124),aba=(145,237,251),ouro=(252,227,75),laranja=(220,150,52),luz=(107,209,252),luz2=(170,240,252)),
 'raio':dict(azul=(121,26,162),meio=(98,20,132),escuro=(73,14,101),noite=(42,10,64),aba=(252,205,34),ouro=(254,226,44),laranja=(220,131,44),luz=(252,205,34),luz2=(254,242,51)),
 'necro':dict(azul=(85,68,100),meio=(74,59,87),escuro=(62,50,73),noite=(36,29,44),aba=(114,95,127),ouro=(92,204,107),laranja=(188,101,44),luz=(101,252,121),luz2=(145,250,159))}
def mago():
    M = folha('mago'); B, P, V = COR['branco'], COR['preto'], COR['boca']
    retoca(M[7], [(28,15,B),(28,16,B),(29,15,P),(29,16,P)]); retoca(M[8], [(28,16,B),(29,16,P)])
    retoca(M[9], [(29,18,V),(29,19,V),(30,19,V)]); retoca(M[4], [(28,19,V),(29,19,V)])
    M = [np.roll(q, 32 - np.where(q[..., 3].any(1))[0][-1], 0) for q in M]  # pés sempre na última linha
    for i in range(10, 15):  # de costas a folha veio, em alguns quadros, sem o contorno embaixo das botas
        if M[i][32, :, :3].max() < 45: continue
        q = np.roll(M[i], -1, 0); q[32] = 0; q[32, q[31, :, 3] > 0] = (*P, 255); M[i] = q
    for c in (0, 2): M[c][13:20, 31:38] = M[1][14:21, 31:38]  # cristal igual em todos os passos
    # frente: a mesma cabeça em todos os passos (o piscar conta com isso); no passo ela desce 1 pixel
    cab = M[2][:20].copy(); cab[14:, 31:] = 0; tem = cab[..., 3] > 0
    for c in range(4):
        dy = c % 2; q = M[c]; q[:14+dy] = 0; q[14+dy:20, :31] = 0; q[dy:20+dy][tem] = cab[tem]
    a = np.vstack([np.hstack(M[i:i+5]) for i in (0, 5, 10)]); v = a[..., 3] > 0; nm = list(COR); ix = nm.index
    I = np.full(v.shape, -1); I[v] = ((a[v][:, None, :3].astype(int) - np.array([COR[n] for n in nm])[None]) ** 2).sum(-1).argmin(-1)
    I[66:][I[66:] == ix('boca')] = ix('cabelo')
    for r in (0, 33):  # pálpebra e brilho do cabelo: não seguem o dourado da roupa
        for c in range(5): q = I[r+14:r+20, c*52+15:c*52+31]; q[q == ix('ouro')] = ix('palpebra')
    # azul-claro ligado ao cristal é luz do cajado, não a barra da roupa
    luz = np.isin(I, [ix('luz'), ix('luz2')]); pode = luz | (np.isin(I, [ix('aba'), ix('branco')]) & (np.arange(a.shape[1]) % 52 >= 30)[None])
    for _ in range(2):
        g = np.pad(luz, 1); luz = pode & np.any([g[1+j:g.shape[0]-1+j, 1+i:g.shape[1]-1+i] for j in (-1, 0, 1) for i in (-1, 0, 1)], 0)
    I[luz & (I == ix('aba'))] = ix('luz2')
    for k, troca in ROUPAS.items():
        o = np.zeros_like(a); o[v, :3] = np.array([troca.get(n, COR[n]) for n in nm], np.uint8)[I[v]]; o[v, 3] = 255; salva('mago-' + k, o)

# ---------- classes ----------
# 8 quadros por direção: parado, 3 passos, preparo, golpe, volta, parado com o pano ao vento. Quanto a cabeça desce e avança em cada um
DESCE = [0, 1, 0, 1, 1, 1, 1, 0]; AVANCA = [0, 0, 0, 0, -1, 3, 1, 0]
TOM = {'#': (1, 0, 1), 'W': (252, 253, 252), 'b': (24, 34, 92), 's': (253, 208, 156), 'o': (239, 164, 106), 'h': (112, 56, 26)}
# olhos na cabeça de cada classe: (linha, x do começo, pixels); de frente e de lado
ROSTO = {'espadachim': ([], []),
 'cavaleiro': ([(15, 21, 'o##ss##o'), (16, 21, 'oW#ss#Wo'), (17, 22, 'osssso')], [(15, 26, 'os###'), (16, 26, 'osbWs')]),
 'assassino': ([(14, 21, '###ss###'), (15, 20, '#oW#ss#Wo#')], [(15, 26, 'ss##s'), (16, 26, 'ssbWs')]),
 'arqueiro': ([(15, 21, '##ssss##'), (16, 20, 'hW#ssss#Wh'), (17, 20, 'osbssssbso')], [(15, 25, 'ss##s'), (16, 25, 'ssbWs')])}
# manga, luva e mão do quadro parado de frente: o jogo tira daqui as cores do braço do golpe (coresBraco, em js/arte-classes.js)
BRACO = {'espadachim': {(19, 22): (191, 168, 140), (19, 26): (217, 136, 80)},
 'cavaleiro': {(18, 22): (172, 172, 169), (19, 22): (97, 97, 95), (18, 23): (202, 202, 199), (19, 23): (124, 124, 122), (19, 26): (97, 97, 95)},
 'assassino': {(19, 22): (49, 45, 60), (19, 26): (208, 128, 79)}, 'arqueiro': {(19, 26): (215, 132, 60)}}
def classe(n):
    a = np.hstack([np.array(Image.open(GPT / f'classe-{n}-{t}.png').convert('RGB')) for t in ('andar', 'golpe')])
    idx, pal = limpa(a, 'm', 30); H, W = idx.shape; ref = abre('classe-' + n); p = W / 320; L = []
    for r in range(3):
        F = []
        for c in range(8):
            q = coloca(reduz(idx[r*H//3:(r+1)*H//3, c*W//8:(c+1)*W//8], pal, p, p), ref[r*33:r*33+33, c*52:c*52+52], f'{n} {r} {c}')
            if not q[32, :, 3].any():  # faltou o contorno embaixo do pé
                if q[31, :, :3].max() > 60: q[32, q[31, :, 3] > 0] = (*TOM['#'], 255)
                else: q = np.roll(q, 1, 0)
            F.append(q)
        # parte do quadro que é cabeça; de lado, a aljava e a capa ficam com o corpo
        z = np.zeros((33, 52), bool); z[:18] = True; z[18, 20:30 + (r == 1)] = True
        if r == 1: z[14 if n == 'arqueiro' else 17:, :20] = False
        cab = F[0].copy()
        if r < 2:
            for y, x, t in ROSTO[n][r]: cab[y, x:x+len(t)] = [(*TOM[k], 255) for k in t]
        tem = z & (cab[..., 3] > 0)
        for c in range(8):
            q, av, d = F[c], AVANCA[c] if r == 1 else 0, DESCE[c] + (r == 1 and c == 5)
            if c > 3:  # onde a cabeça veio neste quadro, para pôr o corpo no avanço certo
                e = lambda x, y: (np.abs(np.roll(q, (-y, -x), (0, 1)).astype(int) - cab) * tem[..., None]).sum()
                x = min((e(x, y), x) for x in range(-4, 7) for y in range(-2, 4))[1]; q = np.roll(q, av - x, 1)
            m = lambda k: np.roll(k, (d, av), (0, 1)); zz = m(z); zz[:d] = True; q[zz] = 0; q[m(tem)] = cab[tem]; F[c] = q
        if r == 0:
            for (x, y), k in BRACO[n].items(): F[0][y, x] = (*k, 255)
        if r == 2 and n in ('assassino', 'arqueiro'):  # de costas, a mão só aparecia no quadro do vento e piscava
            q = F[7][20:, 0 if n == 'assassino' else 30:]; q[(q[..., 0] > 190) & (q[..., 2] > 80) & (q[..., 0] > q[..., 2])] = (*pal[1:][np.argmin(((pal[1:] - (32, 46, 132)) ** 2).sum(1))], 255)
        L.append(np.hstack(F))
    salva('classe-' + n, np.vstack(L))

if __name__ == '__main__':
    for n in ROSTO: classe(n)
    for n in FOLHAS:
        if n == 'mago': mago(); continue
        f = folha(n)
        if n == 'skel': OLHO = (214, 48, 48); retoca(f[4], [(30,13,OLHO)]); retoca(f[5], [(29,13,OLHO),(32,10,(1,0,1))]); retoca(f[7], [(29,13,OLHO)])
        salva(n, np.hstack(f[:4])); salva(n + '-atq', np.hstack(f[4:]))
